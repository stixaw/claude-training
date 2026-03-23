import { useReducer, useState } from 'react';
import type { Service, HealthCheck, Incident, ServiceStatus } from './types';
import { performHealthCheck } from './utils/healthCheck';
import { Header } from './components/Header';
import { StatusSummaryBar } from './components/StatusSummaryBar';
import { AddServiceForm } from './components/AddServiceForm';
import { ServiceCard } from './components/ServiceCard';
import { EmptyState } from './components/EmptyState';

// ─── State ────────────────────────────────────────────────────────────────────

interface AppState {
  services: Service[];
  healthChecks: HealthCheck[];
  incidents: Incident[];
}

type Action =
  | { type: 'ADD_SERVICE'; payload: Service }
  | { type: 'DELETE_SERVICE'; payload: { serviceId: string } }
  | { type: 'ADD_HEALTH_CHECK'; payload: HealthCheck }
  | { type: 'UPDATE_SERVICE_STATUS'; payload: { serviceId: string; status: ServiceStatus; lastCheckedAt: Date } }
  | { type: 'ADD_INCIDENT'; payload: Incident }
  | { type: 'RESOLVE_INCIDENT'; payload: { incidentId: string; resolvedAt: Date } };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_SERVICE':
      return { ...state, services: [...state.services, action.payload] };

    case 'DELETE_SERVICE':
      return {
        ...state,
        services: state.services.filter(s => s.id !== action.payload.serviceId),
        healthChecks: state.healthChecks.filter(h => h.serviceId !== action.payload.serviceId),
        incidents: state.incidents.filter(i => i.serviceId !== action.payload.serviceId),
      };

    case 'ADD_HEALTH_CHECK':
      return { ...state, healthChecks: [...state.healthChecks, action.payload] };

    case 'UPDATE_SERVICE_STATUS':
      return {
        ...state,
        services: state.services.map(s =>
          s.id === action.payload.serviceId
            ? { ...s, status: action.payload.status, lastCheckedAt: action.payload.lastCheckedAt }
            : s
        ),
      };

    case 'ADD_INCIDENT':
      return { ...state, incidents: [action.payload, ...state.incidents] };

    case 'RESOLVE_INCIDENT':
      return {
        ...state,
        incidents: state.incidents.map(i =>
          i.id === action.payload.incidentId
            ? { ...i, status: 'resolved', resolvedAt: action.payload.resolvedAt }
            : i
        ),
      };

  }
}

// ─── Initial services ─────────────────────────────────────────────────────────

function createInitialState(): AppState {
  const now = new Date();
  const services: Service[] = [
    {
      id: crypto.randomUUID(),
      name: 'PDE Documents Service',
      url: 'https://pde-documents-service.dev.platform.aws.chgit.com/readiness',
      status: 'unknown',
      lastCheckedAt: null,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'PDE Providers Service Next',
      url: 'https://pde-providers-service-next.stage.platform.aws.chgit.com/health',
      status: 'unknown',
      lastCheckedAt: null,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'PDE Identity Service Next',
      url: 'https://pde-identity-service-next.stage.platform.aws.chgit.com/health',
      status: 'unknown',
      lastCheckedAt: null,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'PDE Job Recommendation Service',
      url: 'https://pde-job-recommendation-service.prod.platform.aws.chgit.com/readiness',
      status: 'unknown',
      lastCheckedAt: null,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'CHG Work Schedule Service',
      url: 'https://chg-work-schedule-service.prod.platform.aws.chgit.com/health/readiness',
      status: 'unknown',
      lastCheckedAt: null,
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'PDE Availability Service',
      url: 'https://pde-availability-service.prod.platform.aws.chgit.com/readiness',
      status: 'unknown',
      lastCheckedAt: null,
      createdAt: now,
    },
  ];
  return { services, healthChecks: [], incidents: [] };
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [checkingIds, setCheckingIds] = useState<Set<string>>(new Set());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  async function runCheck(serviceId: string) {
    const service = state.services.find(s => s.id === serviceId)!;

    setCheckingIds(prev => new Set(prev).add(serviceId));

    const { status, responseTime } = await performHealthCheck(service.url);

    const now = new Date();
    const healthCheck: HealthCheck = {
      id: crypto.randomUUID(),
      serviceId,
      status,
      responseTime,
      checkedAt: now,
    };

    dispatch({ type: 'ADD_HEALTH_CHECK', payload: healthCheck });
    dispatch({ type: 'UPDATE_SERVICE_STATUS', payload: { serviceId, status, lastCheckedAt: now } });

    setCheckingIds(prev => {
      const next = new Set(prev);
      next.delete(serviceId);
      return next;
    });
  }

  async function checkAll() {
    const ids = state.services.map(s => s.id);
    for (let i = 0; i < ids.length; i++) {
      await runCheck(ids[i]);
      if (i < ids.length - 1) {
        await new Promise(res => setTimeout(res, 500));
      }
    }
  }

  function toggleExpanded(serviceId: string) {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(serviceId)) {
        next.delete(serviceId);
      } else {
        next.add(serviceId);
      }
      return next;
    });
  }

  const isCheckingAll = checkingIds.size > 0;

  return (
    <div style={{ paddingTop: '64px' }}>
      <Header
        services={state.services}
        onCheckAll={checkAll}
        isCheckingAll={isCheckingAll}
      />

      <StatusSummaryBar services={state.services} />

      <AddServiceForm
        onAdd={(name, url) => {
          const service: Service = {
            id: crypto.randomUUID(),
            name,
            url,
            status: 'unknown',
            lastCheckedAt: null,
            createdAt: new Date(),
          };
          dispatch({ type: 'ADD_SERVICE', payload: service });
        }}
      />

      <div style={{ padding: '16px' }}>
        {state.services.length === 0 ? (
          <EmptyState />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
              gap: '16px',
            }}
          >
            {state.services.map(service => {
              const serviceChecks = state.healthChecks.filter(h => h.serviceId === service.id);
              const serviceIncidents = state.incidents.filter(i => i.serviceId === service.id);
              return (
                <ServiceCard
                  key={service.id}
                  service={service}
                  healthChecks={serviceChecks}
                  incidents={serviceIncidents}
                  isChecking={checkingIds.has(service.id)}
                  isExpanded={expandedIds.has(service.id)}
                  onToggleExpand={() => toggleExpanded(service.id)}
                  onRunCheck={() => runCheck(service.id)}
                  onDelete={() => {
                    const ok = window.confirm(
                      `Delete ${service.name}? This will remove all health check history and incidents.`
                    );
                    if (ok) {
                      dispatch({ type: 'DELETE_SERVICE', payload: { serviceId: service.id } });
                    }
                  }}
                  onAddIncident={(title, severity) => {
                    const incident: Incident = {
                      id: crypto.randomUUID(),
                      serviceId: service.id,
                      title,
                      severity,
                      status: 'open',
                      createdAt: new Date(),
                      resolvedAt: null,
                    };
                    dispatch({ type: 'ADD_INCIDENT', payload: incident });
                  }}
                  onResolveIncident={(incidentId) => {
                    dispatch({ type: 'RESOLVE_INCIDENT', payload: { incidentId, resolvedAt: new Date() } });
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
