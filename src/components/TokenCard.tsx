/**
 * TokenCard – ERC-20 token interaction (transfer, approve, allowance).
 */
import React, { useState } from 'react';
import { useToken } from '@/wallet/hooks/useToken';
import { useWallet } from '@/wallet/hooks/useWallet';

const PLACEHOLDER_TOKEN = '0x6B175474E89094C44Da98b954EedeAC495271d0F'; // DAI on Mainnet

export function TokenCard() {
  const { isConnected, account } = useWallet();
  const [tokenAddr, setTokenAddr] = useState(PLACEHOLDER_TOKEN);
  const [activeToken, setActiveToken] = useState('');

  const { tokenInfo, loadTokenInfo, transfer, approve, allowance, loading, error, success } = useToken(activeToken);

  const [toAddr, setToAddr]           = useState('');
  const [amount, setAmount]           = useState('');
  const [spenderAddr, setSpenderAddr] = useState('');
  const [allowanceResult, setAllowanceResult] = useState<bigint | null>(null);
  const [txResult, setTxResult]       = useState<string | null>(null);

  const handleLoad = async () => {
    setActiveToken(tokenAddr);
    setTxResult(null);
    await loadTokenInfo();
  };

  if (!isConnected) {
    return (
      <div className="card">
        <div className="card__header">
          <div className="card__icon" style={{ background: 'var(--clr-blue-dim)', color: 'var(--clr-blue)' }}>🪙</div>
          <span className="card__title">ERC-20 Token</span>
        </div>
        <div className="card__body">
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>Connect wallet to interact with tokens.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-blue-dim)', color: 'var(--clr-blue)' }}>🪙</div>
        <span className="card__title">ERC-20 Token</span>
        {tokenInfo && (
          <span className="badge badge--info">{tokenInfo.symbol}</span>
        )}
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Token Contract Address</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-input"
              placeholder="0x..."
              value={tokenAddr}
              onChange={e => setTokenAddr(e.target.value)}
              id="token-contract-input"
            />
            <button className="btn btn--secondary" onClick={handleLoad} disabled={loading || !tokenAddr}>
              {loading ? <span className="btn__spinner" /> : 'Load'}
            </button>
          </div>
        </div>

        {tokenInfo && (
          <div style={{ background: 'var(--clr-surface-2)', borderRadius: 'var(--r-md)', padding: 12 }}>
            <div className="info-row">
              <span className="info-row__label">Name</span>
              <span className="info-row__value">{tokenInfo.name}</span>
            </div>
            <div className="info-row">
              <span className="info-row__label">Symbol</span>
              <span className="info-row__value">{tokenInfo.symbol}</span>
            </div>
            <div className="info-row">
              <span className="info-row__label">Decimals</span>
              <span className="info-row__value">{tokenInfo.decimals}</span>
            </div>
          </div>
        )}

        {tokenInfo && (
          <>
            {/* Transfer */}
            <div className="form-group">
              <label className="form-label">Transfer To</label>
              <input className="form-input" placeholder="0x..." value={toAddr} onChange={e => setToAddr(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input className="form-input" type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
            <button
              className="btn btn--primary btn--full"
              onClick={async () => { const h = await transfer(toAddr, amount); setTxResult(h); }}
              disabled={loading || !toAddr || !amount}
              id="token-transfer-btn"
            >
              {loading ? <><span className="btn__spinner" /> Processing…</> : `Transfer ${tokenInfo.symbol}`}
            </button>

            {/* Approve */}
            <div className="form-group">
              <label className="form-label">Approve Spender</label>
              <input className="form-input" placeholder="0x..." value={spenderAddr} onChange={e => setSpenderAddr(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn--secondary btn--full"
                onClick={async () => { const h = await approve(spenderAddr, amount); setTxResult(h); }}
                disabled={loading || !spenderAddr || !amount}
              >
                Approve
              </button>
              <button
                className="btn btn--ghost"
                onClick={async () => { const a = await allowance(account ?? '', spenderAddr); setAllowanceResult(a); }}
                disabled={loading || !spenderAddr}
                style={{ flexShrink: 0 }}
              >
                Allowance
              </button>
            </div>
          </>
        )}

        {error && <div className="alert alert--error"><span className="alert__icon">❌</span> {error.message}</div>}
        {success && txResult && (
          <div className="alert alert--success">
            <span className="alert__icon">✅</span>
            <div>
              <div>Transaction sent!</div>
              <div className="code-block" style={{ marginTop: 4 }}>{txResult}</div>
            </div>
          </div>
        )}
        {allowanceResult !== null && (
          <div className="alert alert--info">
            <span className="alert__icon">🔍</span>
            Allowance: {allowanceResult.toString()} (raw units)
          </div>
        )}
      </div>
    </div>
  );
}
