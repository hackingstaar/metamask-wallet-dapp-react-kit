/**
 * Chain-related utility functions.
 * Parsing and conversion helpers for CAIP-2 and chain IDs.
 */
import { SUPPORTED_CHAINS } from '../constants/chains';
import type { ChainInfo, CaipChainId } from '../types/wallet';

/**
 * Extract the numeric chainId from a CAIP-2 scope string.
 * @example caipToChainId("eip155:1") // 1
 */
export function caipToChainId(caip: CaipChainId): number {
  const parts = caip.split(':');
  return parseInt(parts[1] ?? '0', 10);
}

/**
 * Convert a numeric chainId to a CAIP-2 EVM scope string.
 * @example chainIdToCaip(1) // "eip155:1"
 */
export function chainIdToCaip(chainId: number): CaipChainId {
  return `eip155:${chainId}`;
}

/**
 * Convert a hex chainId (as returned by MetaMask) to a CAIP-2 scope.
 * @example hexChainIdToCaip("0x1") // "eip155:1"
 */
export function hexChainIdToCaip(hex: string): CaipChainId {
  return `eip155:${parseInt(hex, 16)}`;
}

/**
 * Lookup chain info from the registry by CAIP-2 scope.
 */
export function getChainInfo(caipId: CaipChainId): ChainInfo | undefined {
  return SUPPORTED_CHAINS[caipId];
}

/**
 * Check if a CAIP-2 scope is supported by this app.
 */
export function isSupportedChain(caipId: CaipChainId): boolean {
  return caipId in SUPPORTED_CHAINS;
}

/**
 * Extract the plain hex address from a CAIP-10 account identifier.
 * @example caipAccountToAddress("eip155:1:0xabc") // "0xabc"
 */
export function caipAccountToAddress(caipAccount: string): string {
  const parts = caipAccount.split(':');
  return parts[parts.length - 1] ?? caipAccount;
}

/**
 * Returns a short-form label for a chain ("Ethereum", "Polygon", etc.)
 */
export function getChainLabel(caipId: CaipChainId): string {
  return SUPPORTED_CHAINS[caipId]?.name ?? caipId;
}

/**
 * Build a block-explorer transaction link for a given txHash on a known chain.
 */
export function getExplorerTxUrl(caipId: CaipChainId, txHash: string): string | null {
  const chain = SUPPORTED_CHAINS[caipId];
  if (!chain?.blockExplorerUrl) return null;
  return `${chain.blockExplorerUrl}/tx/${txHash}`;
}

/**
 * Build a block-explorer address link.
 */
export function getExplorerAddressUrl(caipId: CaipChainId, address: string): string | null {
  const chain = SUPPORTED_CHAINS[caipId];
  if (!chain?.blockExplorerUrl) return null;
  return `${chain.blockExplorerUrl}/address/${address}`;
}
