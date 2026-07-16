/**
 * Core TypeScript types for the MetaMask Multichain wallet module.
 * All hooks and services use these shared types.
 */

// ─── Chain / Network Types ────────────────────────────────────────────────────

/** CAIP-2 scope identifier, e.g. "eip155:1" */
export type CaipChainId = string;

/** CAIP-10 account identifier, e.g. "eip155:1:0xabc..." */
export type CaipAccountId = string;

/** Raw hex address, e.g. "0xabc..." */
export type HexAddress = string;

export interface ChainInfo {
  /** CAIP-2 scope, e.g. "eip155:1" */
  caipId: CaipChainId;
  /** Decimal chain id, e.g. 1 */
  chainId: number;
  /** Human-readable network name */
  name: string;
  /** Currency symbol */
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  /** Block explorer URL */
  blockExplorerUrl?: string;
  /** RPC URL (optional, for adding chains) */
  rpcUrl?: string;
}

// ─── Session / Connection Types ───────────────────────────────────────────────

export interface SessionScope {
  accounts: CaipAccountId[];
  methods?: string[];
  notifications?: string[];
}

export type SessionScopes = Record<CaipChainId, SessionScope>;

export interface MultichainSession {
  sessionScopes: SessionScopes;
}

// ─── Wallet State ─────────────────────────────────────────────────────────────

export interface WalletState {
  /** Whether the wallet is currently connected */
  isConnected: boolean;
  /** Whether MetaMask is installed */
  isMetaMask: boolean;
  /** Whether a connection is in progress */
  isConnecting: boolean;
  /** Currently active account address (plain hex) */
  account: HexAddress | null;
  /** All connected accounts across all scopes */
  accounts: HexAddress[];
  /** Active chain info */
  chain: ChainInfo | null;
  /** Active CAIP scope, e.g. "eip155:1" */
  activeScope: CaipChainId | null;
  /** The current session */
  session: MultichainSession | null;
  /** Any global wallet error */
  error: WalletError | null;
}

// ─── Error Types ──────────────────────────────────────────────────────────────

export type WalletErrorCode =
  | 'USER_REJECTED'
  | 'WALLET_LOCKED'
  | 'UNSUPPORTED_CHAIN'
  | 'RPC_ERROR'
  | 'INSUFFICIENT_FUNDS'
  | 'INVALID_PARAMETERS'
  | 'NETWORK_UNAVAILABLE'
  | 'WALLET_NOT_INSTALLED'
  | 'NOT_CONNECTED'
  | 'UNKNOWN';

export interface WalletError {
  code: WalletErrorCode;
  message: string;
  originalError?: unknown;
}

// ─── Transaction Types ────────────────────────────────────────────────────────

export interface TransactionRequest {
  to: HexAddress;
  value?: string; // hex or decimal string in wei
  data?: string;
  gasLimit?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  gasPrice?: string;
  nonce?: number;
}

export interface TransactionReceipt {
  transactionHash: string;
  blockNumber: string;
  blockHash: string;
  gasUsed: string;
  status: '0x0' | '0x1';
  from: HexAddress;
  to: HexAddress | null;
  contractAddress: HexAddress | null;
  logs: unknown[];
}

export type TransactionStatus = 'idle' | 'pending' | 'confirmed' | 'failed';

// ─── Token Types ──────────────────────────────────────────────────────────────

export interface TokenInfo {
  address: HexAddress;
  name: string;
  symbol: string;
  decimals: number;
}

export interface TokenBalance {
  token: TokenInfo;
  rawBalance: bigint;
  /** Formatted balance with correct decimal places */
  formattedBalance: string;
}

// ─── NFT Types ────────────────────────────────────────────────────────────────

export interface NFTMetadata {
  name?: string;
  description?: string;
  image?: string;
  attributes?: Array<{ trait_type: string; value: string | number }>;
}

export interface NFTInfo {
  contractAddress: HexAddress;
  tokenId: string;
  owner: HexAddress;
  metadata?: NFTMetadata;
}

// ─── Signature Types ──────────────────────────────────────────────────────────

export interface TypedDataDomain {
  name?: string;
  version?: string;
  chainId?: number;
  verifyingContract?: HexAddress;
}

export interface TypedDataField {
  name: string;
  type: string;
}

export type TypedDataTypes = Record<string, TypedDataField[]>;

export interface EIP712TypedData {
  domain: TypedDataDomain;
  types: TypedDataTypes;
  primaryType: string;
  message: Record<string, unknown>;
}

// ─── Permission Types ─────────────────────────────────────────────────────────

export interface WalletPermission {
  parentCapability: string;
  date?: number;
  caveats?: Array<{ type: string; value: unknown }>;
}

// ─── Event Types ─────────────────────────────────────────────────────────────

export interface WalletEvent {
  type: 'accountsChanged' | 'chainChanged' | 'connect' | 'disconnect' | 'message' | 'sessionChanged';
  payload: unknown;
  timestamp: number;
}

// ─── Hook Return Types ────────────────────────────────────────────────────────

export interface HookState<T> {
  data: T | null;
  loading: boolean;
  error: WalletError | null;
  success: boolean;
}
