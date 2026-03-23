import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ServiceCard } from './ServiceCard';
import type { Service, HealthCheck, Incident } from '../types';

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 'svc-1',
    name: 'My Service',
    url: 'https://example.com',
    status: 'unknown',
    lastCheckedAt: null,
    createdAt: new Date('2024-01-01'),
    ...overrides,
  };
}

function makeCheck(overrides: Partial<HealthCheck> = {}): HealthCheck {
  return {
    id: 'chk-1',
    serviceId: 'svc-1',
    status: 'healthy',
    responseTime: 100,
    checkedAt: new Date('2024-01-01T10:00:00'),
    ...overrides,
  };
}

function makeIncident(overrides: Partial<Incident> = {}): Incident {
  return {
    id: 'inc-1',
    serviceId: 'svc-1',
    title: 'Something broke',
    severity: 'warning',
    status: 'open',
    createdAt: new Date('2024-01-01'),
    resolvedAt: null,
    ...overrides,
  };
}

const defaultProps = {
  service: makeService(),
  healthChecks: [],
  incidents: [],
  isChecking: false,
  isExpanded: false,
  onToggleExpand: vi.fn(),
  onRunCheck: vi.fn(),
  onDelete: vi.fn(),
  onAddIncident: vi.fn(),
  onResolveIncident: vi.fn(),
};

describe('ServiceCard – collapsed', () => {
  it('renders service name and url', () => {
    render(<ServiceCard {...defaultProps} />);
    expect(screen.getByText('My Service')).toBeInTheDocument();
    expect(screen.getByText('https://example.com')).toBeInTheDocument();
  });

  it('shows status text', () => {
    render(<ServiceCard {...defaultProps} service={makeService({ status: 'healthy' })} />);
    expect(screen.getByText('healthy')).toBeInTheDocument();
  });

  it('shows each status value', () => {
    for (const status of ['healthy', 'degraded', 'down', 'unknown'] as const) {
      const { unmount } = render(<ServiceCard {...defaultProps} service={makeService({ status })} />);
      expect(screen.getByText(status)).toBeInTheDocument();
      unmount();
    }
  });

  it('shows "Never checked" when lastCheckedAt is null', () => {
    render(<ServiceCard {...defaultProps} service={makeService({ lastCheckedAt: null })} />);
    expect(screen.getByText(/Never checked/)).toBeInTheDocument();
  });

  it('shows relative time when lastCheckedAt is set', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T10:05:00'));
    render(<ServiceCard {...defaultProps} service={makeService({ lastCheckedAt: new Date('2024-01-01T10:00:00') })} />);
    expect(screen.getByText(/Checked 5m ago/)).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('shows response time from most recent health check', () => {
    render(<ServiceCard {...defaultProps} healthChecks={[makeCheck({ responseTime: 250 })]} />);
    expect(screen.getByText(/250ms/)).toBeInTheDocument();
  });

  it('omits response time when no checks exist', () => {
    render(<ServiceCard {...defaultProps} healthChecks={[]} />);
    expect(screen.queryByText(/ms/)).not.toBeInTheDocument();
  });

  it('shows most recent check response time when older check comes first', () => {
    const checks = [
      makeCheck({ id: 'old', responseTime: 50, checkedAt: new Date('2024-01-01T09:00:00') }),
      makeCheck({ id: 'new', responseTime: 999, checkedAt: new Date('2024-01-01T10:00:00') }),
    ];
    render(<ServiceCard {...defaultProps} healthChecks={checks} />);
    expect(screen.getByText(/999ms/)).toBeInTheDocument();
  });

  it('shows most recent check response time when newer check comes first', () => {
    const checks = [
      makeCheck({ id: 'new', responseTime: 999, checkedAt: new Date('2024-01-01T10:00:00') }),
      makeCheck({ id: 'old', responseTime: 50, checkedAt: new Date('2024-01-01T09:00:00') }),
    ];
    render(<ServiceCard {...defaultProps} healthChecks={checks} />);
    expect(screen.getByText(/999ms/)).toBeInTheDocument();
  });

  it('shows collapsed chevron ▶ when not expanded', () => {
    render(<ServiceCard {...defaultProps} isExpanded={false} />);
    expect(screen.getByText('▶')).toBeInTheDocument();
  });

  it('shows expanded chevron ▼ when expanded', () => {
    render(<ServiceCard {...defaultProps} isExpanded={true} />);
    expect(screen.getByText('▼')).toBeInTheDocument();
  });

  it('shows Run Check button when not checking', () => {
    render(<ServiceCard {...defaultProps} isChecking={false} />);
    expect(screen.getByRole('button', { name: 'Run Check' })).toBeInTheDocument();
  });

  it('shows Checking... button when isChecking', () => {
    render(<ServiceCard {...defaultProps} isChecking={true} />);
    expect(screen.getByRole('button', { name: 'Checking...' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Checking...' })).toBeDisabled();
  });

  it('calls onToggleExpand when card body is clicked', async () => {
    const onToggleExpand = vi.fn();
    render(<ServiceCard {...defaultProps} onToggleExpand={onToggleExpand} />);
    await userEvent.click(screen.getByText('My Service'));
    expect(onToggleExpand).toHaveBeenCalledOnce();
  });

  it('calls onRunCheck when Run Check is clicked without triggering onToggleExpand', async () => {
    const onRunCheck = vi.fn();
    const onToggleExpand = vi.fn();
    render(<ServiceCard {...defaultProps} onRunCheck={onRunCheck} onToggleExpand={onToggleExpand} />);
    await userEvent.click(screen.getByRole('button', { name: 'Run Check' }));
    expect(onRunCheck).toHaveBeenCalledOnce();
    expect(onToggleExpand).not.toHaveBeenCalled();
  });
});

describe('ServiceCard – expanded', () => {
  it('shows Delete Service button when expanded', () => {
    render(<ServiceCard {...defaultProps} isExpanded={true} />);
    expect(screen.getByRole('button', { name: 'Delete Service' })).toBeInTheDocument();
  });

  it('calls onDelete when Delete Service is clicked', async () => {
    const onDelete = vi.fn();
    render(<ServiceCard {...defaultProps} isExpanded={true} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete Service' }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('shows incidents section when expanded', () => {
    render(<ServiceCard {...defaultProps} isExpanded={true} incidents={[makeIncident()]} />);
    expect(screen.getByText('Something broke')).toBeInTheDocument();
  });

  it('shows health check timeline when expanded', () => {
    render(<ServiceCard {...defaultProps} isExpanded={true} />);
    expect(screen.getByText('Recent Checks')).toBeInTheDocument();
  });

  it('does not show expanded content when collapsed', () => {
    render(<ServiceCard {...defaultProps} isExpanded={false} />);
    expect(screen.queryByRole('button', { name: 'Delete Service' })).not.toBeInTheDocument();
  });
});
