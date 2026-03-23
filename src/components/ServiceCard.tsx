import type { Service } from '../types';

interface ServiceCardProps {
  service: Service;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onCheck: (id: string) => void;
}

function formatLastChecked(ts: number | null): string {
  if (!ts) return 'Never';
  const diff = Date.now() - ts;
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  return new Date(ts).toLocaleTimeString();
}

export function ServiceCard({ service, onSelect, onRemove, onCheck }: ServiceCardProps) {
  const { id, name, url, status, lastChecked, responseTime } = service;

  return (
    <div className={`service-card service-card--${status}`} onClick={() => onSelect(id)}>
      <div className="card-header">
        <div className="card-title">
          <span className={`status-dot status-dot--${status}`} />
          <span className="card-name">{name}</span>
        </div>
        <span className={`status-badge status-badge--${status}`}>
          {status === 'pending' ? '···' : status}
        </span>
      </div>

      <p className="card-url">{url}</p>

      <div className="card-meta">
        <span className="card-meta-item">
          <span className="meta-label">Last check</span>
          <span className="meta-value">{formatLastChecked(lastChecked)}</span>
        </span>
        {responseTime != null && (
          <span className="card-meta-item">
            <span className="meta-label">Response</span>
            <span className="meta-value">{responseTime}ms</span>
          </span>
        )}
      </div>

      <div className="card-actions" onClick={e => e.stopPropagation()}>
        <button className="card-btn" onClick={() => onCheck(id)}>Check now</button>
        <button className="card-btn card-btn--danger" onClick={() => onRemove(id)}>Remove</button>
      </div>
    </div>
  );
}
