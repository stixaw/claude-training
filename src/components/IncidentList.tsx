import { useState } from 'react';
import type { Incident, IncidentSeverity } from '../types';

interface IncidentListProps {
  incidents: Incident[];
  onAddIncident: (title: string, severity: IncidentSeverity) => void;
  onResolveIncident: (incidentId: string) => void;
}

const SEVERITY_STYLES: Record<IncidentSeverity, { bg: string; color: string }> = {
  critical: { bg: '#EF4444', color: '#FFFFFF' },
  warning: { bg: '#EAB308', color: '#000000' },
  info: { bg: '#3B82F6', color: '#FFFFFF' },
};

const STATUS_BG: Record<string, string> = {
  open: '#9CA3AF',
  investigating: '#EAB308',
  resolved: '#22C55E',
};

export function IncidentList({ incidents, onAddIncident, onResolveIncident }: IncidentListProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<IncidentSeverity>('warning');
  const [titleError, setTitleError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Title is required');
      return;
    }
    onAddIncident(title.trim(), severity);
    setTitle('');
    setSeverity('warning');
    setTitleError('');
    setShowForm(false);
  }

  function handleCancel() {
    setTitle('');
    setSeverity('warning');
    setTitleError('');
    setShowForm(false);
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '6px 10px',
    border: '1px solid #E5E7EB',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
  };

  return (
    <div style={{ marginTop: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151' }}>Incidents</p>
        <button
          data-test="pde-incident-button-add"
          onClick={() => setShowForm(prev => !prev)}
          style={{
            border: '1px solid #22C55E',
            color: '#22C55E',
            backgroundColor: 'transparent',
            fontSize: '13px',
            padding: '6px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          Add Incident
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '12px' }}>
          <div style={{ marginBottom: '8px' }}>
            <input
              data-test="pde-incident-input-title"
              type="text"
              placeholder="Incident title"
              maxLength={200}
              value={title}
              onChange={e => {
                setTitle(e.target.value);
                if (titleError) setTitleError('');
              }}
              style={inputStyle}
            />
            {titleError && (
              <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{titleError}</p>
            )}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <select
              data-test="pde-incident-select-severity"
              value={severity}
              onChange={e => setSeverity(e.target.value as IncidentSeverity)}
              style={{ ...inputStyle, width: 'auto' }}
            >
              <option value="critical">critical</option>
              <option value="warning">warning</option>
              <option value="info">info</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              data-test="pde-incident-button-create"
              type="submit"
              style={{
                backgroundColor: '#3B82F6',
                color: '#FFFFFF',
                fontSize: '13px',
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Create Incident
            </button>
            <button
              data-test="pde-incident-button-cancel"
              type="button"
              onClick={handleCancel}
              style={{
                backgroundColor: 'transparent',
                color: '#6B7280',
                fontSize: '13px',
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #E5E7EB',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {incidents.length === 0 ? (
        <p style={{ fontSize: '13px', color: '#9CA3AF', fontStyle: 'italic' }}>No incidents recorded</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {incidents.map(incident => {
            const sevStyle = SEVERITY_STYLES[incident.severity];
            return (
              <div
                key={incident.id}
                data-test="pde-incident-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    backgroundColor: sevStyle.bg,
                    color: sevStyle.color,
                    fontSize: '12px',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    flexShrink: 0,
                  }}
                >
                  {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
                </span>
                <span
                  style={{
                    fontSize: '14px',
                    flex: 1,
                    textDecoration: incident.status === 'resolved' ? 'line-through' : 'none',
                  }}
                >
                  {incident.title}
                </span>
                <span
                  style={{
                    backgroundColor: STATUS_BG[incident.status],
                    color: '#FFFFFF',
                    fontSize: '12px',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    flexShrink: 0,
                  }}
                >
                  {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                </span>
                {incident.status !== 'resolved' && (
                  <button
                    data-test="pde-incident-button-resolve"
                    onClick={() => onResolveIncident(incident.id)}
                    style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid #22C55E',
                      color: '#22C55E',
                      backgroundColor: 'transparent',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Resolve
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
