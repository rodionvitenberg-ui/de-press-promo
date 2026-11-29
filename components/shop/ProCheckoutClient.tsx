"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  apkDownloadUrl,
  appBaseUrl,
  createProFiatOrder,
  createProOrder,
  extractSolanaSignature,
  fetchProOffer,
  fetchProOrder,
  loadStoredSession,
  verifyProSolana,
  type ProOffer,
  type ProOrderOutput,
} from "./shop-api";

export type ProCheckoutLabels = {
  lifetime: string;
  next: string;
  method: string;
  retry: string;
  copy: string;
  waiting: string;
  pending: string;
  saveReceipt: string;
  offline: string;


  monthlyTitle: string;


  annualTitle: string;


  emailLabel: string;
  emailPlaceholder: string;
  emailHelp: string;
  assetLabel: string;
  assetUsdc: string;
  assetSol: string;
  startCheckout: string;
  processing: string;
  stepSendTitle: string;
  walletLabel: string;
  copyWallet: string;
  copiedWallet: string;
  amountLabel: string;
  memoLabel: string;
  txLabel: string;
  txPlaceholder: string;
  verifyAction: string;
  changeOrder: string;
  successTitle: string;
  receiptLabel: string;
  slotLabel: string;
  receiptEmailed: string;
  howtoTitle: string;
  howtoSteps: string;
  openWebApp: string;
  downloadApk: string;
  supportLinkLabel: string;
  termsLabel: string;
  privacyLabel: string;
  invalidEmail: string;
  invalidTx: string;
};

const PENDING_ORDER_KEY = "tarot_tree_pending_pro_order_v1";
const STATIC_QR_WALLET = "7oF9eiHf9vYAeEPyQsVoMYhvoq4tt7cuLM2yMXt9yWpu";

const DEFAULT_OFFER: ProOffer = {
  earlySupporterTotal: 100,
  earlySupporterTaken: 0,
  earlySupporterRemaining: 100,
  earlyMonthlyMinor: 444,
  standardMonthlyMinor: 777,
  annualMinor: 4444,
  standardAnnualMinor: 7777,
  lifetimeMinor: 5999,
  currency: "USD",
  solanaWallet: STATIC_QR_WALLET,
  usdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
};

function formatUsdMinor(minor: number): string {
  return `$${(minor / 100).toFixed(2)}`;
}

function safeReturnUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === "https:" ||
      (parsed.protocol === "http:" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1"))
    ) {
      return parsed.toString();
    }
  } catch {
    // Ignore malformed return URLs.
  }
  return null;
}

function exactTransferAmount(order: ProOrderOutput): string {
  if (order.asset === "USDC") {
    return (order.expectedAmountAtomic / 1_000_000).toFixed(2);
  }
  if (order.asset === "SOL") {
    return (order.expectedAmountAtomic / 1_000_000_000).toFixed(5);
  }
  return (order.priceMinorUsd / 100).toFixed(2);
}

function buildSolanaPayUri(order: ProOrderOutput, usdcMint: string): string {
  const params = new URLSearchParams();
  params.set("amount", exactTransferAmount(order));
  if (order.asset === "USDC" && usdcMint) {
    params.set("spl-token", usdcMint);
  }
  if (order.referenceMemo) {
    params.set("memo", order.referenceMemo);
  }
  params.set("label", "Tarot Tree PRO");
  return `solana:${order.destinationWallet}?${params.toString()}`;
}

type PaymentRail = "creem" | "paddle" | "lava" | "solana";

function railLabel(rail: PaymentRail): string {
  switch (rail) {
    case "creem":
    case "paddle":
      return "Visa / Mastercard · Apple Pay · Google Pay";
    case "lava":
      return "Lava.top · МИР / СБП";
    case "solana":
      return "Solana (USDC / SOL)";
  }
}

export default function ProCheckoutClient({
  labels,
  locale,
}: {
  locale: string;
  labels: ProCheckoutLabels;
}) {
  const [offer, setOffer] = useState<ProOffer>(DEFAULT_OFFER);
  const [offerState, setOfferState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [choosingPayment, setChoosingPayment] = useState(false);
  const [plan, setPlan] = useState<"early_monthly" | "annual" | "lifetime">(
    "early_monthly",
  );
  const [rail, setRail] = useState<PaymentRail>("solana");
  const [asset, setAsset] = useState<"USDC" | "SOL">("USDC");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<ProOrderOutput | null>(null);
  const [txSignature, setTxSignature] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmationDelayed, setConfirmationDelayed] = useState(false);
  const [pollingPaidOrder, setPollingPaidOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [returnHref, setReturnHref] = useState<string>(appBaseUrl());
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const fiatProviders = offer.fiatProviders ?? [];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get("email")?.trim();
    const qPlan = params.get("plan")?.trim();
    const qReturn = safeReturnUrl(params.get("return"));
    const paidOrderId = params.get("paid_order")?.trim();
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (qReturn) setReturnHref(qReturn);
      if (qPlan === "annual") setPlan("annual");
      if (qPlan === "lifetime") setPlan("lifetime");
      if (qEmail) {
        setEmail(qEmail);
      } else {
        const saved = loadStoredSession();
        if (saved?.email) setEmail(saved.email);
      }

      // If returning from hosted fiat checkout (Creem / Paddle / Lava.top), poll order status.
      if (paidOrderId) {
        setPollingPaidOrder(true);
        (async () => {
          for (let attempt = 0; attempt < 6 && !cancelled; attempt++) {
            try {
              const fetched = await fetchProOrder(paidOrderId);
              if (cancelled) return;
              if (fetched.status === "paid" && fetched.receipt) {
                setOrder(fetched);
                setPollingPaidOrder(false);
                return;
              }
            } catch {
              // Keep retrying briefly while webhook settles.
            }
            await new Promise((r) => setTimeout(r, 2000));
          }
          if (!cancelled) {
            setPollingPaidOrder(false);
            setConfirmationDelayed(true);
          }
        })();
      } else {
        // Restore an active pending Solana order if mobile browser reloaded the tab during Phantom switch.
        try {
          const raw = window.sessionStorage.getItem(PENDING_ORDER_KEY);
          if (raw) {
            const restored = JSON.parse(raw) as ProOrderOutput;
            if (
              restored?.id &&
              restored.provider === "solana" &&
              restored.status !== "paid" &&
              Date.parse(restored.expiresAt) > Date.now()
            ) {
              setOrder(restored);
              if (restored.email && !qEmail) setEmail(restored.email);
            } else {
              window.sessionStorage.removeItem(PENDING_ORDER_KEY);
            }
          }
        } catch {
          // Ignore storage errors.
        }
      }
    });
    fetchProOffer()
      .then((nextOffer) => {
        if (cancelled) return;
        setOffer(nextOffer);
        setOfferState("ready");
        if (
          nextOffer.fiatEnabled &&
          nextOffer.fiatProviders &&
          nextOffer.fiatProviders.length > 0
        ) {
          setRail(nextOffer.fiatProviders[0]);
        }
      })
      .catch(() => {
        if (!cancelled) setOfferState("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!order || order.status === "paid") {
      return;
    }
    const tick = () => {
      const diff = Math.max(
        0,
        Math.floor((Date.parse(order.expiresAt) - Date.now()) / 1000),
      );
      setSecondsLeft(diff);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [order]);

  function persistOrder(next: ProOrderOutput | null) {
    setOrder(next);
    try {
      if (!next || next.status === "paid") {
        window.sessionStorage.removeItem(PENDING_ORDER_KEY);
      } else {
        window.sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(next));
      }
    } catch {
      // Ignore storage errors.
    }
  }

  const hasEarlySlots =
    offerState === "ready" && offer.earlySupporterRemaining > 0;
  const activeMonthlyMinor = hasEarlySlots
    ? offer.earlyMonthlyMinor
    : offer.standardMonthlyMinor;
  const activeAnnualMinor = hasEarlySlots
    ? offer.annualMinor
    : offer.standardAnnualMinor;

  async function handleStartOrder(e: React.FormEvent) {
    e.preventDefault();
    if (offerState !== "ready" || !choosingPayment) return;
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError(labels.invalidEmail);
      return;
    }
    setBusy(true);
    setError(null);
    const selectedPlan =
      plan === "lifetime"
        ? "lifetime"
        : plan === "annual"
          ? "annual"
          : hasEarlySlots
            ? "early_monthly"
            : "monthly";
    try {
      if (rail !== "solana") {
        const created = await createProFiatOrder({
          email: clean,
          plan: selectedPlan,
          locale,
          provider: rail,
        });
        if (created.checkoutUrl) {
          window.location.assign(created.checkoutUrl);
          return;
        }
        throw new Error(labels.offline);
      }
      const created = await createProOrder({
        email: clean,
        plan: selectedPlan,
        locale,
        asset,
      });
      persistOrder(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : labels.invalidEmail);
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyTx(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    const sig = extractSolanaSignature(txSignature);
    if (!/^[1-9A-HJ-NP-Za-km-z]{64,100}$/.test(sig)) {
      setError(labels.invalidTx);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const confirmed = await verifyProSolana({
        orderId: order.id,
        txSignature: sig,
      });
      persistOrder(confirmed);
      fetchProOffer()
        .then(setOffer)
        .catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : labels.invalidTx);
    } finally {
      setBusy(false);
    }
  }

  async function copyValue(field: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(
        () => setCopiedField((prev) => (prev === field ? null : prev)),
        2000,
      );
    } catch {
      // Clipboard blocked in insecure context.
    }
  }

  const paid = order?.status === "paid" && order.receipt;
  const countdownText =
    secondsLeft !== null
      ? `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`
      : null;

  return (
    <div className="pro-checkout">
      {confirmationDelayed ? (
        <section role="status">
          <p>{labels.pending}</p>
          <button onClick={() => window.location.reload()}>
            {labels.retry}
          </button>
        </section>
      ) : pollingPaidOrder ? (
        <section className="pro-card">
          <h2 className="pro-card-title">{labels.waiting}</h2>
        </section>
      ) : paid && order.receipt ? (
        <section className="pro-card pro-card--success">
          <h2 className="pro-card-title">{labels.successTitle}</h2>
          <p className="pro-meta-line">
            <strong>{labels.receiptLabel}:</strong>{" "}
            <code className="pro-code">{order.receipt.receiptNumber}</code>{" "}
            <button
              type="button"
              className="shop-filter-pill"
              onClick={() => copyValue("receipt", order.receipt!.receiptNumber)}
            >
              {copiedField === "receipt" ? labels.copiedWallet : labels.copy}
            </button>
          </p>
          {order.receipt.earlySupporterSlot ? (
            <p className="pro-meta-line">
              <strong>{labels.slotLabel}:</strong> #
              {order.receipt.earlySupporterSlot} / {offer.earlySupporterTotal}
            </p>
          ) : null}
          <p className="pro-meta-line">
            {order.receipt.emailSent
              ? labels.receiptEmailed
              : labels.saveReceipt}
          </p>
          <div className="pro-howto">
            <h3>{labels.howtoTitle}</h3>
            <p>{labels.howtoSteps}</p>
          </div>
          <div className="pro-actions">
            <a
              href={returnHref}
              target="_blank"
              rel="noopener noreferrer"
              className="shop-filter-pill is-active"
            >
              {labels.openWebApp}
            </a>
            {apkDownloadUrl() && (
              <a href={apkDownloadUrl()} className="shop-filter-pill">
                {labels.downloadApk}
              </a>
            )}
          </div>
        </section>
      ) : !order ? (
        <form className="pro-card" onSubmit={handleStartOrder}>
          {offerState === "ready" ? (
            <>
              <div className="pro-plans">
                <button
                  type="button"
                  className={`pro-plan-tile ${plan === "early_monthly" ? "is-selected" : ""}`}
                  aria-pressed={plan === "early_monthly"}
                  onClick={() => setPlan("early_monthly")}
                >
                  <span className="pro-plan-name">{labels.monthlyTitle}</span>
                  <span className="pro-plan-prices">
                    <strong>{formatUsdMinor(activeMonthlyMinor)}</strong>
                    {hasEarlySlots &&
                    offer.standardMonthlyMinor > activeMonthlyMinor ? (
                      <del>{formatUsdMinor(offer.standardMonthlyMinor)}</del>
                    ) : null}
                  </span>
                </button>

                <button
                  type="button"
                  className={`pro-plan-tile ${plan === "annual" ? "is-selected" : ""}`}
                  aria-pressed={plan === "annual"}
                  onClick={() => setPlan("annual")}
                >
                  <span className="pro-plan-name">{labels.annualTitle}</span>
                  <span className="pro-plan-prices">
                    <strong>{formatUsdMinor(activeAnnualMinor)}</strong>
                    {hasEarlySlots &&
                    offer.standardAnnualMinor > activeAnnualMinor ? (
                      <del>{formatUsdMinor(offer.standardAnnualMinor)}</del>
                    ) : null}
                  </span>
                </button>

                <button
                  type="button"
                  className={`pro-plan-tile ${plan === "lifetime" ? "is-selected" : ""}`}
                  aria-pressed={plan === "lifetime"}
                  onClick={() => setPlan("lifetime")}
                >
                  <span className="pro-plan-name">{labels.lifetime}</span>
                  <span className="pro-plan-prices">
                    <strong>
                      {formatUsdMinor(offer.lifetimeMinor ?? 5999)}
                    </strong>
                  </span>
                </button>
              </div>

              {!choosingPayment && (
                <button
                  type="button"
                  className="pro-submit-btn"
                  onClick={() => setChoosingPayment(true)}
                >
                  {labels.next}
                </button>
              )}
              {choosingPayment && (
                <>
                  <label className="pro-field">
                    <span>{labels.emailLabel}</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={labels.emailPlaceholder}
                      className="pro-input"
                    />
                    <small>{labels.emailHelp}</small>
                  </label>

                  {fiatProviders.length > 0 ? (
                    <div className="pro-asset-row">
                      <span className="pro-field-label">{labels.method}</span>
                      <div className="shop-filters">
                        {fiatProviders.map((provider) => (
                          <button
                            key={provider}
                            type="button"
                            className={`shop-filter-pill ${rail === provider ? "is-active" : ""}`}
                            onClick={() => setRail(provider)}
                          >
                            {railLabel(provider)}
                          </button>
                        ))}
                        <button
                          type="button"
                          className={`shop-filter-pill ${rail === "solana" ? "is-active" : ""}`}
                          onClick={() => setRail("solana")}
                        >
                          {railLabel("solana")}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {rail === "solana" ? (
                    <div className="pro-asset-row">
                      <span className="pro-field-label">
                        {labels.assetLabel}
                      </span>
                      <div className="shop-filters">
                        <button
                          type="button"
                          className={`shop-filter-pill ${asset === "USDC" ? "is-active" : ""}`}
                          onClick={() => setAsset("USDC")}
                        >
                          {labels.assetUsdc}
                        </button>
                        <button
                          type="button"
                          className={`shop-filter-pill ${asset === "SOL" ? "is-active" : ""}`}
                          onClick={() => setAsset("SOL")}
                        >
                          {labels.assetSol}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {error ? <p className="pro-error">{error}</p> : null}

                  <button
                    type="submit"
                    disabled={busy}
                    className="pro-submit-btn"
                  >
                    {busy
                      ? labels.processing
                      : rail === "solana"
                        ? labels.startCheckout
                        : railLabel(rail)}
                  </button>

                  <div className="pro-howto">
                    <h3>{labels.howtoTitle}</h3>
                    <p>{labels.howtoSteps}</p>
                  </div>
                </>
              )}
            </>
          ) : (
            <p role="status">
              {offerState === "loading" ? (
                "…"
              ) : (
                <>
                  <span>{labels.offline} </span>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                  >
                    {labels.retry}
                  </button>
                </>
              )}
            </p>
          )}
        </form>
      ) : (
        <form className="pro-card" onSubmit={handleVerifyTx}>
          <h2 className="pro-card-title">
            {labels.stepSendTitle}
            {countdownText ? (
              <span className="pro-timer"> · {countdownText}</span>
            ) : null}
          </h2>
          <div className="pro-solana-box">
            {order.destinationWallet === STATIC_QR_WALLET ? (
              <img
                src="/static/assets/images/support/qr-solana.svg"
                alt="Solana Wallet QR"
                width={148}
                height={148}
                className="pro-qr"
              />
            ) : null}
            <div className="pro-solana-details">
              <p>
                <strong>{labels.amountLabel}:</strong> {order.amountDisplay}
              </p>
              <p>
                <strong>{labels.walletLabel}:</strong>{" "}
                <code className="pro-code">{order.destinationWallet}</code>
              </p>
              <p>
                <strong>{labels.memoLabel}:</strong>{" "}
                <code className="pro-code">{order.referenceMemo}</code>
              </p>
              <div className="pro-actions">
                <a
                  href={buildSolanaPayUri(order, offer.usdcMint)}
                  className="shop-filter-pill is-active"
                >
                  {"Phantom / Solflare ↗"}
                </a>
                <button
                  type="button"
                  className="shop-filter-pill"
                  onClick={() => copyValue("wallet", order.destinationWallet)}
                >
                  {copiedField === "wallet"
                    ? labels.copiedWallet
                    : labels.copyWallet}
                </button>
                <button
                  type="button"
                  className="shop-filter-pill"
                  onClick={() =>
                    copyValue("amount", exactTransferAmount(order))
                  }
                >
                  {copiedField === "amount" ? labels.copiedWallet : labels.copy}
                </button>
                <button
                  type="button"
                  className="shop-filter-pill"
                  onClick={() => copyValue("memo", order.referenceMemo)}
                >
                  {copiedField === "memo" ? labels.copiedWallet : labels.copy}
                </button>
              </div>
            </div>
          </div>

          <label className="pro-field">
            <span>{labels.txLabel}</span>
            <input
              type="text"
              required
              value={txSignature}
              onChange={(e) => setTxSignature(e.target.value)}
              placeholder={labels.txPlaceholder}
              className="pro-input"
            />
          </label>

          {error ? <p className="pro-error">{error}</p> : null}

          <div className="pro-actions">
            <button type="submit" disabled={busy} className="pro-submit-btn">
              {busy ? labels.processing : labels.verifyAction}
            </button>
            <button
              type="button"
              className="shop-filter-pill"
              onClick={() => {
                persistOrder(null);
                setError(null);
              }}
            >
              {labels.changeOrder}
            </button>
          </div>
        </form>
      )}

      <div className="pro-secondary-links">
        <a href={returnHref} target="_blank" rel="noopener noreferrer">
          {labels.openWebApp}
        </a>
        {" · "}
        {apkDownloadUrl() && (
          <a href={apkDownloadUrl()}>{labels.downloadApk}</a>
        )}
        {" · "}
        <a href="#support">{labels.supportLinkLabel}</a>
        {" · "}
        <Link href="/terms/">{labels.termsLabel}</Link>
        {" · "}
        <Link href="/privacy/">{labels.privacyLabel}</Link>
      </div>
    </div>
  );
}
