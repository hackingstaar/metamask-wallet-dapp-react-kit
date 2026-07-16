/**
 * NetworkCard – shows current network and allows switching chains.
 */
import React from 'react';
import { useChain } from '@/wallet/hooks/useChain';
import { useSwitchChain } from '@/wallet/hooks/useSwitchChain';
import { useWallet } from '@/wallet/hooks/useWallet';

export function NetworkCard() {
  const { chain, activeScope, supportedChains } = useChain();
  const { switchChain, loading, error, success } = useSwitchChain();
  const { isConnected } = useWallet();

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-blue-dim)', color: 'var(--clr-blue)' }}>🌐</div>
        <span className="card__title">Network</span>
        {chain && (
          <span className="badge badge--info">{chain.nativeCurrency.symbol}</span>
        )}
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="info-row">
          <span className="info-row__label">Network</span>
          <span className="info-row__value">{chain?.name ?? '–'}</span>
        </div>
        <div className="info-row">
          <span className="info-row__label">Chain ID</span>
          <span className="info-row__value">{chain?.chainId ?? '–'}</span>
        </div>
        <div className="info-row">
          <span className="info-row__label">CAIP-2 Scope</span>
          <span className="info-row__value">{activeScope ?? '–'}</span>
        </div>
        <div className="info-row">
          <span className="info-row__label">Explorer</span>
          <span className="info-row__value">
            {chain?.blockExplorerUrl ? (
              <a href={chain.blockExplorerUrl} target="_blank" rel="noopener noreferrer"
                 style={{ color: 'var(--clr-blue)', textDecoration: 'none' }}>
                {new URL(chain.blockExplorerUrl).hostname}
              </a>
            ) : '–'}
          </span>
        </div>

        {isConnected && (
          <>
            <div className="form-label" style={{ marginTop: 4 }}>Switch Network</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {supportedChains.map(c => (
                <button
                  key={c.caipId}
                  className={`chain-pill ${c.caipId === activeScope ? 'active' : ''}`}
                  onClick={() => switchChain(c.caipId)}
                  disabled={loading || c.caipId === activeScope}
                  id={`switch-chain-${c.chainId}`}
                >
                  <span className="chain-pill__dot" />
                  {c.name.replace(' Mainnet', '').replace(' Testnet', '')}
                </button>
              ))}
            </div>
            {loading && <div className="alert alert--info"><span className="alert__icon">⏳</span> Switching…</div>}
            {error && <div className="alert alert--error"><span className="alert__icon">❌</span> {error.message}</div>}
            {success && <div className="alert alert--success"><span className="alert__icon">✅</span> Switched successfully</div>}
          </>
        )}
      </div>
    </div>
  );
}
