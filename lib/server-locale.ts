import { cookies, headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  localeFromHeader,
  type Locale,
} from "@/i18n/core";

/**
 * Resolve the active user locale for dynamic Server Components outside the
 * `[lang]` route segment (e.g. `/meanings/*`), matching `proxy.ts` priority:
 * `dp-locale` cookie → `Accept-Language` header → `DEFAULT_LOCALE`.
 */
export async function getRequestLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE)?.value;
    if (raw && isLocale(raw)) return raw;
  } catch {
    /* static fallback */
  }
  try {
    const headerStore = await headers();
    return localeFromHeader(headerStore.get("accept-language"));
  } catch {
    return DEFAULT_LOCALE;
  }
}
