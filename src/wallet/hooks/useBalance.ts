/**
 * useBalance – fetch the native ETH (or chain-native) balance for an address.
 *
 * @example
 * const { data, loading, error, refresh } = useBalance();
 */
import { useState, useEffect, useCallback } from 'react';
import { useWallet } from './useWallet';
import { getBalance } from '../services/provider';
import { formatEther, formatTokenAmount, fromHex, decodeAbiString } from '../utils/format';
import { parseError } from '../utils/errors';
import type { WalletError } from '../types/wallet';

export interface NativeBalance {
  raw: bigint;
  formatted: string;
  symbol: string;
}

export interface UseBalanceReturn {
  data: NativeBalance | null;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
  /** Re-fetch the balance */
  refresh: () => void;
}

/**
 * Fetches the native token balance for the current account on the active scope.
 * Automatically refreshes when account or scope changes.
 */
export function useBalance(address?: string): UseBalanceReturn {
  const { client, account, activeScope, chain, isConnected } = useWallet();
  const target = address ?? account;

  const [data, setData] = useState<NativeBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<WalletError | null>(null);
  const [success, setSuccess] = useState(false);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    if (!client || !target || !activeScope || !isConnected) {
      setData(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setSuccess(false);

    getBalance(client, activeScope, target)
      .then(hex => {
        if (cancelled) return;
        const raw = fromHex(hex);
        const formatted = formatEther(raw);
        const symbol = chain?.nativeCurrency?.symbol ?? 'ETH';
        setData({ raw, formatted, symbol });
        setSuccess(true);
      })
      .catch(err => {
        if (cancelled) return;
        setError(parseError(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [client, target, activeScope, isConnected, chain, tick]);

  return { data, loading, error, success, refresh };
}

// ─── ERC-20 Balance ───────────────────────────────────────────────────────────

export interface TokenBalance {
  raw: bigint;
  formatted: string;
  decimals: number;
  symbol: string;
}

export interface UseTokenBalanceReturn {
  data: TokenBalance | null;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
  refresh: () => void;
}

// Minimal ERC-20 ABI selectors
const BALANCEOF_SELECTOR = '0x70a08231'; // balanceOf(address)
const DECIMALS_SELECTOR   = '0x313ce567'; // decimals()
const SYMBOL_SELECTOR     = '0x95d89b41'; // symbol()

function encodeCall(selector: string, address: string): string {
  const padded = address.replace('0x', '').padStart(64, '0');
  return `${selector}${padded}`;
}

/**
 * Fetches the ERC-20 token balance for the current (or specified) address.
 */
export function useTokenBalance(
  tokenAddress: string,
  ownerAddress?: string
): UseTokenBalanceReturn {
  const { client, account, activeScope, isConnected } = useWallet();
  const owner = ownerAddress ?? account;

  const [data, setData] = useState<TokenBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<WalletError | null>(null);
  const [success, setSuccess] = useState(false);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    if (!client || !owner || !activeScope || !isConnected || !tokenAddress) {
      setData(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setSuccess(false);

    async function fetchTokenBalance() {
      try {
        const { ethCall } = await import('../services/provider');

        const [rawBal, rawDec, rawSym] = await Promise.all([
          ethCall(client!, activeScope!, tokenAddress, encodeCall(BALANCEOF_SELECTOR, owner!)),
          ethCall(client!, activeScope!, tokenAddress, DECIMALS_SELECTOR),
          ethCall(client!, activeScope!, tokenAddress, SYMBOL_SELECTOR),
        ]);

        if (cancelled) return;

        const raw = rawBal ? BigInt(rawBal) : 0n;
        const decimals = rawDec ? parseInt(rawDec, 16) : 18;
        const formatted = formatTokenAmount(raw, decimals);
        // Decode bytes32 or standard string safely
        const symbol = decodeAbiString(rawSym) || 'TOKEN';

        setData({ raw, formatted, decimals, symbol });
        setSuccess(true);
      } catch (err) {
        if (!cancelled) setError(parseError(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchTokenBalance();
    return () => { cancelled = true; };
  }, [client, owner, activeScope, isConnected, tokenAddress, tick]);

  return { data, loading, error, success, refresh };
}
