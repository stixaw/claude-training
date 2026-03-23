import type { Service, HealthCheckEntry } from '../types';

interface HistoryPanelProps {
  service: Service;
  history: HealthCheckEntry[];
  onClose: () => void;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function HistoryPanel({ service, history, onClose }: HistoryPanelProps) {
  const upCount = history.filter(h => h.status === 'up').length;
  const uptime = history.length > 0 ? Math.round((upCount / history.length) * 100) : null;

  return (
    <div className="history-panel">
      <div className="history-header">
        <div>
          <div className="history-title">
            <span className={`status-dot status-dot--${service.status}`} />
            <h2>{service.name}</h2>
          </div>
          <p className="history-url">{service.url}</p>
        </div>
        <button className="modal-close" onClick={onClose}>✕</button>
      </div>

      {uptime !== null && (
        <div className="uptime-bar-wrap">
          <div className="uptime-label">
            <span>Uptime</span>
            <span className={uptime === 100 ? 'text-up' : uptime < 80 ? 'text-down' : 'text-pending'}>
              {uptime}%
            </span>
          </div>
          <div className="uptime-bar">
            <div className="uptime-fill" style={{ width: `${uptime}%` }} />
          </div>
        </div>
      )}

      <div className="history-sparkline">
        {history.slice(0, 40).reverse().map(entry => (
          <span
            key={entry.id}
            className={`spark spark--${entry.status}`}
            title={`${entry.status} at ${formatTime(entry.timestamp)}`}
          />
        ))}
      </div>

      <div className="history-list">
        {history.length === 0 && (
          <p className="history-empty">No checks yet.</p>
        )}
        {history.map(entry => (
          <div key={entry.id} className={`history-entry history-entry--${entry.status}`}>
            <span className={`status-dot status-dot--${entry.status}`} />
            <div className="entry-info">
              <span className="entry-date">{formatDate(entry.timestamp)}</span>
              <span className="entry-time">{formatTime(entry.timestamp)}</span>
            </div>
            <span className={`status-badge status-badge--${entry.status}`}>{entry.status}</span>
            {entry.responseTime != null && (
              <span className="entry-rt">{entry.responseTime}ms</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
