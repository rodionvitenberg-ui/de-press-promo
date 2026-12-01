"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  acquireFreeProduct,
  appBaseUrl,
  completeDevSandboxPayment,
  exchangeHandoff,
  fetchCatalog,
  fetchOrder,
  fetchProductDetail,
  fetchPublicConfig,
  formatBytes,
  formatPrice,
  loadStoredSession,
  logoutSession,
  resolveBackendUrl,
  saveStoredSession,
  startCheckout,
  startEmailAuth,
  verifyEmailAuth,
  type AuthSession,
  type OrderOutput,
  type StoreProduct,
  type StoreProductDetail,
} from "./shop-api";

export type ShopLabels = {
  accountSignIn: string;
  accountSignOut: string;
  accountLink: string;
  filterAll: string;
  filterTarot: string;
  filterLenormand: string;
  filterRunes: string;
  filterOwned: string;
  ownedBadge: string;
  giftBadge: string;
  featuredBadge: string;
  freeLabel: string;
  claimGift: string;
  buyAction: string;
  openInApp: string;
  detailsAction: string;
  loading: string;
  emptyCatalog: string;
  offlineError: string;
  retry: string;
  emailTitle: string;
  emailHint: string;
  emailPlaceholder: string;
  sendCode: string;
  codePlaceholder: string;
  verifyCode: string;
  devCodeHint: string;
  backToEmail: string;
  close: string;
  previewsTitle: string;
  artistLabel: string;
  licenseLabel: string;
  sizeLabel: string;
  versionLabel: string;
  sandboxTitle: string;
  sandboxHint: string;
  sandboxConfirm: string;
  sandboxCancel: string;
  paymentSuccessTitle: string;
  paymentSuccessText: string;
  returnToApp: string;
  processing: string;
  cardsCount: string;
  runesCount: string;
};

type CategoryKey = "all" | "tarot" | "lenormand" | "runes" | "owned";

export default function ShopClient({ labels }: { labels: ShopLabels }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<CategoryKey>("all");
  const [devPayments, setDevPayments] = useState(false);

  // Return URL passed from the Flutter app (?return=...)
  const [returnUrl, setReturnUrl] = useState<string | null>(null);

  // Detail modal
  const [selected, setSelected] = useState<StoreProductDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Email auth modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<StoreProduct | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [codeStep, setCodeStep] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Checkout / sandbox modal
  const [activeOrder, setActiveOrder] = useState<{
    product: StoreProduct;
    order: OrderOutput;
  } | null>(null);
  const [paidProduct, setPaidProduct] = useState<StoreProduct | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadStore = useCallback(async (activeToken: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const [cfg, list] = await Promise.all([
        fetchPublicConfig().catch(() => ({
          systems: ["tarot", "lenormand", "runes"],
          guestAccess: true,
          emailVerification: true,
          devPayments: false,
        })),
        fetchCatalog(activeToken),
      ]);
      setDevPayments(cfg.devPayments);
      setProducts(list);
      return list;
    } catch (err) {
      setError(err instanceof Error ? err.message : labels.offlineError);
      return [];
    } finally {
      setLoading(false);
    }
  }, [labels.offlineError]);

  const openDetails = useCallback(
    async (slug: string, activeToken: string | null) => {
      setDetailLoading(true);
      setActionError(null);
      try {
        const detail = await fetchProductDetail(slug, activeToken);
        setSelected(detail);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : labels.offlineError);
      } finally {
        setDetailLoading(false);
      }
    },
    [labels.offlineError],
  );

  // Initial boot: consume ?handoff=<code> (if coming from Flutter app), ?deck=<slug>, ?return=<url>.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const handoff = params.get("handoff");
      const deckSlug = params.get("deck");
      const rawReturn = params.get("return");
      if (rawReturn && /^https?:\/\//i.test(rawReturn)) {
        setReturnUrl(rawReturn);
      }

      let currentSession = loadStoredSession();
      if (handoff) {
        try {
          currentSession = await exchangeHandoff(handoff);
          saveStoredSession(currentSession);
        } catch {
          // Expired/used handoff — fall back to existing session or anonymous browsing.
        }
        params.delete("handoff");
        const cleanQuery = params.toString();
        const nextUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`;
        window.history.replaceState(null, "", nextUrl);
      }
      if (cancelled) return;
      setSession(currentSession);
      const list = await loadStore(currentSession?.token ?? null);
      if (cancelled) return;
      if (deckSlug && list.some((p) => p.slug === deckSlug)) {
        await openDetails(deckSlug, currentSession?.token ?? null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadStore, openDetails]);

  const filtered = useMemo(() => {
    if (category === "all") return products;
    if (category === "owned") return products.filter((p) => p.owned);
    return products.filter((p) => p.system === category);
  }, [products, category]);

  const heroProduct = useMemo(() => {
    if (category !== "all") return null;
    return products.find((p) => p.featured) ?? null;
  }, [products, category]);

  const gridProducts = useMemo(() => {
    if (!heroProduct) return filtered;
    return filtered.filter((p) => p.id !== heroProduct.id);
  }, [filtered, heroProduct]);

  const beginPurchaseOrClaim = useCallback(
    async (product: StoreProduct, activeSession: AuthSession | null) => {
      setActionError(null);
      if (!activeSession || !activeSession.verified) {
        setPendingProduct(product);
        setAuthError(null);
        setAuthModalOpen(true);
        return;
      }
      setBusyId(product.id);
      try {
        if (product.free) {
          await acquireFreeProduct(product.id, activeSession.token);
          await loadStore(activeSession.token);
          if (selected?.id === product.id) {
            await openDetails(product.slug, activeSession.token);
          }
          setPaidProduct(product);
          return;
        }
        const provider = devPayments ? "dev" : "web";
        const order = await startCheckout(product.id, provider, activeSession.token);
        if (order.checkoutUrl) {
          window.location.href = order.checkoutUrl;
          return;
        }
        setActiveOrder({ product, order });
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "Checkout failed.");
      } finally {
        setBusyId(null);
      }
    },
    [devPayments, loadStore, openDetails, selected],
  );

  const handleConfirmSandbox = async () => {
    if (!activeOrder || !session) return;
    setBusyId(activeOrder.product.id);
    setActionError(null);
    try {
      await completeDevSandboxPayment(activeOrder.order);
      const updated = await fetchOrder(activeOrder.order.id, session.token);
      if (updated.status !== "paid") {
        throw new Error(`Unexpected order status: ${updated.status}`);
      }
      const bought = activeOrder.product;
      setActiveOrder(null);
      await loadStore(session.token);
      if (selected?.id === bought.id) {
        await openDetails(bought.slug, session.token);
      }
      setPaidProduct(bought);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Payment confirmation failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSendEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await startEmailAuth(trimmed);
      setDevCode(res.devCode ?? null);
      if (res.devCode) setCodeInput(res.devCode);
      setCodeStep(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not send code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      const nextSession = await verifyEmailAuth(trimmed, session?.token ?? null);
      saveStoredSession(nextSession);
      setSession(nextSession);
      setAuthModalOpen(false);
      setCodeStep(false);
      setCodeInput("");
      setDevCode(null);
      const list = await loadStore(nextSession.token);
      const target = pendingProduct;
      setPendingProduct(null);
      if (target) {
        const refreshed = list.find((p) => p.id === target.id) ?? target;
        if (!refreshed.owned) {
          await beginPurchaseOrClaim(refreshed, nextSession);
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (session) {
      await logoutSession(session.token);
    }
    saveStoredSession(null);
    setSession(null);
    await loadStore(null);
  };

  const returnHref = returnUrl ?? appBaseUrl();

  const itemCountLabel = (p: StoreProduct) => {
    const n = p.version?.cardCount;
    if (!n) return "";
    return p.system === "runes"
      ? `${n} ${labels.runesCount}`
      : `${n} ${labels.cardsCount}`;
  };

  const artworkFor = (p: StoreProduct) =>
    resolveBackendUrl(p.promoImageUrl) ?? resolveBackendUrl(p.coverUrl);

  return (
    <div className="shop-app">
      <div className="shop-toolbar">
        <div className="shop-filters" role="tablist">
          {(
            [
              ["all", labels.filterAll],
              ["tarot", labels.filterTarot],
              ["lenormand", labels.filterLenormand],
              ["runes", labels.filterRunes],
              ...(session ? ([["owned", labels.filterOwned]] as const) : []),
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={category === key}
              className={`shop-filter-pill${category === key ? " is-active" : ""}`}
              onClick={() => setCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="shop-account-bar">
          {session?.verified ? (
            <>
              <Link href="/account/" className="shop-account-email">
                {session.email ?? labels.accountLink}
              </Link>
              <button
                type="button"
                className="shop-btn shop-btn--ghost"
                onClick={handleLogout}
              >
                {labels.accountSignOut}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="shop-btn shop-btn--ghost"
              onClick={() => {
                setPendingProduct(null);
                setAuthError(null);
                setAuthModalOpen(true);
              }}
            >
              {labels.accountSignIn}
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="shop-alert" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="shop-status">{labels.loading}</div>
      ) : error ? (
        <div className="shop-status">
          <p>{error}</p>
          <button
            type="button"
            className="shop-btn shop-btn--primary"
            onClick={() => loadStore(session?.token ?? null)}
          >
            {labels.retry}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="shop-status">{labels.emptyCatalog}</div>
      ) : (
        <>
          {heroProduct && (
            <article className="shop-hero-card">
              <div
                className="shop-hero-media"
                onClick={() => openDetails(heroProduct.slug, session?.token ?? null)}
              >
                {artworkFor(heroProduct) && (
                  <img
                    src={artworkFor(heroProduct)!}
                    alt={heroProduct.title}
                    className="shop-card-img"
                  />
                )}
                <div className="shop-card-badges">
                  <span className="shop-tag">{heroProduct.system.toUpperCase()}</span>
                  {heroProduct.badge && (
                    <span className="shop-tag shop-tag--accent">
                      {heroProduct.free ? labels.giftBadge : labels.featuredBadge}
                    </span>
                  )}
                </div>
              </div>
              <div className="shop-hero-body">
                <p className="shop-card-meta">
                  {heroProduct.artist}
                  {itemCountLabel(heroProduct) ? ` · ${itemCountLabel(heroProduct)}` : ""}
                </p>
                <h2 className="shop-hero-title">{heroProduct.title}</h2>
                <p className="shop-card-desc">
                  {heroProduct.tagline || heroProduct.description}
                </p>
                <div className="shop-card-footer">
                  {heroProduct.owned ? (
                    <>
                      <span className="shop-owned-badge">✓ {labels.ownedBadge}</span>
                      <a href={returnHref} className="shop-btn shop-btn--ghost">
                        {labels.openInApp}
                      </a>
                    </>
                  ) : (
                    <>
                      <span className="shop-price">
                        {formatPrice(heroProduct.priceMinor, heroProduct.currency, labels.freeLabel)}
                      </span>
                      <div className="shop-card-actions">
                        <button
                          type="button"
                          className="shop-btn shop-btn--ghost"
                          onClick={() => openDetails(heroProduct.slug, session?.token ?? null)}
                        >
                          {labels.detailsAction}
                        </button>
                        <button
                          type="button"
                          className="shop-btn shop-btn--primary"
                          disabled={busyId === heroProduct.id}
                          onClick={() => beginPurchaseOrClaim(heroProduct, session)}
                        >
                          {busyId === heroProduct.id
                            ? labels.processing
                            : heroProduct.free
                              ? labels.claimGift
                              : labels.buyAction}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </article>
          )}

          <div className="shop-grid">
            {gridProducts.map((product) => {
              const art = artworkFor(product);
              return (
                <article key={product.id} className="shop-card">
                  <div
                    className="shop-card-media"
                    onClick={() => openDetails(product.slug, session?.token ?? null)}
                  >
                    {art && (
                      <img src={art} alt={product.title} className="shop-card-img" loading="lazy" />
                    )}
                    <div className="shop-card-badges">
                      <span className="shop-tag">{product.system.toUpperCase()}</span>
                      {product.free && (
                        <span className="shop-tag shop-tag--gift">{labels.giftBadge}</span>
                      )}
                    </div>
                  </div>
                  <div className="shop-card-body">
                    <p className="shop-card-meta">
                      {product.artist}
                      {itemCountLabel(product) ? ` · ${itemCountLabel(product)}` : ""}
                    </p>
                    <h3 className="shop-card-title">{product.title}</h3>
                    <p className="shop-card-desc">{product.tagline || product.description}</p>
                    <div className="shop-card-footer">
                      {product.owned ? (
                        <>
                          <span className="shop-owned-badge">✓ {labels.ownedBadge}</span>
                          <a href={returnHref} className="shop-btn shop-btn--ghost">
                            {labels.openInApp}
                          </a>
                        </>
                      ) : (
                        <>
                          <span className="shop-price">
                            {formatPrice(product.priceMinor, product.currency, labels.freeLabel)}
                          </span>
                          <button
                            type="button"
                            className="shop-btn shop-btn--primary"
                            disabled={busyId === product.id}
                            onClick={() => beginPurchaseOrClaim(product, session)}
                          >
                            {busyId === product.id
                              ? labels.processing
                              : product.free
                                ? labels.claimGift
                                : labels.buyAction}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Product Detail Modal */}
      {(selected || detailLoading) && (
        <div
          className="shop-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="shop-modal">
            <button
              type="button"
              className="shop-modal-close"
              onClick={() => setSelected(null)}
              aria-label={labels.close}
            >
              ×
            </button>
            {detailLoading || !selected ? (
              <div className="shop-status">{labels.loading}</div>
            ) : (
              <>
                <p className="shop-card-meta">
                  {selected.system.toUpperCase()}
                  {itemCountLabel(selected) ? ` · ${itemCountLabel(selected)}` : ""}
                </p>
                <h2 className="shop-modal-title">{selected.title}</h2>
                <p className="shop-modal-desc">{selected.description}</p>

                {selected.previews.length > 0 && (
                  <div className="shop-previews">
                    <p className="shop-previews-title">{labels.previewsTitle}</p>
                    <div className="shop-previews-strip">
                      {selected.previews.map((asset, i) => {
                        const url = resolveBackendUrl(asset.url);
                        if (!url) return null;
                        return (
                          <img
                            key={`${asset.url}-${i}`}
                            src={url}
                            alt={`${selected.title} ${i + 1}`}
                            className="shop-preview-thumb"
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                <dl className="shop-meta-list">
                  {selected.artist && (
                    <div>
                      <dt>{labels.artistLabel}</dt>
                      <dd>{selected.artist}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{labels.licenseLabel}</dt>
                    <dd>{selected.license}</dd>
                  </div>
                  {selected.version && (
                    <>
                      <div>
                        <dt>{labels.sizeLabel}</dt>
                        <dd>{formatBytes(selected.version.sizeBytes)}</dd>
                      </div>
                      <div>
                        <dt>{labels.versionLabel}</dt>
                        <dd>v{selected.version.version}</dd>
                      </div>
                    </>
                  )}
                </dl>

                <div className="shop-modal-footer">
                  {selected.owned ? (
                    <>
                      <span className="shop-owned-badge">✓ {labels.ownedBadge}</span>
                      <a href={returnHref} className="shop-btn shop-btn--primary">
                        {labels.openInApp}
                      </a>
                    </>
                  ) : (
                    <>
                      <span className="shop-price">
                        {formatPrice(selected.priceMinor, selected.currency, labels.freeLabel)}
                      </span>
                      <button
                        type="button"
                        className="shop-btn shop-btn--primary"
                        disabled={busyId === selected.id}
                        onClick={() => beginPurchaseOrClaim(selected, session)}
                      >
                        {busyId === selected.id
                          ? labels.processing
                          : selected.free
                            ? labels.claimGift
                            : labels.buyAction}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Email Sign-In / Registration Modal */}
      {authModalOpen && (
        <div
          className="shop-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAuthModalOpen(false);
          }}
        >
          <div className="shop-modal shop-modal--compact">
            <button
              type="button"
              className="shop-modal-close"
              onClick={() => setAuthModalOpen(false)}
              aria-label={labels.close}
            >
              ×
            </button>
            <h2 className="shop-modal-title">{labels.emailTitle}</h2>
            <p className="shop-modal-desc">{labels.emailHint}</p>
            {authError && <div className="shop-alert">{authError}</div>}

            {!codeStep ? (
              <form onSubmit={handleSendEmailCode} className="shop-form">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={labels.emailPlaceholder}
                  className="shop-input"
                  autoComplete="email"
                />
                <button
                  type="submit"
                  className="shop-btn shop-btn--primary"
                  disabled={authBusy}
                >
                  {authBusy ? labels.processing : labels.sendCode}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyEmailCode} className="shop-form">
                {devCode && (
                  <p className="shop-dev-note">
                    {labels.devCodeHint}: <code>{devCode}</code>
                  </p>
                )}
                <input
                  type="text"
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={labels.codePlaceholder}
                  className="shop-input"
                  autoComplete="one-time-code"
                />
                <div className="shop-card-actions">
                  <button
                    type="button"
                    className="shop-btn shop-btn--ghost"
                    onClick={() => setCodeStep(false)}
                  >
                    {labels.backToEmail}
                  </button>
                  <button
                    type="submit"
                    className="shop-btn shop-btn--primary"
                    disabled={authBusy}
                  >
                    {authBusy ? labels.processing : labels.verifyCode}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Dev Sandbox Payment Confirmation Modal */}
      {activeOrder && (
        <div className="shop-modal-backdrop" role="dialog" aria-modal="true">
          <div className="shop-modal shop-modal--compact">
            <p className="shop-tag shop-tag--accent">SANDBOX</p>
            <h2 className="shop-modal-title">{labels.sandboxTitle}</h2>
            <p className="shop-modal-desc">{labels.sandboxHint}</p>
            <dl className="shop-meta-list">
              <div>
                <dt>{activeOrder.product.title}</dt>
                <dd>
                  {formatPrice(
                    activeOrder.order.priceMinor,
                    activeOrder.order.currency,
                    labels.freeLabel,
                  )}
                </dd>
              </div>
              <div>
                <dt>Order</dt>
                <dd>{activeOrder.order.id.slice(0, 8)}…</dd>
              </div>
            </dl>
            <div className="shop-card-actions">
              <button
                type="button"
                className="shop-btn shop-btn--ghost"
                onClick={() => setActiveOrder(null)}
              >
                {labels.sandboxCancel}
              </button>
              <button
                type="button"
                className="shop-btn shop-btn--primary"
                disabled={busyId === activeOrder.product.id}
                onClick={handleConfirmSandbox}
              >
                {busyId === activeOrder.product.id
                  ? labels.processing
                  : labels.sandboxConfirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase / Gift Success Modal */}
      {paidProduct && (
        <div
          className="shop-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPaidProduct(null);
          }}
        >
          <div className="shop-modal shop-modal--compact">
            <span className="shop-owned-badge">✓ {labels.ownedBadge}</span>
            <h2 className="shop-modal-title">{labels.paymentSuccessTitle}</h2>
            <p className="shop-modal-desc">
              {paidProduct.title} — {labels.paymentSuccessText}
            </p>
            <div className="shop-card-actions">
              <button
                type="button"
                className="shop-btn shop-btn--ghost"
                onClick={() => setPaidProduct(null)}
              >
                {labels.close}
              </button>
              <a href={returnHref} className="shop-btn shop-btn--primary">
                {labels.returnToApp}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
