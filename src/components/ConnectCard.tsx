/**
 * ConnectCard – displays the connect/disconnect controls and connection status.
 */
import React from 'react';
import { useWallet } from '@/wallet/hooks/useWallet';
import { useWalletInfo } from '@/wallet/hooks/useWalletInfo';
import { truncateAddress } from '@/wallet/utils/format';
import { DEFAULT_SCOPES, SUPPORTED_CHAINS } from '@/wallet/constants/chains';

export function ConnectCard() {
  const { isConnected, isConnecting, account, connect, disconnect, error, clearError } = useWallet();
  const { isMetaMask, isUnlocked } = useWalletInfo();

  return (
    <div className="card card--glow animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-fox-dim)', color: 'var(--clr-fox)' }}>🦊</div>
        <span className="card__title">Connect Wallet</span>
        <span className={`badge badge--${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="badge__dot" />
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {error && (
          <div className="alert alert--error">
            <span className="alert__icon">❌</span>
            <div>
              <strong>{error.code}:</strong> {error.message}
              <button onClick={clearError} className="btn btn--sm btn--ghost" style={{ marginLeft: 8 }}>✕</button>
            </div>
          </div>
        )}

        {isConnected ? (
          <>
            <div className="info-row">
              <span className="info-row__label">Account</span>
              <span className="info-row__value" title={account ?? ''}>
                {account ? truncateAddress(account) : '–'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-row__label">Status</span>
              <span className="info-row__value" style={{ color: 'var(--clr-green)' }}>
                {isUnlocked ? '🔓 Unlocked' : '🔒 Locked'}
              </span>
            </div>
            <button className="btn btn--danger btn--full" onClick={disconnect}>Disconnect</button>
          </>
        ) : (
          <>
            <p style={{ fontSize: 13, color: 'var(--txt-secondary)', lineHeight: 1.6 }}>
              Connect to MetaMask using the Multichain API. This requests access to all
              supported EVM networks in a single session.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {DEFAULT_SCOPES.map(scope => (
                <span key={scope} className="chain-pill">
                  <span className="chain-pill__dot" />
                  {SUPPORTED_CHAINS[scope]?.name ?? scope}
                </span>
              ))}
            </div>
            {!isMetaMask && (
              <div className="alert alert--info" style={{ fontSize: 12, marginTop: 4 }}>
                <span className="alert__icon">ℹ️</span>
                Extension not detected. Connecting will open a QR code modal or deep-link to the MetaMask app on mobile.
              </div>
            )}
            <button
              className="btn btn--primary btn--full btn--lg"
              onClick={() => connect()}
              disabled={isConnecting}
              id="connect-wallet-btn"
            >
              {isConnecting ? <><span className="btn__spinner" /> Connecting…</> : '🦊  Connect MetaMask'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
