/**
 * EventLogCard – live event log for all MetaMask wallet events.
 */
import React from 'react';
import { useEvents } from '@/wallet/hooks/useEvents';
import { formatTimestamp } from '@/wallet/utils/format';

export function EventLogCard() {
  const { events, clearEvents, listening } = useEvents();

  return (
    <div className="card animate-fade-in">
      <div className="card__header">
        <div className="card__icon" style={{ background: 'var(--clr-green-dim)', color: 'var(--clr-green)' }}>📡</div>
        <span className="card__title">Event Log</span>
        <span className={`badge badge--${listening ? 'connected' : 'disconnected'}`}>
          <span className="badge__dot" />
          {listening ? 'Listening' : 'Idle'}
        </span>
        {events.length > 0 && (
          <button className="btn btn--sm btn--ghost" onClick={clearEvents}>Clear</button>
        )}
      </div>
      <div className="card__body">
        {events.length === 0 ? (
          <p style={{ color: 'var(--txt-muted)', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>
            No events captured yet. Connect your wallet or switch chains.
          </p>
        ) : (
          <div style={{ maxHeight: 320, overflowY: 'auto', paddingRight: 4 }}>
            {events.map((ev, i) => (
              <div key={i} className="event-item">
                <span className="event-item__type">{ev.type}</span>
                <span className="event-item__payload">
                  {typeof ev.payload === 'string'
                    ? ev.payload
                    : JSON.stringify(ev.payload).slice(0, 120)}
                </span>
                <span className="event-item__time">{formatTimestamp(ev.timestamp).split(',')[1]?.trim()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
