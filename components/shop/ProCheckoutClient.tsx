"use client";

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
  manifesto: string;
  evolvingNote: string;
  earlyBadge: string;
  slotsRemaining: string;
  starterTitle: string;
  starterPeriod: string;
  starterBadge: string;
  monthlyTitle: string;
  monthlyPeriod: string;
  monthlyBadge: string;
  annualTitle: string;
  annualPeriod: string;
  annualBadge: string;
  tierFree: string;
  tierStarter: string;
  tierPro: string;
  matrixFeature: string;
  matrixCore: string;
  matrixCoreVal: string;
  matrixSpreads: string;
  matrixSpreadsFree: string;
  matrixSpreadsAll: string;
  matrixCustomSpreads: string;
  matrixSynastry: string;
  matrixNatal: string;
  matrixUnlimited: string;
  matrixReadings: string;
  matrixInsights: string;
  matrixVoice: string;
  matrixIncluded: string;
  matrixLocked: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailHelp: string;
  assetLabel: string;
  assetUsdc: string;
  assetSol: string;
  paymentMethodLabel: string;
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

/**
 * Fallback offer synced 1:1 with live backend SSOT (`backend/config/settings.py`):
 *   - early_monthly (Starter Pack): $4.44 / mo (444)
 *   - monthly       (PRO Monthly):  $7.77 / mo (777)
 *   - annual        (PRO Annual):   $44.40 / yr (4440)
 * Live values are hydrated dynamically from `GET /api/v1/payments/pro/offer/`.
 */
const DEFAULT_OFFER: ProOffer = {
  earlySupporterTotal: 100,
  earlySupporterTaken: 0,
  earlySupporterRemaining: 100,
  earlyMonthlyMinor: 444,
  standardMonthlyMinor: 777,
  annualMinor: 4440,
  standardAnnualMinor: 7777,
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

type PlanId = "early_monthly" | "monthly" | "annual";
type PaymentRail = "creem" | "paddle" | "lava" | "solana";

function railLabel(rail: PaymentRail, isRu: boolean): string {
  switch (rail) {
    case "creem":
    case "paddle":
      return isRu ? "Карта · Apple Pay · Google Pay" : "Card · Apple Pay · Google Pay";
    case "lava":
      return isRu ? "Карты мира · МИР / СБП (Lava.top)" : "Card / CIS (Lava.top)";
    case "solana":
      return "Solana (USDC / SOL)";
  }
}

export default function ProCheckoutClient({
  labels,
  locale,
}: {
  labels: ProCheckoutLabels;
  locale: string;
}) {
  const [offer, setOffer] = useState<ProOffer>(DEFAULT_OFFER);
  const [plan, setPlan] = useState<PlanId>("early_monthly");
  const [rail, setRail] = useState<PaymentRail>("solana");
  const [asset, setAsset] = useState<"USDC" | "SOL">("USDC");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<ProOrderOutput | null>(null);
  const [txSignature, setTxSignature] = useState("");
  const [busy, setBusy] = useState(false);
  const [pollingPaidOrder, setPollingPaidOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [returnHref, setReturnHref] = useState<string>(appBaseUrl());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const isRu = locale.toLowerCase().startsWith("ru");
  const fiatProviders = offer.fiatProviders ?? [];

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      const params = new URLSearchParams(window.location.search);
      const qEmail = params.get("email")?.trim();
      const qPlan = params.get("plan")?.trim();
      const qReturn = safeReturnUrl(params.get("return"));
      const paidOrderId = params.get("paid_order")?.trim();

      if (qReturn) setReturnHref(qReturn);
      if (qPlan === "annual") setPlan("annual");
      else if (qPlan === "monthly") setPlan("monthly");
      else if (qPlan === "early_monthly") setPlan("early_monthly");

      if (qEmail) {
        setEmail(qEmail);
      } else {
        const saved = loadStoredSession();
        if (saved?.email) setEmail(saved.email);
      }

      if (paidOrderId) {
        setPollingPaidOrder(true);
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
        if (!cancelled) setPollingPaidOrder(false);
      } else {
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
    };

    void Promise.resolve().then(() => {
      if (!cancelled) void hydrate();
    });

    fetchProOffer()
      .then((nextOffer) => {
        if (cancelled) return;
        setOffer(nextOffer);
        if (
          nextOffer.fiatEnabled &&
          nextOffer.fiatProviders &&
          nextOffer.fiatProviders.length > 0
        ) {
          setRail(nextOffer.fiatProviders[0]);
        }
      })
      .catch(() => {
        // Keep default fallback offer if backend is offline.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!order || order.status === "paid") return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order]);

  const secondsLeft =
    order && order.status !== "paid"
      ? Math.max(0, Math.floor((Date.parse(order.expiresAt) - nowMs) / 1000))
      : null;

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

  const hasEarlySlots = offer.earlySupporterRemaining > 0;
  const starterMinor = offer.earlyMonthlyMinor ?? 444;
  const proMonthlyMinor = offer.standardMonthlyMinor ?? 777;
  const proAnnualMinor = offer.annualMinor ?? 4440;

  const slotsText = labels.slotsRemaining
    .replace("{remaining}", String(offer.earlySupporterRemaining))
    .replace("{total}", String(offer.earlySupporterTotal));

  async function handleStartOrder(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError(labels.invalidEmail);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (rail !== "solana") {
        const created = await createProFiatOrder({
          email: clean,
          plan,
          provider: rail,
          locale,
        });
        if (created.checkoutUrl) {
          window.location.assign(created.checkoutUrl);
          return;
        }
        throw new Error(
          isRu
            ? "Не удалось открыть платёжную страницу."
            : "Could not open checkout page.",
        );
      }
      const created = await createProOrder({
        email: clean,
        plan,
        asset,
        locale,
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
      fetchProOffer().then(setOffer).catch(() => {});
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

  const matrixRows = [
    {
      feature: labels.matrixCore,
      free: labels.matrixCoreVal,
      starter: labels.matrixCoreVal,
      pro: labels.matrixCoreVal,
    },
    {
      feature: labels.matrixSpreads,
      free: labels.matrixSpreadsFree,
      starter: labels.matrixSpreadsAll,
      pro: labels.matrixSpreadsAll,
    },
    {
      feature: labels.matrixReadings,
      free: "2 / d",
      starter: "7 / d",
      pro: "50 / d",
    },
    {
      feature: labels.matrixInsights,
      free: "5 / d",
      starter: labels.matrixUnlimited,
      pro: labels.matrixUnlimited,
    },
    {
      feature: labels.matrixVoice,
      free: labels.matrixLocked,
      starter: labels.matrixIncluded,
      pro: labels.matrixIncluded,
    },
    {
      feature: labels.matrixCustomSpreads,
      free: labels.matrixLocked,
      starter: labels.matrixLocked,
      pro: labels.matrixIncluded,
    },
    {
      feature: labels.matrixSynastry,
      free: labels.matrixLocked,
      starter: labels.matrixLocked,
      pro: labels.matrixIncluded,
    },
    {
      feature: labels.matrixNatal,
      free: "2",
      starter: "2",
      pro: labels.matrixUnlimited,
    },
  ];

  return (
    <div className="pro-checkout">
      <div className="pro-manifesto-banner">
        <p>{labels.manifesto}</p>
      </div>

      {hasEarlySlots ? (
        <div className="pro-early-banner">
          <span className="pro-early-pill">{labels.earlyBadge}</span>
          <span className="pro-early-slots">{slotsText}</span>
        </div>
      ) : null}

      <div className="pro-matrix-wrap">
        <table className="pro-matrix">
          <thead>
            <tr>
              <th>{labels.matrixFeature}</th>
              <th>{labels.tierFree}</th>
              <th>{labels.tierStarter}</th>
              <th className="is-highlight">{labels.tierPro}</th>
            </tr>
          </thead>
          <tbody>
            {matrixRows.map((row) => (
              <tr key={row.feature}>
                <td>{row.feature}</td>
                <td>{row.free}</td>
                <td>{row.starter}</td>
                <td className="is-highlight">{row.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pollingPaidOrder ? (
        <section className="pro-card">
          <h3 className="pro-card-title">
            {isRu ? "Подтверждаем вашу оплату…" : "Confirming your payment…"}
          </h3>
          <p className="pro-meta-line">
            {isRu
              ? "Обычно это занимает 2–5 секунд. Не закрывайте страницу."
              : "This usually takes 2–5 seconds. Please keep this page open."}
          </p>
        </section>
      ) : paid && order.receipt ? (
        <section className="pro-card pro-card--success">
          <h3 className="pro-card-title">{labels.successTitle}</h3>
          <p className="pro-meta-line">
            <strong>{labels.receiptLabel}:</strong>{" "}
            <code className="pro-code">{order.receipt.receiptNumber}</code>{" "}
            <button
              type="button"
              className="shop-filter-pill"
              onClick={() => copyValue("receipt", order.receipt!.receiptNumber)}
            >
              {copiedField === "receipt"
                ? labels.copiedWallet
                : isRu
                  ? "Копировать чек"
                  : "Copy receipt"}
            </button>
          </p>
          {order.receipt.earlySupporterSlot ? (
            <p className="pro-meta-line">
              <strong>{labels.slotLabel}:</strong> #{order.receipt.earlySupporterSlot} /{" "}
              {offer.earlySupporterTotal}
            </p>
          ) : null}
          <p className="pro-meta-line">
            {order.receipt.emailSent
              ? labels.receiptEmailed
              : isRu
                ? "Сохраните номер чека выше (он понадобится, если вы ещё не регистрировались в приложении)."
                : "Please save your receipt number above (you will need it if you have not created an app account yet)."}
          </p>
          <div className="pro-howto">
            <h4>{labels.howtoTitle}</h4>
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
            <a href={apkDownloadUrl()} className="shop-filter-pill">
              {labels.downloadApk}
            </a>
          </div>
        </section>
      ) : !order ? (
        <form className="pro-card" onSubmit={handleStartOrder}>
          <div className="pro-plans">
            <button
              type="button"
              className={`pro-plan-tile ${plan === "early_monthly" ? "is-selected" : ""}`}
              onClick={() => setPlan("early_monthly")}
            >
              {hasEarlySlots ? (
                <span className="pro-plan-badge">{labels.starterBadge}</span>
              ) : null}
              <span className="pro-plan-name">{labels.starterTitle}</span>
              <span className="pro-plan-prices">
                <strong>{formatUsdMinor(starterMinor)}</strong>
                <em>{labels.starterPeriod}</em>
              </span>
            </button>

            <button
              type="button"
              className={`pro-plan-tile ${plan === "monthly" ? "is-selected" : ""}`}
              onClick={() => setPlan("monthly")}
            >
              <span className="pro-plan-badge">{labels.monthlyBadge}</span>
              <span className="pro-plan-name">{labels.monthlyTitle}</span>
              <span className="pro-plan-prices">
                <strong>{formatUsdMinor(proMonthlyMinor)}</strong>
                <em>{labels.monthlyPeriod}</em>
              </span>
            </button>

            <button
              type="button"
              className={`pro-plan-tile ${plan === "annual" ? "is-selected" : ""}`}
              onClick={() => setPlan("annual")}
            >
              <span className="pro-plan-badge">{labels.annualBadge}</span>
              <span className="pro-plan-name">{labels.annualTitle}</span>
              <span className="pro-plan-prices">
                <strong>{formatUsdMinor(proAnnualMinor)}</strong>
                <em>{labels.annualPeriod}</em>
              </span>
            </button>
          </div>

          <p className="pro-evolving-note">{labels.evolvingNote}</p>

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
              <span className="pro-field-label">
                {labels.paymentMethodLabel}
              </span>
              <div className="shop-filters">
                {fiatProviders.map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    className={`shop-filter-pill ${rail === provider ? "is-active" : ""}`}
                    onClick={() => setRail(provider)}
                  >
                    {railLabel(provider, isRu)}
                  </button>
                ))}
                <button
                  type="button"
                  className={`shop-filter-pill ${rail === "solana" ? "is-active" : ""}`}
                  onClick={() => setRail("solana")}
                >
                  {railLabel("solana", isRu)}
                </button>
              </div>
            </div>
          ) : null}

          {rail === "solana" ? (
            <div className="pro-asset-row">
              <span className="pro-field-label">{labels.assetLabel}</span>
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

          <button type="submit" disabled={busy} className="pro-submit-btn">
            {busy ? labels.processing : labels.startCheckout}
          </button>

          <div className="pro-howto">
            <h4>{labels.howtoTitle}</h4>
            <p>{labels.howtoSteps}</p>
          </div>
        </form>
      ) : (
        <form className="pro-card" onSubmit={handleVerifyTx}>
          <h3 className="pro-card-title">
            {labels.stepSendTitle}
            {countdownText ? (
              <span className="pro-timer"> · {countdownText}</span>
            ) : null}
          </h3>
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
                  {isRu
                    ? "Открыть в Phantom / Solflare"
                    : "Open in Phantom / Solflare"}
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
                  {copiedField === "amount"
                    ? labels.copiedWallet
                    : isRu
                      ? "Копировать сумму"
                      : "Copy amount"}
                </button>
                <button
                  type="button"
                  className="shop-filter-pill"
                  onClick={() => copyValue("memo", order.referenceMemo)}
                >
                  {copiedField === "memo"
                    ? labels.copiedWallet
                    : isRu
                      ? "Копировать Memo"
                      : "Copy memo"}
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
        <a href={apkDownloadUrl()}>{labels.downloadApk}</a>
        {" · "}
        <a href="#support">{labels.supportLinkLabel}</a>
        {" · "}
        <a href="/terms/">{labels.termsLabel}</a>
        {" · "}
        <a href="/privacy/">{labels.privacyLabel}</a>
      </div>
    </div>
  );
}
