/**
 * useSignMessage – sign a plain text message with personal_sign.
 *
 * @example
 * const { signMessage, signature, loading, error } = useSignMessage();
 * await signMessage('Hello, MetaMask!');
 */
import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';
import { personalSign } from '../services/provider';
import { stringToHex } from '../utils/format';
import { parseError, notConnectedError } from '../utils/errors';
import type { WalletError } from '../types/wallet';

export interface UseSignMessageReturn {
  /** Sign a plain-text or hex message */
  signMessage: (message: string) => Promise<string | null>;
  /** The returned signature */
  signature: string | null;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
  reset: () => void;
}

/**
 * Signs a message using personal_sign (EIP-191 prefixed).
 */
export function useSignMessage(): UseSignMessageReturn {
  const { client, account, activeScope, isConnected } = useWallet();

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

  const signMessage = useCallback(
    async (message: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError());
        return null;
      }

      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        // personal_sign expects a hex-encoded message
        const hexMessage = message.startsWith('0x') ? message : stringToHex(message);
        const sig = await personalSign(client, activeScope, hexMessage, account);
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
    [client, account, activeScope, isConnected]
  );

  return { signMessage, signature, loading, error, success, reset };
}
