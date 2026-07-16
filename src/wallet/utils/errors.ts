/**
 * Error handling utilities.
 * Converts raw RPC / SDK errors into typed WalletError objects.
 */
import type { WalletError, WalletErrorCode } from '../types/wallet';

/** Known EIP-1193 error codes */
const ERROR_CODES: Record<number, WalletErrorCode> = {
  4001: 'USER_REJECTED',
  4100: 'WALLET_LOCKED',
  4200: 'UNSUPPORTED_CHAIN',
  4900: 'NOT_CONNECTED',
  4901: 'NOT_CONNECTED',
  '-32700': 'INVALID_PARAMETERS',
  '-32600': 'INVALID_PARAMETERS',
  '-32601': 'RPC_ERROR',
  '-32602': 'INVALID_PARAMETERS',
  '-32603': 'RPC_ERROR',
  '-32000': 'INSUFFICIENT_FUNDS',
};

/**
 * Parse any thrown error into a typed WalletError.
 */
export function parseError(err: unknown): WalletError {
  if (err === null || err === undefined) {
    return { code: 'UNKNOWN', message: 'An unknown error occurred.', originalError: err };
  }

  // Already a WalletError-shaped object
  if (typeof err === 'object' && 'code' in err && 'message' in err) {
    const e = err as { code: number | string; message: string };
    const code = ERROR_CODES[Number(e.code)] ?? mapMessageToCode(String(e.message));
    return { code, message: formatMessage(String(e.message)), originalError: err };
  }

  if (err instanceof Error) {
    const code = mapMessageToCode(err.message);
    return { code, message: formatMessage(err.message), originalError: err };
  }

  if (typeof err === 'string') {
    const code = mapMessageToCode(err);
    return { code, message: formatMessage(err), originalError: err };
  }

  return { code: 'UNKNOWN', message: 'An unknown error occurred.', originalError: err };
}

/** Heuristic mapping from error message content to error codes */
function mapMessageToCode(message: string): WalletErrorCode {
  const lower = message.toLowerCase();
  if (lower.includes('user rejected') || lower.includes('user denied')) return 'USER_REJECTED';
  if (lower.includes('locked') || lower.includes('unlock')) return 'WALLET_LOCKED';
  if (lower.includes('chain') || lower.includes('network') || lower.includes('unsupported')) return 'UNSUPPORTED_CHAIN';
  if (lower.includes('insufficient') || lower.includes('funds')) return 'INSUFFICIENT_FUNDS';
  if (lower.includes('invalid') || lower.includes('param')) return 'INVALID_PARAMETERS';
  if (lower.includes('not connected') || lower.includes('disconnected')) return 'NOT_CONNECTED';
  if (lower.includes('network') || lower.includes('unavailable') || lower.includes('timeout')) return 'NETWORK_UNAVAILABLE';
  return 'RPC_ERROR';
}

/** Make error messages user-friendly */
function formatMessage(raw: string): string {
  // Strip internal stack info that leaks into message
  const cleaned = raw.split('\n')[0].trim();
  // Capitalise first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/** Create a WalletError for cases where MetaMask is not installed */
export function notInstalledError(): WalletError {
  return {
    code: 'WALLET_NOT_INSTALLED',
    message: 'MetaMask is not installed. Please install MetaMask and refresh the page.',
  };
}

/** Create a WalletError for cases where the wallet is not yet connected */
export function notConnectedError(): WalletError {
  return {
    code: 'NOT_CONNECTED',
    message: 'Wallet is not connected. Please connect first.',
  };
}
