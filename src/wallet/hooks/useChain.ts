/**
 * useChain – read-only information about the current chain / network.
 *
 * @example
 * const { chain, activeScope, isSupported } = useChain();
 */
import { useMemo } from 'react';
import { useWallet } from './useWallet';
import { isSupportedChain } from '../utils/chain';
import { SUPPORTED_CHAINS, SUPPORTED_SCOPE_IDS } from '../constants/chains';
import type { ChainInfo } from '../types/wallet';

export interface UseChainReturn {
  /** Full chain info object, or null if not on a known chain */
  chain: ChainInfo | null;
  /** CAIP-2 scope string (e.g. "eip155:1") */
  activeScope: string | null;
  /** Decimal chainId number */
  chainId: number | null;
  /** Human-readable network name */
  networkName: string | null;
  /** Whether the current chain is in the supported list */
  isSupported: boolean;
  /** All chains supported by this app */
  supportedChains: ChainInfo[];
}

/**
 * Returns information about the currently active chain.
 */
export function useChain(): UseChainReturn {
  const { chain, activeScope } = useWallet();

  return useMemo(
    () => ({
      chain,
      activeScope,
      chainId: chain?.chainId ?? null,
      networkName: chain?.name ?? null,
      isSupported: activeScope ? isSupportedChain(activeScope) : false,
      supportedChains: SUPPORTED_SCOPE_IDS.map(id => SUPPORTED_CHAINS[id]!),
    }),
    [chain, activeScope]
  );
}
