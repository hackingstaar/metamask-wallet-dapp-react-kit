/**
 * useWalletInfo – metadata about the connected wallet.
 *
 * @example
 * const { isMetaMask, isConnected, isUnlocked, provider } = useWalletInfo();
 */
import { useState, useEffect, useCallback } from 'react';
import { useWallet } from './useWallet';
import { detectMetaMask } from '../services/metamask';
import { rpcRequest } from '../services/provider';

export interface WalletInfo {
  isMetaMask: boolean;
  isConnected: boolean;
  /** True if the wallet is unlocked (has accessible accounts) */
  isUnlocked: boolean;
  /** The raw MetaMask provider (window.ethereum) */
  provider: unknown;
  /** The MetaMask Multichain client */
  client: unknown;
  /** Selected address from window.ethereum (legacy) */
  selectedAddress: string | null;
  /** Chain ID from window.ethereum in hex (legacy) */
  legacyChainId: string | null;
}

export interface UseWalletInfoReturn extends WalletInfo {
  /** Re-check wallet status */
  refresh: () => void;
}

/**
 * Returns detailed information about the wallet environment.
 */
export function useWalletInfo(): UseWalletInfoReturn {
  const { client, isConnected, account, activeScope } = useWallet();

  const eth = (window as Window & {
    ethereum?: {
      isMetaMask?: boolean;
      selectedAddress?: string;
      chainId?: string;
    };
  }).ethereum;

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    if (!client || !activeScope || !isConnected) {
      setIsUnlocked(false);
      return;
    }
    // Attempt a lightweight RPC to check unlock state
    rpcRequest<string[]>(client, activeScope, 'eth_accounts')
      .then(accounts => setIsUnlocked(accounts.length > 0))
      .catch(() => setIsUnlocked(false));
  }, [client, activeScope, isConnected, tick]);

  const info: WalletInfo = {
    isMetaMask: detectMetaMask(),
    isConnected,
    isUnlocked: isConnected && isUnlocked,
    provider: eth,
    client,
    selectedAddress: eth?.selectedAddress ?? account ?? null,
    legacyChainId: eth?.chainId ?? null,
  };

  return { ...info, refresh };
}
