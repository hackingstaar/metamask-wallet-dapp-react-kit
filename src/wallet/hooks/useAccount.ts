/**
 * useAccount – returns the current account address and derived info.
 *
 * @example
 * const { address, truncatedAddress, isConnected } = useAccount();
 */
import { useMemo } from 'react';
import { useWallet } from './useWallet';
import { truncateAddress } from '../utils/format';

export interface UseAccountReturn {
  /** Full address of the primary account, or null */
  address: string | null;
  /** Short-form "0x1234...abcd" address */
  truncatedAddress: string | null;
  /** All connected accounts across all scopes */
  allAccounts: string[];
  /** Whether any account is connected */
  isConnected: boolean;
  /** ENS name (not available via Multichain SDK – placeholder) */
  ens: null;
  /** Avatar URL (not available via Multichain SDK – placeholder) */
  avatar: null;
}

/**
 * Provides the current connected account address and metadata.
 * ENS and avatar resolution would require a separate ENS look-up service
 * not provided by the MetaMask Multichain SDK itself.
 */
export function useAccount(): UseAccountReturn {
  const { account, accounts, isConnected } = useWallet();

  return useMemo(
    () => ({
      address: account,
      truncatedAddress: account ? truncateAddress(account) : null,
      allAccounts: accounts,
      isConnected,
      ens: null,
      avatar: null,
    }),
    [account, accounts, isConnected]
  );
}
