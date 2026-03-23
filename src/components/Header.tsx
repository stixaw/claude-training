import type { Service } from '../types';

interface HeaderProps {
  services: Service[];
  onCheckAll: () => void;
  isCheckingAll: boolean;
}

export function Header({ services, onCheckAll, isCheckingAll }: HeaderProps) {
  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '64px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        zIndex: 100,
      }}
    >
      <span data-test="pde-header-text-title" style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827' }}>
        PDE Service Monitor
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span
          data-test="pde-header-badge-service-count"
          style={{
            backgroundColor: '#F3F4F6',
            color: '#374151',
            borderRadius: '9999px',
            padding: '4px 12px',
            fontSize: '14px',
          }}
        >
          {services.length} services
        </span>
        <button
          data-test="pde-header-button-check-all"
          onClick={onCheckAll}
          disabled={isCheckingAll}
          style={{
            backgroundColor: isCheckingAll ? '#93C5FD' : '#3B82F6',
            color: '#FFFFFF',
            fontSize: '14px',
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            cursor: isCheckingAll ? 'not-allowed' : 'pointer',
          }}
        >
          Check All
        </button>
      </div>
    </header>
  );
}
