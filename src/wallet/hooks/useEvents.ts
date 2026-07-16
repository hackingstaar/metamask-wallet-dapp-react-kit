/**
 * useEvents – subscribe to MetaMask wallet events.
 * Automatically unsubscribes on cleanup.
 *
 * @example
 * const { events, clearEvents } = useEvents();
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useWallet } from './useWallet';
import type { WalletEvent } from '../types/wallet';

export interface UseEventsReturn {
  /** Ordered list of captured wallet events */
  events: WalletEvent[];
  /** Clear the events log */
  clearEvents: () => void;
  /** Whether any event listener is active */
  listening: boolean;
}

/**
 * Subscribes to MetaMask Multichain events and logs them.
 * Listens for: wallet_sessionChanged, accountsChanged, chainChanged, connect, disconnect, message.
 */
export function useEvents(): UseEventsReturn {
  const { client } = useWallet();
  const [events, setEvents] = useState<WalletEvent[]>([]);
  const [listening, setListening] = useState(false);
  const mountedRef = useRef(true);

  const addEvent = useCallback((type: WalletEvent['type'], payload: unknown) => {
    if (!mountedRef.current) return;
    setEvents(prev => [
      { type, payload, timestamp: Date.now() },
      ...prev.slice(0, 49), // keep last 50
    ]);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!client) return;

    const onSession = (payload: unknown) => addEvent('sessionChanged', payload);

    client.on('wallet_sessionChanged', onSession);
    setListening(true);

    // Also subscribe to the legacy window.ethereum events (when available)
    const eth = (window as Window & { ethereum?: { on?: (ev: string, fn: (p: unknown) => void) => void; removeListener?: (ev: string, fn: (p: unknown) => void) => void } }).ethereum;
    const onAccounts = (p: unknown) => addEvent('accountsChanged', p);
    const onChain    = (p: unknown) => addEvent('chainChanged', p);
    const onConnect  = (p: unknown) => addEvent('connect', p);
    const onDisconn  = (p: unknown) => addEvent('disconnect', p);
    const onMessage  = (p: unknown) => addEvent('message', p);

    eth?.on?.('accountsChanged', onAccounts);
    eth?.on?.('chainChanged', onChain);
    eth?.on?.('connect', onConnect);
    eth?.on?.('disconnect', onDisconn);
    eth?.on?.('message', onMessage);

    return () => {
      client.off?.('wallet_sessionChanged', onSession);
      eth?.removeListener?.('accountsChanged', onAccounts);
      eth?.removeListener?.('chainChanged', onChain);
      eth?.removeListener?.('connect', onConnect);
      eth?.removeListener?.('disconnect', onDisconn);
      eth?.removeListener?.('message', onMessage);
      setListening(false);
    };
  }, [client, addEvent]);

  const clearEvents = useCallback(() => setEvents([]), []);

  return { events, clearEvents, listening };
}
