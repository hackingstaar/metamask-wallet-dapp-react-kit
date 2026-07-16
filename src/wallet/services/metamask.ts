/**
 * MetaMask Multichain client singleton.
 * Initialises and exposes the createMultichainClient instance.
 */
import { createMultichainClient } from '@metamask/connect-multichain';
import type { Scope, RPCAPI } from '@metamask/connect-multichain';
import { DEFAULT_SCOPES, SUPPORTED_CHAINS } from '../constants/chains';

// Type alias for the client returned by createMultichainClient
export type MultichainClient = Awaited<ReturnType<typeof createMultichainClient>>;
export type { Scope, RPCAPI };

let clientInstance: MultichainClient | null = null;
let initPromise: Promise<MultichainClient> | null = null;

/**
 * Initialise (or return cached) MetaMask Multichain client.
 * Safe to call multiple times – only creates one instance.
 */
export async function getMultichainClient(): Promise<MultichainClient> {
  if (clientInstance) return clientInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // Construct supportedNetworks with valid RPC URLs from our chain registry
    const supportedNetworks: Record<string, string> = {};
    for (const [scope, chain] of Object.entries(SUPPORTED_CHAINS)) {
      if (chain.rpcUrl) {
        supportedNetworks[scope] = chain.rpcUrl;
      }
    }

    const client = await createMultichainClient({
      dapp: {
        name: 'MetaMask Multichain Boilerplate',
        url: window.location.origin,
        iconUrl: `${window.location.origin}/favicon.ico`,
      },
      api: {
        supportedNetworks: supportedNetworks as any,
      },
    });

    clientInstance = client;
    return client;
  })();

  return initPromise;
}

/**
 * Cast string scope ids to the SDK's branded Scope type.
 */
export function toScopes(scopeStrings: string[]): Scope<RPCAPI>[] {
  return scopeStrings as unknown as Scope<RPCAPI>[];
}

/**
 * Tear down and reset the singleton (useful for testing or forced reconnects).
 */
export function resetMultichainClient(): void {
  clientInstance = null;
  initPromise = null;
}

/**
 * Check whether MetaMask is present in the browser.
 */
export function detectMetaMask(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as Window & { ethereum?: { isMetaMask?: boolean } }).ethereum !== 'undefined' &&
    !!(window as Window & { ethereum?: { isMetaMask?: boolean } }).ethereum?.isMetaMask
  );
}
