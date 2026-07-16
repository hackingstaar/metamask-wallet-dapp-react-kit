/**
 * useSwitchChain – switch between chains (EVM scopes).
 *
 * @example
 * const { switchChain, addChain, loading, error } = useSwitchChain();
 * await switchChain('eip155:137'); // switch to Polygon
 */
import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';
import { switchChain as switchChainRpc, addChain as addChainRpc } from '../services/provider';
import { toHex } from '../utils/format';
import { parseError, notConnectedError } from '../utils/errors';
import { SUPPORTED_CHAINS } from '../constants/chains';
import type { WalletError, ChainInfo } from '../types/wallet';

export interface UseSwitchChainReturn {
  /** Switch to a supported chain by CAIP-2 scope */
  switchChain: (caipId: string) => Promise<boolean>;
  /** Add a custom chain to MetaMask */
  addChain: (chainInfo: ChainInfo) => Promise<boolean>;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
}

/**
 * Hook for switching the active EVM chain or adding a new one.
 */
export function useSwitchChain(): UseSwitchChainReturn {
  const { client, activeScope, isConnected, switchChain: setActiveScope, session } = useWallet();

  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<WalletError | null>(null);
  const [success, setSuccess]   = useState(false);

  const switchChain = useCallback(
    async (caipId: string): Promise<boolean> => {
      if (!client || !activeScope || !isConnected) {
        setError(notConnectedError());
        return false;
      }

      setLoading(true);
      setError(null);
      setSuccess(false);

      // Check if target chain is already authorized in the current session
      const isAuthorized = session?.sessionScopes && caipId in session.sessionScopes;

      if (isAuthorized) {
        // Instantly switch the app's active chain/scope so UI is responsive
        setActiveScope(caipId);
        setSuccess(true);
        setLoading(false);

        // Request wallet to switch active chain in background (non-blocking)
        const chainId = caipId.split(':')[1];
        const hexChainId = `0x${parseInt(chainId ?? '1', 10).toString(16)}`;
        switchChainRpc(client, activeScope, hexChainId).catch((err) => {
          console.warn("Background wallet switchChain request failed/timed out:", err);
        });

        return true;
      }

      try {
        const chainInfo = SUPPORTED_CHAINS[caipId];
        const chainId = caipId.split(':')[1];
        const hexChainId = `0x${parseInt(chainId ?? '1', 10).toString(16)}`;

        try {
          await switchChainRpc(client, activeScope, hexChainId);
        } catch (switchErr: unknown) {
          // Chain not added yet (4902) – try adding it
          const code = (switchErr as { code?: number })?.code;
          if (code === 4902 && chainInfo?.rpcUrl) {
            await addChainRpc(client, activeScope, {
              chainId: hexChainId,
              chainName: chainInfo.name,
              rpcUrls: [chainInfo.rpcUrl],
              nativeCurrency: chainInfo.nativeCurrency,
              blockExplorerUrls: chainInfo.blockExplorerUrl ? [chainInfo.blockExplorerUrl] : [],
            });
            await switchChainRpc(client, activeScope, hexChainId);
          } else {
            throw switchErr;
          }
        }

        // Update local scope state
        setActiveScope(caipId);
        setSuccess(true);
        return true;
      } catch (err) {
        setError(parseError(err));
        return false;
      } finally {
        setLoading(false);
      }
    },
    [client, activeScope, isConnected, setActiveScope, session]
  );

  const addChain = useCallback(
    async (chainInfo: ChainInfo): Promise<boolean> => {
      if (!client || !activeScope || !isConnected) {
        setError(notConnectedError());
        return false;
      }

      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        const hexChainId = toHex(chainInfo.chainId);
        await addChainRpc(client, activeScope, {
          chainId: hexChainId,
          chainName: chainInfo.name,
          rpcUrls: chainInfo.rpcUrl ? [chainInfo.rpcUrl] : [],
          nativeCurrency: chainInfo.nativeCurrency,
          blockExplorerUrls: chainInfo.blockExplorerUrl ? [chainInfo.blockExplorerUrl] : [],
        });
        setSuccess(true);
        return true;
      } catch (err) {
        setError(parseError(err));
        return false;
      } finally {
        setLoading(false);
      }
    },
    [client, activeScope, isConnected]
  );

  return { switchChain, addChain, loading, error, success };
}
