import type { HealthCheck, ServiceStatus } from '../types';
import { formatTime } from '../utils/timeFormat';

interface HealthCheckTimelineProps {
  healthChecks: HealthCheck[];
}

const STATUS_COLORS: Record<ServiceStatus, string> = {
  healthy: '#22C55E',
  degraded: '#EAB308',
  down: '#EF4444',
  unknown: '#9CA3AF',
};

export function HealthCheckTimeline({ healthChecks }: HealthCheckTimelineProps) {
  const sorted = [...healthChecks]
    .sort((a, b) => b.checkedAt.getTime() - a.checkedAt.getTime())
    .slice(0, 10);

  return (
    <div>
      <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', marginBottom: '8px' }}>
        Recent Checks
      </p>
      {sorted.length === 0 ? (
        <p style={{ fontSize: '13px', color: '#9CA3AF', fontStyle: 'italic' }}>
          No health checks yet — run your first check
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {sorted.map(check => (
            <div key={check.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: STATUS_COLORS[check.status],
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: '13px', color: STATUS_COLORS[check.status] }}>
                {check.status}
              </span>
              <span style={{ fontSize: '13px', color: '#6B7280' }}>{check.responseTime}ms</span>
              <span style={{ fontSize: '13px', color: '#9CA3AF' }}>
                {formatTime(check.checkedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
