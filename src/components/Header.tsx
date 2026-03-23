import type { Service } from '../types';

interface HeaderProps {
  services: Service[];
  onCheckAll: () => void;
  onAddService: () => void;
}

export function Header({ services, onCheckAll, onAddService }: HeaderProps) {
  const up = services.filter(s => s.status === 'up').length;
  const down = services.filter(s => s.status === 'down').length;
  const pending = services.filter(s => s.status === 'pending').length;

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="header-brand">
          <span className="header-icon">◉</span>
          <h1>Health Monitor</h1>
        </div>
        {services.length > 0 && (
          <div className="header-stats">
            <span className="stat stat-up">{up} up</span>
            <span className="stat-divider" />
            <span className="stat stat-down">{down} down</span>
            {pending > 0 && (
              <>
                <span className="stat-divider" />
                <span className="stat stat-pending">{pending} checking…</span>
              </>
            )}
          </div>
        )}
      </div>
      <div className="header-actions">
        {services.length > 0 && (
          <button className="btn btn-secondary" onClick={onCheckAll}>
            Refresh all
          </button>
        )}
        <button className="btn btn-primary" onClick={onAddService}>
          + Add service
        </button>
      </div>
    </header>
  );
}
