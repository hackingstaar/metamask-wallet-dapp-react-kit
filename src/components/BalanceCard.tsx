/**
 * BalanceCard – shows native token balance and supports ERC-20 balance lookup.
 */
import React, { useState } from 'react';
import { useBalance, useTokenBalance } from '@/wallet/hooks/useBalance';
import { useWallet } from '@/wallet/hooks/useWallet';

export function BalanceCard() {
  const { isConnected, account } = useWallet();
  const { data: native, loading: nativeLoading, error: nativeError, refresh } = useBalance();

  const [tokenAddr, setTokenAddr] = useState('');
  const [queryToken, setQueryToken] = useState('');
  const { data: token, loading: tokenLoading, error: tokenError } = useTokenBalance(queryToken);

  if (!isConnected) {
    return (
      <div className="card">
        <div className="card__header">
          <div className="card__icon" style={{ background: 'var(--clr-green-dim)', color: 'var(--clr-green)' }}>💰</div>
          <span className="card__title">Balance</span>
        </div>
        <div className="card__body">
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>Connect wallet to view balance.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-green-dim)', color: 'var(--clr-green)' }}>💰</div>
        <span className="card__title">Balance</span>
        <button className="btn btn--sm btn--ghost" onClick={refresh} title="Refresh">↻</button>
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Native balance */}
        <div>
          <div className="form-label" style={{ marginBottom: 6 }}>Native Balance</div>
          {nativeLoading && <div className="alert alert--info"><span className="alert__icon">⏳</span> Fetching…</div>}
          {nativeError && <div className="alert alert--error"><span className="alert__icon">❌</span> {nativeError.message}</div>}
          {native && (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 700, color: 'var(--clr-green)' }}>
                {native.formatted}
              </span>
              <span style={{ fontSize: 14, color: 'var(--txt-secondary)' }}>{native.symbol}</span>
            </div>
          )}
        </div>

        {/* ERC-20 balance */}
        <div className="form-group">
          <label className="form-label">ERC-20 Token Address</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-input"
              placeholder="0x..."
              value={tokenAddr}
              onChange={e => setTokenAddr(e.target.value)}
              id="erc20-address-input"
            />
            <button
              className="btn btn--secondary"
              onClick={() => setQueryToken(tokenAddr)}
              disabled={!tokenAddr || tokenLoading}
            >
              {tokenLoading ? <span className="btn__spinner" /> : 'Fetch'}
            </button>
          </div>
        </div>

        {tokenError && (
          <div className="alert alert--error">
            <span className="alert__icon">❌</span> {tokenError.message}
          </div>
        )}
        {token && queryToken && (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--clr-blue)' }}>
              {token.formatted}
            </span>
            <span style={{ fontSize: 13, color: 'var(--txt-secondary)' }}>{token.symbol}</span>
            <span style={{ fontSize: 11, color: 'var(--txt-muted)', marginLeft: 'auto' }}>
              {token.decimals} decimals
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
