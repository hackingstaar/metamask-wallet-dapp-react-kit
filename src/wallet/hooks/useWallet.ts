/**
 * useWallet – primary hook for accessing the global wallet context.
 *
 * @example
 * const { isConnected, account, connect, disconnect } = useWallet();
 */
import { useContext } from 'react';
import { WalletContext } from '../context/WalletContext';
import type { WalletContextValue } from '../context/WalletContext';

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used inside <WalletProvider>');
  }
  return ctx;
}
