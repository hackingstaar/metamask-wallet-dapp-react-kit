/**
 * SignCard – personal_sign and EIP-712 typed signature demos.
 */
import React, { useState } from 'react';
import { useSignMessage } from '@/wallet/hooks/useSignMessage';
import { useTypedSignature } from '@/wallet/hooks/useTypedSignature';
import { useWallet } from '@/wallet/hooks/useWallet';

const DEMO_TYPED_DATA = {
  domain: { name: 'MetaMask Boilerplate', version: '1' },
  types: {
    Mail: [
      { name: 'from', type: 'string' },
      { name: 'to', type: 'string' },
      { name: 'content', type: 'string' },
    ],
  },
  primaryType: 'Mail',
  message: {
    from: 'alice@example.com',
    to: 'bob@example.com',
    content: 'Hello from the MetaMask Multichain Boilerplate!',
  },
};

export function SignCard() {
  const { isConnected } = useWallet();
  const [tab, setTab] = useState<'personal' | 'typed'>('personal');
  const [message, setMessage] = useState('Hello, MetaMask Multichain!');

  const { signMessage, signature: sig1, loading: l1, error: e1, success: s1, reset: r1 } = useSignMessage();
  const { signTypedData, signature: sig2, loading: l2, error: e2, success: s2, reset: r2 } = useTypedSignature();

  if (!isConnected) {
    return (
      <div className="card">
        <div className="card__header">
          <div className="card__icon" style={{ background: 'var(--clr-purple-dim)', color: 'var(--clr-purple)' }}>✍️</div>
          <span className="card__title">Sign Message</span>
        </div>
        <div className="card__body">
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>Connect wallet to sign messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-purple-dim)', color: 'var(--clr-purple)' }}>✍️</div>
        <span className="card__title">Sign Message</span>
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="tab-nav">
          <button className={`tab-btn ${tab === 'personal' ? 'active' : ''}`} onClick={() => { setTab('personal'); r1(); }}>
            personal_sign
          </button>
          <button className={`tab-btn ${tab === 'typed' ? 'active' : ''}`} onClick={() => { setTab('typed'); r2(); }}>
            EIP-712 Typed
          </button>
        </div>

        {tab === 'personal' && (
          <>
            <div className="form-group">
              <label className="form-label" htmlFor="sign-message">Message</label>
              <input
                id="sign-message"
                className="form-input"
                value={message}
                onChange={e => setMessage(e.target.value)}
                disabled={l1}
              />
            </div>
            {e1 && <div className="alert alert--error"><span className="alert__icon">❌</span> {e1.message}</div>}
            {s1 && sig1 && (
              <div>
                <div className="form-label" style={{ marginBottom: 6 }}>Signature</div>
                <div className="code-block">{sig1}</div>
              </div>
            )}
            <button className="btn btn--primary btn--full" onClick={() => signMessage(message)} disabled={l1 || !message}>
              {l1 ? <><span className="btn__spinner" /> Signing…</> : 'Sign Message'}
            </button>
          </>
        )}

        {tab === 'typed' && (
          <>
            <div>
              <div className="form-label" style={{ marginBottom: 6 }}>Typed Data (EIP-712)</div>
              <div className="code-block">{JSON.stringify(DEMO_TYPED_DATA.message, null, 2)}</div>
            </div>
            {e2 && <div className="alert alert--error"><span className="alert__icon">❌</span> {e2.message}</div>}
            {s2 && sig2 && (
              <div>
                <div className="form-label" style={{ marginBottom: 6 }}>Signature</div>
                <div className="code-block">{sig2}</div>
              </div>
            )}
            <button
              className="btn btn--primary btn--full"
              onClick={() => signTypedData(
                DEMO_TYPED_DATA.domain,
                DEMO_TYPED_DATA.types,
                DEMO_TYPED_DATA.primaryType,
                DEMO_TYPED_DATA.message
              )}
              disabled={l2}
              id="sign-typed-btn"
            >
              {l2 ? <><span className="btn__spinner" /> Signing…</> : 'Sign Typed Data'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
