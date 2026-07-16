/**
 * useNFT – read and interact with ERC-721 NFTs.
 *
 * @example
 * const { getOwner, getMetadata, transfer, approve } = useNFT('0xContractAddress');
 */
import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';
import { ethCall, rpcRequest } from '../services/provider';
import { decodeAbiString } from '../utils/format';
import { parseError, notConnectedError } from '../utils/errors';
import type { NFTInfo, NFTMetadata, WalletError } from '../types/wallet';

// ─── ERC-721 selectors ────────────────────────────────────────────────────────
const SEL = {
  ownerOf:             '0x6352211e',
  tokenURI:            '0xc87b56dd',
  safeTransferFrom:    '0x42842e0e',
  approve:             '0x095ea7b3',
  getApproved:         '0x081812fc',
  setApprovalForAll:   '0xa22cb465',
  isApprovedForAll:    '0xe985e9c5',
};

function pad(val: string | bigint, size = 64): string {
  const s = typeof val === 'bigint' ? val.toString(16) : val.replace('0x', '');
  return s.padStart(size, '0');
}

export interface UseNFTReturn {
  /** Get the owner of a tokenId */
  getOwner: (tokenId: string) => Promise<string | null>;
  /** Get the tokenURI and attempt to fetch metadata */
  getMetadata: (tokenId: string) => Promise<NFTMetadata | null>;
  /** Transfer NFT to another address */
  transfer: (to: string, tokenId: string) => Promise<string | null>;
  /** Approve a spender for a specific tokenId */
  approve: (spender: string, tokenId: string) => Promise<string | null>;
  /** Get current approved address for a tokenId */
  getApproved: (tokenId: string) => Promise<string | null>;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
}

/**
 * Hook for ERC-721 NFT read/write operations.
 */
export function useNFT(contractAddress: string): UseNFTReturn {
  const { client, account, activeScope, isConnected } = useWallet();

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<WalletError | null>(null);
  const [success, setSuccess] = useState(false);

  function wrap<T>(fn: () => Promise<T>): Promise<T | null> {
    setLoading(true);
    setError(null);
    setSuccess(false);
    return fn()
      .then(v => { setSuccess(true); return v; })
      .catch(err => { setError(parseError(err)); return null; })
      .finally(() => setLoading(false));
  }

  const getOwner = useCallback(
    async (tokenId: string): Promise<string | null> => {
      if (!client || !activeScope) return null;
      return wrap(async () => {
        const tokenIdBN = BigInt(tokenId);
        const data = `${SEL.ownerOf}${pad(tokenIdBN)}`;
        const result = await ethCall(client, activeScope, contractAddress, data);
        if (!result || typeof result !== 'string' || result === '0x') return null;
        return '0x' + result.slice(-40);
      });
    },
    [client, activeScope, contractAddress]
  );

  const getMetadata = useCallback(
    async (tokenId: string): Promise<NFTMetadata | null> => {
      if (!client || !activeScope) return null;
      return wrap(async () => {
        const tokenIdBN = BigInt(tokenId);
        const data = `${SEL.tokenURI}${pad(tokenIdBN)}`;
        const result = await ethCall(client, activeScope, contractAddress, data);

        const uri = decodeAbiString(result);
        if (!uri) return {};

        // Resolve IPFS URIs
        const httpUri = uri.startsWith('ipfs://')
          ? uri.replace('ipfs://', 'https://ipfs.io/ipfs/')
          : uri;

        try {
          const res = await fetch(httpUri);
          return (await res.json()) as NFTMetadata;
        } catch {
          return { name: tokenId, description: uri };
        }
      });
    },
    [client, activeScope, contractAddress]
  );

  const transfer = useCallback(
    async (to: string, tokenId: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError()); return null;
      }
      return wrap(async () => {
        const tokenIdBN = BigInt(tokenId);
        const data = `${SEL.safeTransferFrom}${pad(account)}${pad(to)}${pad(tokenIdBN)}`;
        return rpcRequest<string>(client, activeScope, 'eth_sendTransaction', [{
          from: account, to: contractAddress, data,
        }]);
      });
    },
    [client, account, activeScope, isConnected, contractAddress]
  );

  const approve = useCallback(
    async (spender: string, tokenId: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError()); return null;
      }
      return wrap(async () => {
        const tokenIdBN = BigInt(tokenId);
        const data = `${SEL.approve}${pad(spender)}${pad(tokenIdBN)}`;
        return rpcRequest<string>(client, activeScope, 'eth_sendTransaction', [{
          from: account, to: contractAddress, data,
        }]);
      });
    },
    [client, account, activeScope, isConnected, contractAddress]
  );

  const getApproved = useCallback(
    async (tokenId: string): Promise<string | null> => {
      if (!client || !activeScope) return null;
      return wrap(async () => {
        const data = `${SEL.getApproved}${pad(BigInt(tokenId))}`;
        const result = await ethCall(client, activeScope, contractAddress, data);
        if (!result || typeof result !== 'string' || result === '0x') return null;
        return '0x' + result.slice(-40);
      });
    },
    [client, activeScope, contractAddress]
  );

  return { getOwner, getMetadata, transfer, approve, getApproved, loading, error, success };
}
