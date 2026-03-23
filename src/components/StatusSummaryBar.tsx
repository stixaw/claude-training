import type { Service } from '../types';

interface StatusSummaryBarProps {
  services: Service[];
}

export function StatusSummaryBar({ services }: StatusSummaryBarProps) {
  if (services.length === 0) return null;

  const healthy = services.filter(s => s.status === 'healthy').length;
  const degraded = services.filter(s => s.status === 'degraded').length;
  const down = services.filter(s => s.status === 'down').length;
  const unknown = services.filter(s => s.status === 'unknown').length;

  const allHealthy = services.every(s => s.status === 'healthy');

  const barStyle: React.CSSProperties = {
    height: '48px',
    backgroundColor: allHealthy ? '#22C55E' : '#F9FAFB',
    borderBottom: '1px solid #E5E7EB',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  };

  if (allHealthy) {
    return (
      <div data-test="pde-status-summary-bar" style={barStyle}>
        <span data-test="pde-status-summary-text-all-healthy" style={{ fontSize: '14px', color: '#FFFFFF' }}>✓ All systems operational</span>
      </div>
    );
  }

  const pillStyle = (bg: string, color: string): React.CSSProperties => ({
    backgroundColor: bg,
    color,
    fontSize: '13px',
    padding: '4px 12px',
    borderRadius: '9999px',
  });

  return (
    <div data-test="pde-status-summary-bar" style={barStyle}>
      {healthy > 0 && (
        <span data-test="pde-status-summary-badge-healthy" style={pillStyle('#22C55E', '#FFFFFF')}>Healthy: {healthy}</span>
      )}
      {degraded > 0 && (
        <span data-test="pde-status-summary-badge-degraded" style={pillStyle('#EAB308', '#000000')}>Degraded: {degraded}</span>
      )}
      {down > 0 && (
        <span data-test="pde-status-summary-badge-down" style={pillStyle('#EF4444', '#FFFFFF')}>Down: {down}</span>
      )}
      {unknown > 0 && (
        <span data-test="pde-status-summary-badge-unknown" style={pillStyle('#9CA3AF', '#FFFFFF')}>Unknown: {unknown}</span>
      )}
    </div>
  );
}
