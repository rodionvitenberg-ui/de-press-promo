"use client";

import EmailSignIn from "./EmailSignIn";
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
  retry: string;
  offline: string;
  processing: string;
};

export default function AccountClient({ labels }: { labels: AccountLabels }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [library, setLibrary] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async (stored: AuthSession | null) => {
    setUnavailable(false);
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
      const fresh: AuthSession = {
        ...stored,
        verified: me.verified,
        email: me.email,
      };
      saveStoredSession(fresh);
      setSession(fresh);
      setLibrary(items);
    } catch (err) {
      if (err instanceof Error && "status" in err && err.status === 401) {
        saveStoredSession(null);
        setSession(null);
        setLibrary([]);
      } else {
        setUnavailable(true);
      }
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

  const handleSignOut = async () => {
    if (session) await logoutSession(session.token);
    saveStoredSession(null);
    setSession(null);
    setLibrary([]);
  };

  if (loading) {
    return <div className="shop-status">{labels.loading}</div>;
  }

  if (unavailable)
    return (
      <section role="status">
        <p>{labels.offline}</p>
        <button onClick={() => hydrate(loadStoredSession())}>
          {labels.retry}
        </button>
      </section>
    );

  if (!session?.verified) {
    return <EmailSignIn labels={labels} onVerified={hydrate} />;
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
          <button
            type="button"
            className="shop-btn shop-btn--ghost"
            onClick={handleSignOut}
          >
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
                resolveBackendUrl(item.promoImageUrl) ??
                resolveBackendUrl(item.coverUrl);
              return (
                <article key={item.id} className="shop-card">
                  <div className="shop-card-media">
                    {art && (
                      <img
                        src={art}
                        alt={item.title}
                        className="shop-card-img"
                        loading="lazy"
                      />
                    )}
                    <div className="shop-card-badges">
                      <span className="shop-tag">
                        {item.system.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="shop-card-body">
                    <h3 className="shop-card-title">{item.title}</h3>
                    <p className="shop-card-desc">
                      {item.tagline || item.description}
                    </p>
                    <div className="shop-card-footer">
                      <span className="shop-owned-badge">
                        ✓ {labels.ownedBadge}
                      </span>
                      <a
                        href={appBaseUrl()}
                        className="shop-btn shop-btn--ghost"
                      >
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
