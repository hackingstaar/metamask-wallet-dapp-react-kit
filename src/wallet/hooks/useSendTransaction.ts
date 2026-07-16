/**
 * useSendTransaction – send a native-token transaction on the active chain.
 *
 * @example
 * const { sendTransaction, loading, error, txHash } = useSendTransaction();
 * await sendTransaction({ to: '0x...', value: '0.01' });
 */
import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';
import {
  sendTransaction as sendTx,
  estimateGas,
  getGasPrice,
  getTransactionReceipt,
} from '../services/provider';
import { parseUnits, toHex, fromHex } from '../utils/format';
import { parseError, notConnectedError } from '../utils/errors';
import { getExplorerTxUrl } from '../utils/chain';
import type { TransactionStatus, WalletError } from '../types/wallet';

export interface SendTransactionParams {
  /** Recipient address */
  to: string;
  /** Amount in ETH (decimal string, e.g. "0.01") */
  value: string;
  /** Optional calldata */
  data?: string;
}

export interface UseSendTransactionReturn {
  /** Execute the transaction */
  sendTransaction: (params: SendTransactionParams) => Promise<string | null>;
  /** Fetch and wait for the receipt of a given txHash */
  waitForReceipt: (txHash: string) => Promise<unknown>;
  /** Estimated gas for a tx (call estimateGas) */
  estimateGas: (params: Partial<SendTransactionParams>) => Promise<bigint | null>;
  /** Transaction hash after submission */
  txHash: string | null;
  /** Current transaction lifecycle status */
  status: TransactionStatus;
  /** True while broadcasting */
  loading: boolean;
  error: WalletError | null;
  success: boolean;
  /** Explorer link (if available) */
  explorerUrl: string | null;
  /** Reset to idle state */
  reset: () => void;
}

/**
 * Hook for sending ETH or EVM native token transactions.
 */
export function useSendTransaction(): UseSendTransactionReturn {
  const { client, account, activeScope, isConnected } = useWallet();

  const [txHash, setTxHash]     = useState<string | null>(null);
  const [status, setStatus]     = useState<TransactionStatus>('idle');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<WalletError | null>(null);
  const [success, setSuccess]   = useState(false);
  const [explorerUrl, setExplorerUrl] = useState<string | null>(null);

  const reset = useCallback(() => {
    setTxHash(null);
    setStatus('idle');
    setLoading(false);
    setError(null);
    setSuccess(false);
    setExplorerUrl(null);
  }, []);

  const sendTransaction = useCallback(
    async ({ to, value, data }: SendTransactionParams): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError());
        return null;
      }

      setLoading(true);
      setStatus('pending');
      setError(null);
      setSuccess(false);

      try {
        const valueWei = parseUnits(value, 18);
        const tx = {
          from: account,
          to,
          value: toHex(valueWei),
          ...(data ? { data } : {}),
        };

        const hash = await sendTx(client, activeScope, tx);
        setTxHash(hash);

        const url = getExplorerTxUrl(activeScope, hash);
        setExplorerUrl(url);

        // Poll for receipt
        const receipt = await pollReceipt(client, activeScope, hash);
        const receiptStatus = (receipt as { status?: string })?.status;

        if (receiptStatus === '0x1') {
          setStatus('confirmed');
          setSuccess(true);
        } else {
          setStatus('failed');
          setError({ code: 'RPC_ERROR', message: 'Transaction reverted on-chain.' });
        }

        return hash;
      } catch (err) {
        setStatus('failed');
        setError(parseError(err));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [client, account, activeScope, isConnected]
  );

  const waitForReceipt = useCallback(
    async (hash: string): Promise<unknown> => {
      if (!client || !activeScope) return null;
      return pollReceipt(client, activeScope, hash);
    },
    [client, activeScope]
  );

  const estimateGasFn = useCallback(
    async (params: Partial<SendTransactionParams>): Promise<bigint | null> => {
      if (!client || !account || !activeScope) return null;
      try {
        const gasHex = await estimateGas(client, activeScope, {
          from: account,
          ...(params.to ? { to: params.to } : {}),
          ...(params.value ? { value: toHex(parseUnits(params.value, 18)) } : {}),
          ...(params.data ? { data: params.data } : {}),
        });
        return fromHex(gasHex);
      } catch {
        return null;
      }
    },
    [client, account, activeScope]
  );

  return {
    sendTransaction,
    waitForReceipt,
    estimateGas: estimateGasFn,
    txHash,
    status,
    loading,
    error,
    success,
    explorerUrl,
    reset,
  };
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

async function pollReceipt(
  client: NonNullable<ReturnType<typeof useWallet>['client']>,
  scope: string,
  hash: string,
  maxAttempts = 30,
  intervalMs = 2000
): Promise<unknown> {
  for (let i = 0; i < maxAttempts; i++) {
    const receipt = await getTransactionReceipt(client, scope, hash);
    if (receipt !== null) return receipt;
    await sleep(intervalMs);
  }
  throw new Error('Transaction receipt timeout.');
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
