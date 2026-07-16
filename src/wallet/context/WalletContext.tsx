/**
 * WalletContext – the shape of global wallet state shared across the app.
 * Consumed via the useWallet() hook.
 */
import { createContext } from 'react';
import type { WalletState, WalletError, ChainInfo, MultichainSession } from '../types/wallet';
import type { MultichainClient } from '../services/metamask';

export interface WalletContextValue extends WalletState {
  /** The raw multichain client (for advanced use) */
  client: MultichainClient | null;

  // ── Actions ──────────────────────────────────────────────────────────────────

  /** Connect to MetaMask and request a session */
  connect: (scopes?: string[]) => Promise<void>;

  /** Disconnect / end the current session */
  disconnect: () => Promise<void>;

  /** Switch the active EVM chain */
  switchChain: (caipId: string) => void;

  /** Clear the current error */
  clearError: () => void;
}

export const WalletContext = createContext<WalletContextValue | null>(null);
