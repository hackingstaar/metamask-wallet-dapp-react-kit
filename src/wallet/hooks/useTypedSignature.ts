/**
 * useTypedSignature – sign EIP-712 typed data (signTypedData_v4).
 *
 * @example
 * const { signTypedData, signature, loading, error } = useTypedSignature();
 * await signTypedData(domain, types, 'Mail', message);
 */
import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';
import { signTypedData as signTypedDataRpc } from '../services/provider';
import { parseError, notConnectedError } from '../utils/errors';
import type { EIP712TypedData, TypedDataDomain, TypedDataTypes, WalletError } from '../types/wallet';

export interface UseTypedSignatureReturn {
  /** Sign EIP-712 structured data */
  signTypedData: (
    domain: TypedDataDomain,
    types: TypedDataTypes,
    primaryType: string,
    message: Record<string, unknown>
  ) => Promise<string | null>;
  /** The returned signature hex string */
  signature: string | null;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
  reset: () => void;
}

/**
 * Signs EIP-712 typed structured data using eth_signTypedData_v4.
 */
export function useTypedSignature(): UseTypedSignatureReturn {
  const { client, account, activeScope, chain, isConnected } = useWallet();

  const [signature, setSignature] = useState<string | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<WalletError | null>(null);
  const [success, setSuccess]     = useState(false);

  const reset = useCallback(() => {
    setSignature(null);
    setLoading(false);
    setError(null);
    setSuccess(false);
  }, []);

  const signTypedData = useCallback(
    async (
      domain: TypedDataDomain,
      types: TypedDataTypes,
      primaryType: string,
      message: Record<string, unknown>
    ): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError());
        return null;
      }

      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        // Inject current chainId if not provided
        const finalDomain: TypedDataDomain = {
          chainId: chain?.chainId,
          ...domain,
        };

        // EIP-712 typed data object
        const typedData: EIP712TypedData = {
          domain: finalDomain,
          types: {
            EIP712Domain: [
              { name: 'name', type: 'string' },
              { name: 'version', type: 'string' },
              { name: 'chainId', type: 'uint256' },
              { name: 'verifyingContract', type: 'address' },
            ],
            ...types,
          },
          primaryType,
          message,
        };

        const sig = await signTypedDataRpc(client, activeScope, account, typedData);
        setSignature(sig);
        setSuccess(true);
        return sig;
      } catch (err) {
        setError(parseError(err));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [client, account, activeScope, chain, isConnected]
  );

  return { signTypedData, signature, loading, error, success, reset };
}
