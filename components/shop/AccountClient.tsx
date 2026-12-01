"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  appBaseUrl,
  fetchLibrary,
  fetchMe,
  loadStoredSession,
  logoutSession,
  resolveBackendUrl,
  saveStoredSession,
  startEmailAuth,
  verifyEmailAuth,
  type AuthSession,
  type StoreProduct,
} from "./shop-api";

export type AccountLabels = {
  signedInAs: string;
  signOut: string;
  emailTitle: string;
  emailHint: string;
  emailPlaceholder: string;
  sendCode: string;
  codePlaceholder: string;
  verifyCode: string;
  devCodeHint: string;
  backToEmail: string;
  libraryTitle: string;
  libraryEmpty: string;
  goToShop: string;
  openInApp: string;
  ownedBadge: string;
  loading: string;
  processing: string;
};

export default function AccountClient({ labels }: { labels: AccountLabels }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [library, setLibrary] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [emailInput, setEmailInput] = useState("");
  const [codeStep, setCodeStep] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hydrate = useCallback(async (stored: AuthSession | null) => {
    if (!stored) {
      setSession(null);
      setLibrary([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [me, items] = await Promise.all([
        fetchMe(stored.token),
        fetchLibrary(stored.token),
      ]);
      const fresh: AuthSession = { ...stored, verified: me.verified, email: me.email };
      saveStoredSession(fresh);
      setSession(fresh);
      setLibrary(items);
    } catch {
      saveStoredSession(null);
      setSession(null);
      setLibrary([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const stored = loadStoredSession();
      if (!active) return;
      await hydrate(stored);
    })();
    return () => {
      active = false;
    };
  }, [hydrate]);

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
      setError(err instanceof Error ? err.message : "Could not send verification code.");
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
      const next = await verifyEmailAuth(codeInput.trim());
      saveStoredSession(next);
      setCodeStep(false);
      setCodeInput("");
      setDevCode(null);
      await hydrate(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (session) await logoutSession(session.token);
    saveStoredSession(null);
    setSession(null);
    setLibrary([]);
  };

  if (loading) {
    return <div className="shop-status">{labels.loading}</div>;
  }

  if (!session?.verified) {
    return (
      <section className="account-auth-box">
        <h2 className="account-section-title">{labels.emailTitle}</h2>
        <p className="shop-modal-desc">{labels.emailHint}</p>
        {error && <div className="shop-alert">{error}</div>}
        {!codeStep ? (
          <form onSubmit={handleSendCode} className="shop-form">
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder={labels.emailPlaceholder}
              className="shop-input"
              autoComplete="email"
            />
            <button type="submit" className="shop-btn shop-btn--primary" disabled={busy}>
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
              <button type="submit" className="shop-btn shop-btn--primary" disabled={busy}>
                {busy ? labels.processing : labels.verifyCode}
              </button>
            </div>
          </form>
        )}
      </section>
    );
  }

  return (
    <div className="account-dashboard">
      <div className="account-profile-bar">
        <div>
          <p className="shop-card-meta">{labels.signedInAs}</p>
          <p className="account-email">{session.email}</p>
        </div>
        <div className="shop-card-actions">
          <a href={appBaseUrl()} className="shop-btn shop-btn--primary">
            {labels.openInApp}
          </a>
          <button type="button" className="shop-btn shop-btn--ghost" onClick={handleSignOut}>
            {labels.signOut}
          </button>
        </div>
      </div>

      <section className="account-library">
        <h2 className="account-section-title">{labels.libraryTitle}</h2>
        {library.length === 0 ? (
          <div className="shop-status">
            <p>{labels.libraryEmpty}</p>
            <Link href="/shop/" className="shop-btn shop-btn--primary">
              {labels.goToShop}
            </Link>
          </div>
        ) : (
          <div className="shop-grid">
            {library.map((item) => {
              const art =
                resolveBackendUrl(item.promoImageUrl) ?? resolveBackendUrl(item.coverUrl);
              return (
                <article key={item.id} className="shop-card">
                  <div className="shop-card-media">
                    {art && (
                      <img src={art} alt={item.title} className="shop-card-img" loading="lazy" />
                    )}
                    <div className="shop-card-badges">
                      <span className="shop-tag">{item.system.toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="shop-card-body">
                    <h3 className="shop-card-title">{item.title}</h3>
                    <p className="shop-card-desc">{item.tagline || item.description}</p>
                    <div className="shop-card-footer">
                      <span className="shop-owned-badge">✓ {labels.ownedBadge}</span>
                      <a href={appBaseUrl()} className="shop-btn shop-btn--ghost">
                        {labels.openInApp}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
