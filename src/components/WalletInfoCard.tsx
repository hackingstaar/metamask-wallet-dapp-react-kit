/**
 * WalletInfoCard – displays MetaMask wallet environment metadata.
 */
import React from 'react';
import { useWalletInfo } from '@/wallet/hooks/useWalletInfo';
import { useAccount } from '@/wallet/hooks/useAccount';
import { truncateAddress } from '@/wallet/utils/format';

export function WalletInfoCard() {
  const info = useWalletInfo();
  const { address, allAccounts } = useAccount();

  const rows = [
    { label: 'MetaMask Detected', value: info.isMetaMask ? '✅ Yes' : '❌ No' },
    { label: 'Connected',         value: info.isConnected ? '✅ Yes' : '❌ No' },
    { label: 'Unlocked',          value: info.isUnlocked  ? '🔓 Yes' : '🔒 No' },
    { label: 'Selected Address',  value: info.selectedAddress ? truncateAddress(info.selectedAddress) : '–' },
    { label: 'Legacy Chain ID',   value: info.legacyChainId ?? '–' },
    { label: 'Accounts Count',    value: String(allAccounts.length) },
  ];

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-purple-dim)', color: 'var(--clr-purple)' }}>ℹ️</div>
        <span className="card__title">Wallet Info</span>
        <button className="btn btn--sm btn--ghost" onClick={info.refresh}>↻</button>
      </div>
      <div className="card__body">
        {rows.map(r => (
          <div key={r.label} className="info-row">
            <span className="info-row__label">{r.label}</span>
            <span className="info-row__value">{r.value}</span>
          </div>
        ))}
        {allAccounts.length > 1 && (
          <div style={{ marginTop: 12 }}>
            <div className="form-label" style={{ marginBottom: 6 }}>All Accounts</div>
            {allAccounts.map(a => (
              <div key={a} className="code-block" style={{ marginBottom: 4, maxHeight: 'none', padding: '6px 10px' }}>
                {a}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
