/**
 * PermissionsCard – display and request wallet permissions.
 */
import React from 'react';
import { usePermissions } from '@/wallet/hooks/usePermissions';
import { useWallet } from '@/wallet/hooks/useWallet';

export function PermissionsCard() {
  const { isConnected } = useWallet();
  const { permissions, requestPermissions, fetchPermissions, revokePermissions, loading, error, success } = usePermissions();

  if (!isConnected) {
    return (
      <div className="card">
        <div className="card__header">
          <div className="card__icon" style={{ background: 'var(--clr-yellow-dim)', color: 'var(--clr-yellow)' }}>🔑</div>
          <span className="card__title">Permissions</span>
        </div>
        <div className="card__body">
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>Connect wallet to view permissions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-yellow-dim)', color: 'var(--clr-yellow)' }}>🔑</div>
        <span className="card__title">Permissions</span>
        <button className="btn btn--sm btn--ghost" onClick={fetchPermissions} disabled={loading}>↻</button>
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {loading && <div className="alert alert--info"><span className="alert__icon">⏳</span> Loading…</div>}
        {error && <div className="alert alert--error"><span className="alert__icon">❌</span> {error.message}</div>}

        {permissions.length === 0 ? (
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>No permissions granted yet.</p>
        ) : (
          <div>
            <div className="form-label" style={{ marginBottom: 8 }}>Granted Permissions</div>
            {permissions.map((p, i) => (
              <div key={i} className="info-row">
                <span className="info-row__label" style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                  {p.parentCapability}
                </span>
                <span className="info-row__value" style={{ fontSize: 11, color: 'var(--txt-muted)' }}>
                  {p.date ? new Date(p.date).toLocaleDateString() : 'active'}
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            className="btn btn--secondary btn--full"
            onClick={() => requestPermissions({ eth_accounts: {} })}
            disabled={loading}
            id="request-permissions-btn"
          >
            Request eth_accounts Permission
          </button>
          <button
            className="btn btn--ghost btn--full btn--sm"
            onClick={() => revokePermissions({ eth_accounts: {} })}
            disabled={loading || permissions.length === 0}
          >
            Revoke Permissions
          </button>
        </div>
      </div>
    </div>
  );
}
