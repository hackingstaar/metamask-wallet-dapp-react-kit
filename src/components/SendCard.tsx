/**
 * SendCard – send native ETH or ERC-20 tokens with gas estimation.
 */
import React, { useState } from 'react';
import { useSendTransaction } from '@/wallet/hooks/useSendTransaction';
import { useWallet } from '@/wallet/hooks/useWallet';
import { truncateHash } from '@/wallet/utils/format';
import { isValidAddress, isPositiveAmount } from '@/wallet/utils/validation';

export function SendCard() {
  const { isConnected, chain } = useWallet();
  const { sendTransaction, txHash, status, loading, error, success, explorerUrl, reset } = useSendTransaction();

  const [to, setTo]       = useState('');
  const [amount, setAmount] = useState('');

  const canSend = isValidAddress(to) && isPositiveAmount(amount) && !loading;

  const handleSend = async () => {
    await sendTransaction({ to, value: amount });
  };

  const statusColor: Record<typeof status, string> = {
    idle:      'var(--txt-muted)',
    pending:   'var(--clr-yellow)',
    confirmed: 'var(--clr-green)',
    failed:    'var(--clr-red)',
  };

  const statusEmoji: Record<typeof status, string> = {
    idle: '', pending: '⏳', confirmed: '✅', failed: '❌',
  };

  if (!isConnected) {
    return (
      <div className="card">
        <div className="card__header">
          <div className="card__icon" style={{ background: 'var(--clr-fox-dim)', color: 'var(--clr-fox)' }}>📤</div>
          <span className="card__title">Send {chain?.nativeCurrency?.symbol ?? 'ETH'}</span>
        </div>
        <div className="card__body">
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>Connect wallet to send transactions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-fox-dim)', color: 'var(--clr-fox)' }}>📤</div>
        <span className="card__title">Send {chain?.nativeCurrency?.symbol ?? 'ETH'}</span>
        {status !== 'idle' && (
          <span style={{ fontSize: 13, color: statusColor[status] }}>
            {statusEmoji[status]} {status}
          </span>
        )}
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="form-group">
          <label className="form-label" htmlFor="send-to">Recipient Address</label>
          <input
            id="send-to"
            className="form-input"
            placeholder="0x..."
            value={to}
            onChange={e => setTo(e.target.value)}
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="send-amount">
            Amount ({chain?.nativeCurrency?.symbol ?? 'ETH'})
          </label>
          <input
            id="send-amount"
            className="form-input"
            type="number"
            placeholder="0.001"
            min="0"
            step="any"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            disabled={loading}
          />
        </div>

        {error && (
          <div className="alert alert--error">
            <span className="alert__icon">❌</span> {error.message}
          </div>
        )}
        {success && txHash && (
          <div className="alert alert--success">
            <span className="alert__icon">✅</span>
            <div>
              <div>Transaction confirmed!</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, marginTop: 4 }}>
                {truncateHash(txHash, 10)}
              </div>
              {explorerUrl && (
                <a href={explorerUrl} target="_blank" rel="noopener noreferrer"
                   style={{ fontSize: 12, color: 'inherit', opacity: 0.8 }}>
                  View on Explorer ↗
                </a>
              )}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn--primary btn--full"
            onClick={handleSend}
            disabled={!canSend}
            id="send-tx-btn"
          >
            {loading ? <><span className="btn__spinner" /> Sending…</> : 'Send Transaction'}
          </button>
          {status !== 'idle' && (
            <button className="btn btn--ghost" onClick={reset} style={{ flexShrink: 0 }}>
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
