import { NextResponse, type NextRequest } from "next/server";
import {
  isLocale,
  LOCALE_COOKIE,
  localeFromHeader,
  type Locale,
} from "./i18n/core";

/**
 * Clean-URL locale proxy (Next 16 middleware).
 *
 * - Consolidated legacy routes redirect permanently (308), preserving query
 *   parameters (e.g. `/pro/?plan=annual&email=...` → `/account/?plan=annual&email=...#pro`)
 *   and storing any locale prefix/query parameter in `dp-locale`.
 * - Legacy `/<locale>/…` links 307-redirect to the clean path + set `dp-locale`.
 * - Clean `PUBLIC_PATHS` rewrite internally to `/${locale}${norm}`.
 * - `/meanings/*` passes through directly to `app/meanings/*` (reading `dp-locale`
 *   for EN/RU copy while keeping canonical SEO URLs).
 */

const PUBLIC_PATHS = new Set([
  "/",
  "/about/",
  "/contact/",
  "/privacy/",
  "/terms/",
  "/safety/",
  "/shop/",
  "/account/",
]);

const CONSOLIDATED_REDIRECTS: Record<string, [string, string]> = {
  "/values/": ["/about/", "values"],
  "/pro/": ["/account/", "pro"],
  "/support/": ["/account/", "support"],
  "/shop/": ["/meanings/", "shop"],
};

const COOKIE_OPTIONS = {
  path: "/",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 365,
};

/** Requests to /_next, /static, /downloads and files (favicon…) skip the proxy. */
export const config = {
  matcher: ["/((?!_next/|static/|downloads/|.*\\..*).*)"],
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/").filter(Boolean)[0] ?? "";

  // (0) Consolidated legacy routes → 308 redirect preserving query params & locale.
  const stripped = isLocale(first) ? pathname.slice(first.length + 1) || "/" : pathname;
  const strippedNorm =
    stripped === "/" ? "/" : stripped.endsWith("/") ? stripped : `${stripped}/`;
  const moved = CONSOLIDATED_REDIRECTS[strippedNorm];
  if (moved) {
    const url = request.nextUrl.clone();
    url.pathname = moved[0];
    url.hash = moved[1];
    const wantParam =
      url.searchParams.get(LOCALE_COOKIE) ?? url.searchParams.get("lang");
    const chosenLocale = isLocale(first)
      ? first
      : wantParam && isLocale(wantParam)
        ? wantParam
        : null;
    if (chosenLocale) {
      url.searchParams.delete(LOCALE_COOKIE);
      url.searchParams.delete("lang");
    }
    const res = NextResponse.redirect(url, 308);
    if (chosenLocale) res.cookies.set(LOCALE_COOKIE, chosenLocale, COOKIE_OPTIONS);
    return res;
  }

  // (a) Legacy /<locale>/… URL → remember the locale, redirect to the clean path.
  if (isLocale(first)) {
    const clean = pathname.slice(first.length + 1) || "/";
    const url = request.nextUrl.clone();
    url.pathname = clean === "/" ? "/" : clean.endsWith("/") ? clean : `${clean}/`;
    url.searchParams.delete(LOCALE_COOKIE);
    const res = NextResponse.redirect(url, 307);
    res.cookies.set(LOCALE_COOKIE, first, COOKIE_OPTIONS);
    return res;
  }

  // Normalize to the trailing-slash page form.
  const norm = pathname === "/" ? "/" : pathname.endsWith("/") ? pathname : `${pathname}/`;

  // (b) ?dp-locale=<locale> (footer switcher) or ?lang=<locale> (app deep link) → store choice.
  const want =
    request.nextUrl.searchParams.get(LOCALE_COOKIE) ??
    request.nextUrl.searchParams.get("lang");
  if (
    want &&
    isLocale(want) &&
    (PUBLIC_PATHS.has(norm) || norm.startsWith("/meanings/"))
  ) {
    const url = request.nextUrl.clone();
    url.searchParams.delete(LOCALE_COOKIE);
    url.searchParams.delete("lang");
    const res = NextResponse.redirect(url, 307);
    res.cookies.set(LOCALE_COOKIE, want, COOKIE_OPTIONS);
    return res;
  }

  // (c) Known public pages only — `/meanings/*` and unknown routes keep default routing.
  if (!PUBLIC_PATHS.has(norm)) return;

  const locale =
    readCookieLocale(request) ??
    localeFromHeader(request.headers.get("accept-language") ?? "");
  const target = request.nextUrl.clone();
  target.pathname = `/${locale}${norm}`;
  const res = NextResponse.rewrite(target);
  if (!request.cookies.get(LOCALE_COOKIE)) {
    res.cookies.set(LOCALE_COOKIE, locale, COOKIE_OPTIONS);
  }
  return res;
}

function readCookieLocale(request: NextRequest): Locale | null {
  const value = request.cookies.get(LOCALE_COOKIE)?.value;
  if (value && isLocale(value)) return value;
  return null;
}
