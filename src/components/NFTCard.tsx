/**
 * NFTCard – read NFT owner, metadata, and transfer.
 */
import React, { useState } from 'react';
import { useNFT } from '@/wallet/hooks/useNFT';
import { useWallet } from '@/wallet/hooks/useWallet';
import type { NFTMetadata } from '@/wallet/types/wallet';

export function NFTCard() {
  const { isConnected, account } = useWallet();
  const [contractAddr, setContractAddr] = useState('');
  const [tokenId, setTokenId]           = useState('');
  const [toAddr, setToAddr]             = useState('');
  const [owner, setOwner]               = useState<string | null>(null);
  const [meta, setMeta]                 = useState<NFTMetadata | null>(null);
  const [txResult, setTxResult]         = useState<string | null>(null);

  const { getOwner, getMetadata, transfer, approve, loading, error } = useNFT(contractAddr);

  if (!isConnected) {
    return (
      <div className="card">
        <div className="card__header">
          <div className="card__icon" style={{ background: 'var(--clr-purple-dim)', color: 'var(--clr-purple)' }}>🖼️</div>
          <span className="card__title">NFT</span>
        </div>
        <div className="card__body">
          <p style={{ color: 'var(--txt-muted)', fontSize: 13 }}>Connect wallet to view NFTs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-purple-dim)', color: 'var(--clr-purple)' }}>🖼️</div>
        <span className="card__title">NFT (ERC-721)</span>
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="form-group">
          <label className="form-label">Contract Address</label>
          <input className="form-input" placeholder="0x..." value={contractAddr} onChange={e => setContractAddr(e.target.value)} id="nft-contract-input" />
        </div>
        <div className="form-group">
          <label className="form-label">Token ID</label>
          <input className="form-input" placeholder="1" value={tokenId} onChange={e => setTokenId(e.target.value)} id="nft-token-id-input" />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn--secondary" onClick={async () => { const o = await getOwner(tokenId); setOwner(o); }} disabled={loading || !contractAddr || !tokenId}>
            Get Owner
          </button>
          <button className="btn btn--secondary" onClick={async () => { const m = await getMetadata(tokenId); setMeta(m); }} disabled={loading || !contractAddr || !tokenId}>
            Get Metadata
          </button>
        </div>

        {owner && (
          <div className="info-row">
            <span className="info-row__label">Owner</span>
            <span className="info-row__value" style={{ fontSize: 11 }}>{owner}</span>
          </div>
        )}

        {meta && (
          <div style={{ background: 'var(--clr-surface-2)', borderRadius: 'var(--r-md)', padding: 12 }}>
            {meta.image && (
              <img src={meta.image.replace('ipfs://', 'https://ipfs.io/ipfs/')} alt={meta.name}
                   style={{ width: '100%', maxHeight: 150, objectFit: 'cover', borderRadius: 'var(--r-sm)', marginBottom: 8 }}
                   onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            )}
            {meta.name && <div style={{ fontWeight: 600, fontSize: 14 }}>{meta.name}</div>}
            {meta.description && <div style={{ fontSize: 12, color: 'var(--txt-secondary)', marginTop: 4 }}>{meta.description}</div>}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Transfer To</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" placeholder="0x..." value={toAddr} onChange={e => setToAddr(e.target.value)} />
            <button
              className="btn btn--primary"
              onClick={async () => { const h = await transfer(toAddr, tokenId); setTxResult(h); }}
              disabled={loading || !toAddr || !tokenId || !contractAddr}
              style={{ flexShrink: 0 }}
              id="nft-transfer-btn"
            >
              {loading ? <span className="btn__spinner" /> : 'Transfer'}
            </button>
          </div>
        </div>

        {error && <div className="alert alert--error"><span className="alert__icon">❌</span> {error.message}</div>}
        {txResult && (
          <div className="alert alert--success">
            <span className="alert__icon">✅</span>
            <div className="code-block" style={{ marginTop: 4 }}>{txResult}</div>
          </div>
        )}
      </div>
    </div>
  );
}
