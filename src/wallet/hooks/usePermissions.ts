/**
 * usePermissions – wallet_requestPermissions, wallet_getPermissions, wallet_revokePermissions.
 *
 * @example
 * const { permissions, requestPermissions, revokePermissions, loading } = usePermissions();
 */
import { useState, useCallback, useEffect } from 'react';
import { useWallet } from './useWallet';
import {
  requestPermissions as requestPermsRpc,
  getPermissions as getPermsRpc,
  rpcRequest,
} from '../services/provider';
import { parseError, notConnectedError } from '../utils/errors';
import type { WalletPermission, WalletError } from '../types/wallet';

export interface UsePermissionsReturn {
  /** Currently granted permissions */
  permissions: WalletPermission[];
  /** Request a set of permissions from MetaMask */
  requestPermissions: (perms: Record<string, object>) => Promise<WalletPermission[] | null>;
  /** Revoke specific permissions (EIP-7715 where supported) */
  revokePermissions: (perms: Record<string, object>) => Promise<void>;
  /** Refresh the permissions list */
  fetchPermissions: () => Promise<void>;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
}

/**
 * Hook for managing MetaMask wallet permissions.
 */
export function usePermissions(): UsePermissionsReturn {
  const { client, activeScope, isConnected } = useWallet();

  const [permissions, setPermissions] = useState<WalletPermission[]>([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<WalletError | null>(null);
  const [success, setSuccess]         = useState(false);

  const fetchPermissions = useCallback(async () => {
    if (!client || !activeScope || !isConnected) return;
    setLoading(true);
    try {
      const perms = await getPermsRpc(client, activeScope);
      setPermissions(perms as WalletPermission[]);
      setSuccess(true);
    } catch (err) {
      setError(parseError(err));
    } finally {
      setLoading(false);
    }
  }, [client, activeScope, isConnected]);

  // Auto-load permissions when connected
  useEffect(() => {
    if (isConnected) fetchPermissions();
  }, [isConnected, fetchPermissions]);

  const requestPermissions = useCallback(
    async (perms: Record<string, object>): Promise<WalletPermission[] | null> => {
      if (!client || !activeScope || !isConnected) {
        setError(notConnectedError());
        return null;
      }
      setLoading(true);
      setError(null);
      setSuccess(false);
      try {
        const granted = await requestPermsRpc(client, activeScope, perms);
        const typed = granted as WalletPermission[];
        setPermissions(typed);
        setSuccess(true);
        return typed;
      } catch (err) {
        setError(parseError(err));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [client, activeScope, isConnected]
  );

  const revokePermissions = useCallback(
    async (perms: Record<string, object>): Promise<void> => {
      if (!client || !activeScope || !isConnected) {
        setError(notConnectedError());
        return;
      }
      setLoading(true);
      setError(null);
      try {
        // wallet_revokePermissions is not universally supported
        await rpcRequest(client, activeScope, 'wallet_revokePermissions', [perms]);
        await fetchPermissions();
        setSuccess(true);
      } catch (err) {
        setError(parseError(err));
      } finally {
        setLoading(false);
      }
    },
    [client, activeScope, isConnected, fetchPermissions]
  );

  return {
    permissions,
    requestPermissions,
    revokePermissions,
    fetchPermissions,
    loading,
    error,
    success,
  };
}
