/**
 * WalletProvider – wraps the app and manages wallet state.
 * Initialises the MetaMask Multichain client, handles session persistence,
 * and exposes state + actions through WalletContext.
 */
import React, {
  useCallback,
  useEffect,
  useReducer,
  useState,
  useRef,
  type ReactNode,
} from 'react';
import type { SessionData } from '@metamask/multichain-api-client';
import { WalletContext } from './WalletContext';
import { getMultichainClient, detectMetaMask, toScopes, type MultichainClient } from '../services/metamask';
import { parseError } from '../utils/errors';
import { caipAccountToAddress, getChainInfo } from '../utils/chain';
import { DEFAULT_SCOPES } from '../constants/chains';
import type { WalletState, MultichainSession, ChainInfo } from '../types/wallet';

// ─── State & Reducer ──────────────────────────────────────────────────────────

type Action =
  | { type: 'SET_CONNECTING'; payload: boolean }
  | { type: 'SET_SESSION'; payload: MultichainSession | null }
  | { type: 'SET_ACCOUNT'; payload: string | null }
  | { type: 'SET_ACCOUNTS'; payload: string[] }
  | { type: 'SET_CHAIN'; payload: ChainInfo | null }
  | { type: 'SET_ACTIVE_SCOPE'; payload: string | null }
  | { type: 'SET_ERROR'; payload: WalletState['error'] }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'RESET' };

const initialState: WalletState = {
  isConnected: false,
  isMetaMask: false,
  isConnecting: false,
  account: null,
  accounts: [],
  chain: null,
  activeScope: null,
  session: null,
  error: null,
};

function walletReducer(state: WalletState, action: Action): WalletState {
  switch (action.type) {
    case 'SET_CONNECTING':
      return { ...state, isConnecting: action.payload };
    case 'SET_SESSION':
      return { ...state, session: action.payload, isConnected: !!action.payload };
    case 'SET_ACCOUNT':
      return { ...state, account: action.payload };
    case 'SET_ACCOUNTS':
      return { ...state, accounts: action.payload };
    case 'SET_CHAIN':
      return { ...state, chain: action.payload };
    case 'SET_ACTIVE_SCOPE':
      return { ...state, activeScope: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload };
    case 'RESET':
      return { ...initialState, isMetaMask: state.isMetaMask };
    default:
      return state;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Adapt the SDK's SessionData into our internal MultichainSession shape.
 * The SDK uses ScopeObject (with methods/notifications/accounts) while our type is simpler.
 */
function adaptSession(sdkSession: SessionData): MultichainSession {
  const sessionScopes: MultichainSession['sessionScopes'] = {};
  for (const [scope, scopeObj] of Object.entries(sdkSession.sessionScopes)) {
    sessionScopes[scope] = {
      accounts: (scopeObj.accounts ?? []) as string[],
      methods: scopeObj.methods,
      notifications: scopeObj.notifications,
    };
  }
  return { sessionScopes };
}

/** Extract accounts + active scope from a session object */
function deriveAccountsFromSession(
  session: MultichainSession
): { accounts: string[]; activeScope: string | null } {
  const scopes = session.sessionScopes ?? {};
  const allAccounts: string[] = [];
  let activeScope: string | null = null;

  for (const [scope, data] of Object.entries(scopes)) {
    if (data?.accounts?.length) {
      if (!activeScope) activeScope = scope;
      for (const caip of data.accounts) {
        const addr = caipAccountToAddress(caip);
        if (!allAccounts.includes(addr)) allAccounts.push(addr);
      }
    }
  }

  return { accounts: allAccounts, activeScope };
}

/** Apply a session to the store */
function applySession(
  session: MultichainSession,
  dispatch: React.Dispatch<Action>
) {
  dispatch({ type: 'SET_SESSION', payload: session });
  const { accounts, activeScope } = deriveAccountsFromSession(session);
  dispatch({ type: 'SET_ACCOUNTS', payload: accounts });
  dispatch({ type: 'SET_ACCOUNT', payload: accounts[0] ?? null });
  dispatch({ type: 'SET_ACTIVE_SCOPE', payload: activeScope });
  if (activeScope) {
    const chainInfo = getChainInfo(activeScope);
    dispatch({ type: 'SET_CHAIN', payload: chainInfo ?? null });
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [state, dispatch] = useReducer(walletReducer, {
    ...initialState,
    isMetaMask: detectMetaMask(),
  });

  const [client, setClient] = useState<MultichainClient | null>(null);

  // ── Initialise client and restore session ────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const clientInstance = await getMultichainClient();
        if (cancelled) return;
        setClient(clientInstance);

        // Listen for session changes – SDK emits SessionData | undefined
        clientInstance.on('wallet_sessionChanged', (sdkSession: SessionData | undefined) => {
          if (cancelled) return;
          if (!sdkSession) {
            dispatch({ type: 'RESET' });
            return;
          }
          applySession(adaptSession(sdkSession), dispatch);
        });

        // Try to restore an existing session
        try {
          const userDisconnected = localStorage.getItem('user_disconnected') === 'true';
          if (!userDisconnected) {
            const existingSession = await (clientInstance.provider as { getSession?: () => Promise<SessionData | null> }).getSession?.();
            if (existingSession && !cancelled) {
              const scopes = Object.keys(existingSession.sessionScopes);
              if (scopes.length > 0) {
                // Silently reconnect the transport to ensure it is active
                await clientInstance.connect(toScopes(scopes), []);
              }
              applySession(adaptSession(existingSession), dispatch);
            }
          }
        } catch (err) {
          // If silent restore/reconnect fails, reset session to disconnected state
          dispatch({ type: 'RESET' });
        }
      } catch (err) {
        if (!cancelled) {
          dispatch({ type: 'SET_ERROR', payload: parseError(err) });
        }
      }
    }

    init();
    return () => { cancelled = true; };
  }, []);

  // ── Connect ───────────────────────────────────────────────────────────────────
  const connect = useCallback(async (scopes: string[] = DEFAULT_SCOPES) => {
    dispatch({ type: 'SET_CONNECTING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const activeClient = client ?? await getMultichainClient();
      if (!client) setClient(activeClient);

      // Cast string[] to the SDK's branded Scope[] type
      await activeClient.connect(toScopes(scopes), []);
      localStorage.removeItem('user_disconnected');
      // Session state is updated via the wallet_sessionChanged listener above
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: parseError(err) });
    } finally {
      dispatch({ type: 'SET_CONNECTING', payload: false });
    }
  }, []);

  // ── Disconnect ────────────────────────────────────────────────────────────────
  const disconnect = useCallback(async () => {
    try {
      if (client && state.session?.sessionScopes) {
        const scopes = Object.keys(state.session.sessionScopes);
        if (scopes.length > 0) {
          const typedScopes = toScopes(scopes);
          
          // 1. Revoke the session at the provider/wallet level
          try {
            await client.provider.revokeSession({ scopes: typedScopes });
          } catch {
            // catch and ignore if not supported by wallet
          }
          
          // 2. Disconnect the transport scopes in the multichain SDK client
          await client.disconnect?.(typedScopes);
        }
      }
    } catch (err) {
      console.warn("Disconnect session revocation failed:", err);
    } finally {
      localStorage.setItem('user_disconnected', 'true');
      dispatch({ type: 'RESET' });
    }
  }, [client, state.session]);

  // ── Switch chain (updates active scope) ────────────────────────────────────────
  const switchChain = useCallback((caipId: string) => {
    const chainInfo = getChainInfo(caipId);
    dispatch({ type: 'SET_ACTIVE_SCOPE', payload: caipId });
    dispatch({ type: 'SET_CHAIN', payload: chainInfo ?? null });
  }, []);

  // ── Clear error ──────────────────────────────────────────────────────────────
  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  return (
    <WalletContext.Provider
      value={{
        ...state,
        client,
        connect,
        disconnect,
        switchChain,
        clearError,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
