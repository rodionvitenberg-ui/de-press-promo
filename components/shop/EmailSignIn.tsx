"use client";

import { useState } from "react";
import {
  startEmailAuth,
  verifyEmailAuth,
  saveStoredSession,
  type AuthSession,
} from "./shop-api";

export type EmailSignInLabels = {
  emailTitle: string;
  emailHint: string;
  emailPlaceholder: string;
  codePlaceholder: string;
  devCodeHint: string;
  backToEmail: string;
  processing: string;
  sendCode: string;
  verifyCode: string;
};

export default function EmailSignIn({
  labels,
  token,
  onVerified,
}: {
  labels: EmailSignInLabels;
  token?: string | null;
  onVerified: (session: AuthSession) => Promise<void>;
}) {
  const [emailInput, setEmailInput] = useState("");
  const [codeStep, setCodeStep] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await startEmailAuth(emailInput.trim());
      setDevCode(res.devCode ?? null);
      if (res.devCode) setCodeInput(res.devCode);
      setCodeStep(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send verification code.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const next = await verifyEmailAuth(codeInput.trim(), token);
      saveStoredSession(next);
      setCodeStep(false);
      setCodeInput("");
      setDevCode(null);
      await onVerified(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="account-auth-box">
      <h2 className="account-section-title">{labels.emailTitle}</h2>
      <p className="shop-modal-desc">{labels.emailHint}</p>
      {error && (
        <div role="alert" className="shop-alert">
          {error}
        </div>
      )}
      {!codeStep ? (
        <form onSubmit={handleSendCode} className="shop-form">
          <label className="pro-field">
            <span>Email</span>
            <input
              aria-label="Email"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder={labels.emailPlaceholder}
              className="shop-input"
              autoComplete="email"
            />
          </label>
          <button
            type="submit"
            className="shop-btn shop-btn--primary"
            disabled={busy}
          >
            {busy ? labels.processing : labels.sendCode}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="shop-form">
          {devCode && (
            <p className="shop-dev-note">
              {labels.devCodeHint}: <code>{devCode}</code>
            </p>
          )}
          <label className="pro-field">
            <span>{labels.codePlaceholder}</span>
            <input
              type="text"
              required
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={labels.codePlaceholder}
              className="shop-input"
              aria-label={labels.codePlaceholder}
              autoComplete="one-time-code"
            />
          </label>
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
              disabled={busy}
            >
              {busy ? labels.processing : labels.verifyCode}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
