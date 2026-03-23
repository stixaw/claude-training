import type { Service, HealthCheck, Incident, IncidentSeverity, ServiceStatus } from '../types';
import { formatRelativeTime } from '../utils/timeFormat';
import { HealthCheckTimeline } from './HealthCheckTimeline';
import { ResponseTimeChart } from './ResponseTimeChart';
import { IncidentList } from './IncidentList';

interface ServiceCardProps {
  service: Service;
  healthChecks: HealthCheck[];
  incidents: Incident[];
  isChecking: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onRunCheck: () => void;
  onDelete: () => void;
  onAddIncident: (title: string, severity: IncidentSeverity) => void;
  onResolveIncident: (incidentId: string) => void;
}

const STATUS_COLORS: Record<ServiceStatus, string> = {
  healthy: '#22C55E',
  degraded: '#EAB308',
  down: '#EF4444',
  unknown: '#9CA3AF',
};

export function ServiceCard({
  service,
  healthChecks,
  incidents,
  isChecking,
  isExpanded,
  onToggleExpand,
  onRunCheck,
  onDelete,
  onAddIncident,
  onResolveIncident,
}: ServiceCardProps) {
  const statusColor = STATUS_COLORS[service.status];
  const mostRecentCheck = healthChecks.length > 0
    ? healthChecks.reduce((a, b) => a.checkedAt > b.checkedAt ? a : b)
    : null;

  function handleCardClick() {
    onToggleExpand();
  }

  return (
    <div
      data-test="pde-service-card-container"
      onClick={handleCardClick}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: '8px',
        padding: '16px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        cursor: 'pointer',
      }}
    >
      {/* Row 1: Name + Status */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827' }}>
            {service.name}
          </span>
          <span style={{ fontSize: '14px', color: '#9CA3AF', flexShrink: 0 }}>
            {isExpanded ? '▼' : '▶'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          {isChecking ? (
            <svg
              style={{ animation: 'spin 1s linear infinite', width: '10px', height: '10px' }}
              viewBox="0 0 24 24"
              fill="none"
              stroke={statusColor}
              strokeWidth="2"
            >
              <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            </svg>
          ) : (
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: statusColor,
                display: 'inline-block',
              }}
            />
          )}
          <span data-test="pde-service-card-badge-status" style={{ fontSize: '14px', color: statusColor }}>{service.status}</span>
        </div>
      </div>

      {/* Row 2: URL */}
      <p
        style={{
          fontSize: '13px',
          color: '#6B7280',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          marginBottom: '8px',
        }}
      >
        {service.url}
      </p>

      {/* Row 3: Last checked + response time */}
      <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '8px' }}>
        {service.lastCheckedAt
          ? `Checked ${formatRelativeTime(service.lastCheckedAt)}`
          : 'Never checked'}
        {mostRecentCheck && (
          <span> · {mostRecentCheck.responseTime}ms</span>
        )}
      </p>

      {/* Row 4: Run Check button */}
      <div onClick={e => e.stopPropagation()}>
        <button
          data-test="pde-service-card-button-run-check"
          onClick={onRunCheck}
          disabled={isChecking}
          style={{
            border: '1px solid #3B82F6',
            color: isChecking ? 'rgba(59,130,246,0.5)' : '#3B82F6',
            backgroundColor: 'transparent',
            fontSize: '13px',
            padding: '6px 12px',
            borderRadius: '6px',
            cursor: isChecking ? 'not-allowed' : 'pointer',
            opacity: isChecking ? 0.5 : 1,
          }}
        >
          {isChecking ? 'Checking...' : 'Run Check'}
        </button>
      </div>

      {/* Expanded view */}
      {isExpanded && (
        <div
          style={{
            borderTop: '1px solid #E5E7EB',
            marginTop: '16px',
            paddingTop: '16px',
          }}
          onClick={e => e.stopPropagation()}
        >
          <div data-test="pde-service-card-section-recent-checks">
            <HealthCheckTimeline healthChecks={healthChecks} />
          </div>
          <ResponseTimeChart healthChecks={healthChecks} />
          <IncidentList
            incidents={incidents}
            onAddIncident={onAddIncident}
            onResolveIncident={onResolveIncident}
          />
          <div style={{ marginTop: '16px' }}>
            <button
              data-test="pde-service-card-button-delete"
              onClick={onDelete}
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                border: '1px solid #EF4444',
                color: '#EF4444',
                fontSize: '13px',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              Delete Service
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
