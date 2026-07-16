/**
 * Supported chains registry.
 * Each entry uses CAIP-2 scope format and includes metadata for display and RPC.
 */
import type { ChainInfo } from '../types/wallet';

export const SUPPORTED_CHAINS: Record<string, ChainInfo> = {
  'eip155:1': {
    caipId: 'eip155:1',
    chainId: 1,
    name: 'Ethereum Mainnet',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrl: 'https://etherscan.io',
    rpcUrl: 'https://ethereum.publicnode.com',
  },
  'eip155:11155111': {
    caipId: 'eip155:11155111',
    chainId: 11155111,
    name: 'Sepolia Testnet',
    nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrl: 'https://sepolia.etherscan.io',
    rpcUrl: 'https://ethereum-sepolia.publicnode.com',
  },
  'eip155:137': {
    caipId: 'eip155:137',
    chainId: 137,
    name: 'Polygon Mainnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    blockExplorerUrl: 'https://polygonscan.com',
    rpcUrl: 'https://polygon-bor.publicnode.com',
  },
  'eip155:80002': {
    caipId: 'eip155:80002',
    chainId: 80002,
    name: 'Polygon Amoy Testnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    blockExplorerUrl: 'https://amoy.polygonscan.com',
    rpcUrl: 'https://rpc-amoy.polygon.technology',
  },
  'eip155:10': {
    caipId: 'eip155:10',
    chainId: 10,
    name: 'Optimism',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrl: 'https://optimistic.etherscan.io',
    rpcUrl: 'https://optimism.publicnode.com',
  },
  'eip155:42161': {
    caipId: 'eip155:42161',
    chainId: 42161,
    name: 'Arbitrum One',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrl: 'https://arbiscan.io',
    rpcUrl: 'https://arbitrum-one.publicnode.com',
  },
  'eip155:8453': {
    caipId: 'eip155:8453',
    chainId: 8453,
    name: 'Base',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrl: 'https://basescan.org',
    rpcUrl: 'https://base.publicnode.com',
  },
  'eip155:56': {
    caipId: 'eip155:56',
    chainId: 56,
    name: 'BNB Smart Chain',
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
    blockExplorerUrl: 'https://bscscan.com',
    rpcUrl: 'https://bsc.publicnode.com',
  },
};

/** Default scopes to request on connect */
export const DEFAULT_SCOPES: string[] = ['eip155:11155111'];

/** All supported CAIP-2 scope strings */
export const SUPPORTED_SCOPE_IDS = Object.keys(SUPPORTED_CHAINS);

/**
 * Look up chain info by decimal chainId.
 */
export function getChainByCaipId(caipId: string): ChainInfo | undefined {
  return SUPPORTED_CHAINS[caipId];
}

/**
 * Convert a decimal chainId number to a CAIP-2 scope string.
 */
export function chainIdToCaip(chainId: number): string {
  return `eip155:${chainId}`;
}
