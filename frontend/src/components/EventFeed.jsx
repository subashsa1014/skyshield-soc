import React from 'react';

const severityColors = {
  low: '#00d9ff',
  medium: '#ffcc00',
  high: '#ff9500',
  critical: '#ff4444'
};

function EventFeed({ events }) {
  const formatTime = (d) => {
    if (!d) return '';
    const date = d instanceof Date ? d : new Date(d);
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="EVENT_FEED">
      <div className="EVENT_HEADER">
        <span className="EVENT_TITLE">
          <span className="LIVE_DOT" />LIVE EVENT FEED
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {events.length} events
        </span>
      </div>
      <div className="EVENT_BODY">
        {events.map((event, index) => (
          <div key={index} className="EVENT_LINE">
            <span className="EVENT_TIME">{formatTime(event.timestamp)}</span>
            <span className="EVENT_SEV" style={{ color: severityColors[event.severity] || 'var(--text-muted)' }}>
              [{event.severity?.toUpperCase()}]
            </span>
            <span className="EVENT_MSG">{event.message}</span>
          </div>
        ))}
        {events.length === 0 && (
          <div className="EVENT_LINE" style={{ color: 'var(--text-muted)' }}>
            <span className="EVENT_TIME">--:--:--</span>
            <span className="EVENT_SEV">[INFO]</span>
            <span className="EVENT_MSG">Waiting for events...</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default EventFeed;
