import { render, screen } from '@testing-library/react';
import type { Service } from '../types';
import { StatusSummaryBar } from './StatusSummaryBar';

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: crypto.randomUUID(),
    name: 'Test Service',
    url: 'http://example.com',
    status: 'healthy',
    lastCheckedAt: null,
    createdAt: new Date('2024-01-01T00:00:00'),
    ...overrides,
  };
}

describe('StatusSummaryBar', () => {
  it('renders nothing when no services are provided', () => {
    const { container } = render(<StatusSummaryBar services={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('shows "All systems operational" when all services are healthy', () => {
    const services = [
      makeService({ status: 'healthy' }),
      makeService({ status: 'healthy' }),
    ];
    render(<StatusSummaryBar services={services} />);
    expect(screen.getByText('✓ All systems operational')).toBeInTheDocument();
  });

  it('does not show pills when all services are healthy', () => {
    const services = [makeService({ status: 'healthy' })];
    render(<StatusSummaryBar services={services} />);
    expect(screen.queryByText(/Healthy:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Degraded:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Down:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknown:/)).not.toBeInTheDocument();
  });

  it('shows only the Healthy and Down pills when counts > 0, hides others', () => {
    const services = [
      makeService({ status: 'healthy' }),
      makeService({ status: 'healthy' }),
      makeService({ status: 'down' }),
    ];
    render(<StatusSummaryBar services={services} />);
    expect(screen.getByText('Healthy: 2')).toBeInTheDocument();
    expect(screen.getByText('Down: 1')).toBeInTheDocument();
    expect(screen.queryByText(/Degraded:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknown:/)).not.toBeInTheDocument();
  });

  it('shows only the Degraded pill when only degraded services exist', () => {
    const services = [
      makeService({ status: 'degraded' }),
      makeService({ status: 'degraded' }),
    ];
    render(<StatusSummaryBar services={services} />);
    expect(screen.getByText('Degraded: 2')).toBeInTheDocument();
    expect(screen.queryByText(/Healthy:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Down:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Unknown:/)).not.toBeInTheDocument();
  });

  it('shows only the Unknown pill when only unknown services exist', () => {
    const services = [makeService({ status: 'unknown' })];
    render(<StatusSummaryBar services={services} />);
    expect(screen.getByText('Unknown: 1')).toBeInTheDocument();
    expect(screen.queryByText(/Healthy:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Degraded:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Down:/)).not.toBeInTheDocument();
  });

  it('shows all four pills when all statuses are present', () => {
    const services = [
      makeService({ status: 'healthy' }),
      makeService({ status: 'degraded' }),
      makeService({ status: 'down' }),
      makeService({ status: 'unknown' }),
    ];
    render(<StatusSummaryBar services={services} />);
    expect(screen.getByText('Healthy: 1')).toBeInTheDocument();
    expect(screen.getByText('Degraded: 1')).toBeInTheDocument();
    expect(screen.getByText('Down: 1')).toBeInTheDocument();
    expect(screen.getByText('Unknown: 1')).toBeInTheDocument();
  });

  it('does not show "All systems operational" when services are mixed', () => {
    const services = [
      makeService({ status: 'healthy' }),
      makeService({ status: 'down' }),
    ];
    render(<StatusSummaryBar services={services} />);
    expect(screen.queryByText('✓ All systems operational')).not.toBeInTheDocument();
  });
});
