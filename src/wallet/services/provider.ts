/**
 * Provider helper service.
 * Wraps the multichain client's invokeMethod to give typed, ergonomic RPC access.
 */
import type { MultichainClient } from './metamask';
import type { TransactionRequest } from '../types/wallet';

/**
 * Generic typed RPC call via the multichain client.
 * The scope is cast internally to satisfy the SDK's branded Scope type.
 */
export async function rpcRequest<T>(
  client: MultichainClient,
  scope: string,
  method: string,
  params: unknown[] = [],
  timeoutMs = 45000
): Promise<T> {
  const invokePromise = client.invokeMethod({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    scope: scope as any,
    request: { method, params },
  });

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('RPC request timed out')), timeoutMs)
  );

  const result = await Promise.race([invokePromise, timeoutPromise]);
  return result as T;
}

/** eth_accounts */
export async function getAccounts(client: MultichainClient, scope: string): Promise<string[]> {
  return rpcRequest<string[]>(client, scope, 'eth_accounts');
}

/** eth_chainId */
export async function getChainId(client: MultichainClient, scope: string): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_chainId');
}

/** eth_getBalance */
export async function getBalance(
  client: MultichainClient,
  scope: string,
  address: string
): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_getBalance', [address, 'latest']);
}

/** eth_sendTransaction */
export async function sendTransaction(
  client: MultichainClient,
  scope: string,
  tx: TransactionRequest & { from?: string }
): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_sendTransaction', [tx]);
}

/** eth_estimateGas */
export async function estimateGas(
  client: MultichainClient,
  scope: string,
  tx: Record<string, unknown>
): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_estimateGas', [tx]);
}

/** eth_gasPrice */
export async function getGasPrice(client: MultichainClient, scope: string): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_gasPrice');
}

/** eth_maxPriorityFeePerGas */
export async function getMaxPriorityFeePerGas(
  client: MultichainClient,
  scope: string
): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_maxPriorityFeePerGas');
}

/** eth_getTransactionReceipt */
export async function getTransactionReceipt(
  client: MultichainClient,
  scope: string,
  txHash: string
): Promise<unknown> {
  return rpcRequest<unknown>(client, scope, 'eth_getTransactionReceipt', [txHash]);
}

/** personal_sign */
export async function personalSign(
  client: MultichainClient,
  scope: string,
  message: string,
  address: string
): Promise<string> {
  return rpcRequest<string>(client, scope, 'personal_sign', [message, address]);
}

/** eth_signTypedData_v4 */
export async function signTypedData(
  client: MultichainClient,
  scope: string,
  address: string,
  typedData: unknown
): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_signTypedData_v4', [
    address,
    JSON.stringify(typedData),
  ]);
}

/** eth_call (for read-only contract calls) */
export async function ethCall(
  client: MultichainClient,
  scope: string,
  to: string,
  data: string
): Promise<string> {
  return rpcRequest<string>(client, scope, 'eth_call', [{ to, data }, 'latest']);
}

/** wallet_requestPermissions */
export async function requestPermissions(
  client: MultichainClient,
  scope: string,
  permissions: Record<string, object>
): Promise<unknown[]> {
  return rpcRequest<unknown[]>(client, scope, 'wallet_requestPermissions', [permissions]);
}

/** wallet_getPermissions */
export async function getPermissions(
  client: MultichainClient,
  scope: string
): Promise<unknown[]> {
  return rpcRequest<unknown[]>(client, scope, 'wallet_getPermissions');
}

/** wallet_switchEthereumChain */
export async function switchChain(
  client: MultichainClient,
  scope: string,
  targetChainId: string
): Promise<null> {
  return rpcRequest<null>(client, scope, 'wallet_switchEthereumChain', [{ chainId: targetChainId }]);
}

/** wallet_addEthereumChain */
export async function addChain(
  client: MultichainClient,
  scope: string,
  chainParams: {
    chainId: string;
    chainName: string;
    rpcUrls: string[];
    nativeCurrency: { name: string; symbol: string; decimals: number };
    blockExplorerUrls?: string[];
  }
): Promise<null> {
  return rpcRequest<null>(client, scope, 'wallet_addEthereumChain', [chainParams]);
}
