/**
 * useToken – ERC-20 token interactions: balance, transfer, approve, allowance.
 *
 * @example
 * const { transfer, approve, allowance, loading, error } = useToken('0xTokenAddress');
 */
import { useState, useCallback } from 'react';
import { useWallet } from './useWallet';
import { ethCall, rpcRequest } from '../services/provider';
import { parseUnits, toHex, fromHex, formatTokenAmount, decodeAbiString } from '../utils/format';
import { parseError, notConnectedError } from '../utils/errors';
import type { WalletError } from '../types/wallet';

// ─── ABI Selectors ────────────────────────────────────────────────────────────
const SEL = {
  balanceOf:         '0x70a08231',
  transfer:          '0xa9059cbb',
  approve:           '0x095ea7b3',
  allowance:         '0xdd62ed3e',
  increaseAllowance: '0x39509351',
  decreaseAllowance: '0xa457c2d7',
  decimals:          '0x313ce567',
  symbol:            '0x95d89b41',
  name:              '0x06fdde03',
};

function padAddress(addr: string): string {
  return addr.replace('0x', '').padStart(64, '0');
}

function padUint256(val: bigint): string {
  return val.toString(16).padStart(64, '0');
}

function encodeTransfer(to: string, amount: bigint): string {
  return `${SEL.transfer}${padAddress(to)}${padUint256(amount)}`;
}

function encodeApprove(spender: string, amount: bigint): string {
  return `${SEL.approve}${padAddress(spender)}${padUint256(amount)}`;
}

function encodeAllowance(owner: string, spender: string): string {
  return `${SEL.allowance}${padAddress(owner)}${padAddress(spender)}`;
}

function encodeIncreaseAllowance(spender: string, addedValue: bigint): string {
  return `${SEL.increaseAllowance}${padAddress(spender)}${padUint256(addedValue)}`;
}

function encodeDecreaseAllowance(spender: string, subtractedValue: bigint): string {
  return `${SEL.decreaseAllowance}${padAddress(spender)}${padUint256(subtractedValue)}`;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
}

export interface UseTokenReturn {
  /** ERC-20 token metadata */
  tokenInfo: TokenInfo | null;
  /** Load token metadata */
  loadTokenInfo: () => Promise<void>;
  /** Get balance for an address */
  getBalance: (owner: string) => Promise<bigint | null>;
  /** Transfer tokens */
  transfer: (to: string, amount: string) => Promise<string | null>;
  /** Approve a spender */
  approve: (spender: string, amount: string) => Promise<string | null>;
  /** Get allowance */
  allowance: (owner: string, spender: string) => Promise<bigint | null>;
  /** Increase allowance */
  increaseAllowance: (spender: string, addedValue: string) => Promise<string | null>;
  /** Decrease allowance */
  decreaseAllowance: (spender: string, subtractedValue: string) => Promise<string | null>;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
}

/**
 * Full ERC-20 interaction hook for a given token contract address.
 */
export function useToken(tokenAddress: string): UseTokenReturn {
  const { client, account, activeScope, isConnected } = useWallet();

  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<WalletError | null>(null);
  const [success, setSuccess]     = useState(false);

  function wrap<T>(fn: () => Promise<T>): Promise<T | null> {
    setLoading(true);
    setError(null);
    setSuccess(false);
    return fn()
      .then(v => { setSuccess(true); return v; })
      .catch(err => { setError(parseError(err)); return null; })
      .finally(() => setLoading(false));
  }

  const loadTokenInfo = useCallback(async () => {
    if (!client || !activeScope) return;
    await wrap(async () => {
      const [rawName, rawSym, rawDec] = await Promise.all([
        ethCall(client, activeScope, tokenAddress, SEL.name),
        ethCall(client, activeScope, tokenAddress, SEL.symbol),
        ethCall(client, activeScope, tokenAddress, SEL.decimals),
      ]);
      setTokenInfo({
        name:     decodeAbiString(rawName) || 'Unknown Token',
        symbol:   decodeAbiString(rawSym) || 'TOKEN',
        decimals: rawDec ? parseInt(rawDec, 16) : 18,
      });
    });
  }, [client, activeScope, tokenAddress]);

  const getBalance = useCallback(
    async (owner: string): Promise<bigint | null> => {
      if (!client || !activeScope) return null;
      return wrap(async () => {
        const raw = await ethCall(client, activeScope, tokenAddress,
          `${SEL.balanceOf}${padAddress(owner)}`);
        return fromHex(raw);
      });
    },
    [client, activeScope, tokenAddress]
  );

  const getDecimals = useCallback(async (): Promise<number> => {
    if (tokenInfo) return tokenInfo.decimals;
    if (!client || !activeScope) return 18;
    const raw = await ethCall(client, activeScope, tokenAddress, SEL.decimals);
    return parseInt(raw, 16);
  }, [client, activeScope, tokenAddress, tokenInfo]);

  const transfer = useCallback(
    async (to: string, amount: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError());
        return null;
      }
      return wrap(async () => {
        const dec = await getDecimals();
        const amountBN = parseUnits(amount, dec);
        const data = encodeTransfer(to, amountBN);
        return rpcRequest<string>(client, activeScope, 'eth_sendTransaction', [{
          from: account, to: tokenAddress, data,
        }]);
      });
    },
    [client, account, activeScope, isConnected, tokenAddress, getDecimals]
  );

  const approve = useCallback(
    async (spender: string, amount: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError()); return null;
      }
      return wrap(async () => {
        const dec = await getDecimals();
        const amountBN = parseUnits(amount, dec);
        return rpcRequest<string>(client, activeScope, 'eth_sendTransaction', [{
          from: account, to: tokenAddress, data: encodeApprove(spender, amountBN),
        }]);
      });
    },
    [client, account, activeScope, isConnected, tokenAddress, getDecimals]
  );

  const allowance = useCallback(
    async (owner: string, spender: string): Promise<bigint | null> => {
      if (!client || !activeScope) return null;
      return wrap(async () => {
        const raw = await ethCall(client, activeScope, tokenAddress, encodeAllowance(owner, spender));
        return fromHex(raw);
      });
    },
    [client, activeScope, tokenAddress]
  );

  const increaseAllowance = useCallback(
    async (spender: string, addedValue: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError()); return null;
      }
      return wrap(async () => {
        const dec = await getDecimals();
        const valueBN = parseUnits(addedValue, dec);
        return rpcRequest<string>(client, activeScope, 'eth_sendTransaction', [{
          from: account, to: tokenAddress, data: encodeIncreaseAllowance(spender, valueBN),
        }]);
      });
    },
    [client, account, activeScope, isConnected, tokenAddress, getDecimals]
  );

  const decreaseAllowance = useCallback(
    async (spender: string, subtractedValue: string): Promise<string | null> => {
      if (!client || !account || !activeScope || !isConnected) {
        setError(notConnectedError()); return null;
      }
      return wrap(async () => {
        const dec = await getDecimals();
        const valueBN = parseUnits(subtractedValue, dec);
        return rpcRequest<string>(client, activeScope, 'eth_sendTransaction', [{
          from: account, to: tokenAddress, data: encodeDecreaseAllowance(spender, valueBN),
        }]);
      });
    },
    [client, account, activeScope, isConnected, tokenAddress, getDecimals]
  );

  return {
    tokenInfo,
    loadTokenInfo,
    getBalance,
    transfer,
    approve,
    allowance,
    increaseAllowance,
    decreaseAllowance,
    loading,
    error,
    success,
  };
}
