export type StoreVersion = {
  version: string;
  minAppVersion: string;
  incomplete: boolean;
  cardCount: number;
  sizeBytes: number;
  sha256: string;
};

export type StorePreview = {
  kind: "cover" | "preview";
  url: string;
};

export type StoreProduct = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  system: "tarot" | "lenormand" | "runes";
  itemType: string;
  badge: string;
  featured: boolean;
  sortOrder: number;
  artist: string;
  publisher: string;
  license: string;
  attribution: string;
  free: boolean;
  priceMinor: number;
  currency: string;
  owned: boolean;
  promoImageUrl: string | null;
  coverUrl: string | null;
  version: StoreVersion | null;
};

export type StoreProductDetail = StoreProduct & {
  versions: StoreVersion[];
  previews: StorePreview[];
};

export type AuthSession = {
  id: string;
  verified: boolean;
  email: string | null;
  token: string;
  expiresAt: string;
};

export type OrderOutput = {
  id: string;
  deckId: string;
  provider: string;
  status: string;
  checkoutUrl: string | null;
  providerReference: string | null;
  priceMinor: number;
  currency: string;
  updatedAt: string;
};

export type PublicConfig = {
  systems: string[];
  guestAccess: boolean;
  emailVerification: boolean;
  devPayments: boolean;
};

const SESSION_KEY = "tarot_tree_shop_session_v1";

export function backendBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_TAROT_BACKEND_URL ?? "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");
}

export function resolveBackendUrl(path: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${backendBaseUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_TAROT_APP_URL ?? "https://app.soshallitbe.cyou"
  ).replace(/\/+$/, "");
}

export function apkDownloadUrl(): string {
  return (
    process.env.NEXT_PUBLIC_TAROT_APK_URL ?? "/downloads/tarottree-latest.apk"
  ).trim();
}

export function contactEmail(): string {
  return (
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "support@soshallitbe.cyou"
  ).trim();
}

export function extractSolanaSignature(raw: string): string {
  const cleaned = raw.trim();
  const match = cleaned.match(
    /https?:\/\/(?:www\.)?(?:solscan\.io|explorer\.solana\.com|solana\.fm)\/tx\/([1-9A-HJ-NP-Za-km-z]{64,100})/i,
  );
  if (match) return match[1];
  const noQuery = cleaned.split("?")[0].split("#")[0].replace(/\/+$/, "");
  if (noQuery.includes("/")) {
    const tail = noQuery.slice(noQuery.lastIndexOf("/") + 1);
    if (/^[1-9A-HJ-NP-Za-km-z]{64,100}$/.test(tail)) return tail;
  }
  return noQuery;
}

export type ProOffer = {
  earlySupporterTotal: number;
  earlySupporterTaken: number;
  earlySupporterRemaining: number;
  earlyMonthlyMinor: number;
  standardMonthlyMinor: number;
  annualMinor: number;
  standardAnnualMinor: number;
  lifetimeMinor?: number;
  currency: string;
  solanaWallet: string;
  usdcMint: string;
  fiatEnabled?: boolean;
  fiatProviders?: ("creem" | "paddle" | "lava")[];
  telegramStarsEnabled?: boolean;
};

export type ProReceiptOutput = {
  receiptNumber: string;
  earlySupporterSlot: number | null;
  periodEnd: string | null;
  amountDisplay: string;
  txSignature: string | null;
  emailSent: boolean;
};

export type ProOrderOutput = {
  id: string;
  email: string;
  plan: "early_monthly" | "monthly" | "annual" | "lifetime";
  provider: string;
  asset: "USDC" | "SOL" | "USD" | "XTR" | "DEV";
  status: string;
  priceMinorUsd: number;
  expectedAmountAtomic: number;
  amountDisplay: string;
  destinationWallet: string;
  referenceMemo: string;
  providerOrderId?: string | null;
  checkoutUrl?: string | null;
  txSignature: string | null;
  expiresAt: string;
  receipt: ProReceiptOutput | null;
};

export function loadStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token || !parsed?.expiresAt) return null;
    if (Date.parse(parsed.expiresAt) <= Date.now()) {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AuthSession | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore private-mode storage errors.
  }
}

export function formatPrice(priceMinor: number, currency: string, freeLabel: string): string {
  if (priceMinor <= 0) return freeLabel;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(priceMinor / 100);
  } catch {
    return `${(priceMinor / 100).toFixed(2)} ${currency}`;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function makeIdempotencyKey(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${rand}`;
}

async function apiJson<T>(
  path: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
    idempotencyPrefix?: string;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.idempotencyPrefix) {
    headers["Idempotency-Key"] = makeIdempotencyKey(options.idempotencyPrefix);
  }
  const res = await fetch(`${backendBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  const text = await res.text();
  let data: Record<string, unknown> | null = null;
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      if (!res.ok) {
        const err = new Error(`Server error (${res.status}). Please try again shortly.`) as Error & {
          status?: number;
        };
        err.status = res.status;
        throw err;
      }
      throw new Error("Unexpected response from server.");
    }
  }
  if (!res.ok) {
    const detail = (typeof data?.detail === "string" && data.detail) || `Request failed (${res.status})`;
    const err = new Error(detail) as Error & { code?: string; status?: number };
    err.code = typeof data?.code === "string" ? data.code : undefined;
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export async function fetchPublicConfig(): Promise<PublicConfig> {
  return apiJson<PublicConfig>("/api/v1/config/public/");
}

export async function fetchCatalog(token?: string | null): Promise<StoreProduct[]> {
  const page = await apiJson<{ results: StoreProduct[] }>("/api/v1/store/decks/", { token });
  return page.results ?? [];
}

export async function fetchProductDetail(
  slug: string,
  token?: string | null,
): Promise<StoreProductDetail> {
  return apiJson<StoreProductDetail>(`/api/v1/store/decks/${encodeURIComponent(slug)}/`, {
    token,
  });
}

export async function fetchLibrary(token: string): Promise<StoreProduct[]> {
  const page = await apiJson<{ results: StoreProduct[] }>("/api/v1/store/library/", { token });
  return page.results ?? [];
}

export async function fetchMe(token: string): Promise<{
  id: string;
  verified: boolean;
  email: string | null;
  name?: string | null;
  isPro?: boolean;
  proPlan?: string | null;
  proExpiresAt?: string | null;
  earlySupporterSlot?: number | null;
}> {
  return apiJson("/api/v1/account/me/", { token });
}

export async function startEmailAuth(email: string): Promise<{ devCode?: string }> {
  const data = await apiJson<{ devCode?: string } | null>("/api/v1/auth/email/start/", {
    method: "POST",
    body: { email },
  });
  return data ?? {};
}

export async function verifyEmailAuth(code: string, guestToken?: string | null): Promise<AuthSession> {
  return apiJson<AuthSession>("/api/v1/auth/email/verify/", {
    method: "POST",
    token: guestToken,
    body: { token: code },
  });
}

export async function exchangeHandoff(code: string): Promise<AuthSession> {
  return apiJson<AuthSession>("/api/v1/auth/handoff/exchange/", {
    method: "POST",
    body: { code },
  });
}

export async function logoutSession(token: string): Promise<void> {
  try {
    await apiJson("/api/v1/auth/logout/", { method: "POST", token });
  } catch {
    // Ignore revocation errors on logout.
  }
}

export async function acquireFreeProduct(deckId: string, token: string): Promise<{ owned: boolean }> {
  return apiJson(`/api/v1/store/decks/${encodeURIComponent(deckId)}/acquire-free/`, {
    method: "POST",
    token,
    idempotencyPrefix: `free-${deckId.slice(0, 8)}`,
  });
}

export async function fetchProOffer(): Promise<ProOffer> {
  return apiJson<ProOffer>("/api/v1/payments/pro/offer/");
}

export async function createProOrder(params: {
  email: string;
  plan: "early_monthly" | "monthly" | "annual" | "lifetime";
  asset: "USDC" | "SOL" | "DEV";
  locale?: string;
}): Promise<ProOrderOutput> {
  return apiJson<ProOrderOutput>("/api/v1/payments/pro/checkout/", {
    method: "POST",
    body: params,
  });
}

export async function createProFiatOrder(params: {
  email: string;
  plan: "early_monthly" | "monthly" | "annual" | "lifetime";
  provider: "creem" | "paddle" | "lava";
  locale?: string;
  returnUrl?: string;
}): Promise<ProOrderOutput> {
  return apiJson<ProOrderOutput>("/api/v1/payments/pro/fiat/checkout/", {
    method: "POST",
    body: params,
  });
}

export async function fetchProOrder(orderId: string): Promise<ProOrderOutput> {
  return apiJson<ProOrderOutput>(`/api/v1/payments/pro/orders/${encodeURIComponent(orderId)}/`);
}

export async function verifyProSolana(params: {
  orderId: string;
  txSignature: string;
}): Promise<ProOrderOutput> {
  return apiJson<ProOrderOutput>("/api/v1/payments/pro/solana/verify/", {
    method: "POST",
    body: params,
  });
}

export async function startCheckout(
  deckId: string,
  provider: string,
  token: string,
): Promise<OrderOutput> {
  return apiJson<OrderOutput>("/api/v1/payments/checkout/", {
    method: "POST",
    token,
    body: { deckId, provider },
    idempotencyPrefix: `pay-${deckId.slice(0, 8)}`,
  });
}

export async function fetchOrder(orderId: string, token: string): Promise<OrderOutput> {
  return apiJson<OrderOutput>(`/api/v1/payments/orders/${encodeURIComponent(orderId)}/`, {
    token,
  });
}

export async function completeDevSandboxPayment(order: OrderOutput): Promise<void> {
  const res = await fetch("/api/dev-pay", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: order.id,
      reference: order.providerReference,
      priceMinor: order.priceMinor,
      currency: order.currency,
      status: "paid",
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.detail ?? `Dev payment failed (${res.status})`);
  }
}
