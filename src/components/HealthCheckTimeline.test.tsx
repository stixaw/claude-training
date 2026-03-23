import { render, screen } from '@testing-library/react';
import type { HealthCheck } from '../types';
import { HealthCheckTimeline } from './HealthCheckTimeline';

function makeCheck(overrides: Partial<HealthCheck> = {}): HealthCheck {
  return {
    id: crypto.randomUUID(),
    serviceId: 'svc-1',
    status: 'healthy',
    responseTime: 100,
    checkedAt: new Date('2024-01-01T10:00:00'),
    ...overrides,
  };
}

describe('HealthCheckTimeline', () => {
  it('shows the empty state message when no checks are provided', () => {
    render(<HealthCheckTimeline healthChecks={[]} />);
    expect(
      screen.getByText('No health checks yet — run your first check')
    ).toBeInTheDocument();
  });

  it('renders "Recent Checks" heading always', () => {
    render(<HealthCheckTimeline healthChecks={[]} />);
    expect(screen.getByText('Recent Checks')).toBeInTheDocument();
  });

  it('renders a single check with status, response time, and timestamp', () => {
    const check = makeCheck({
      status: 'healthy',
      responseTime: 250,
      checkedAt: new Date(2024, 0, 1, 10, 5, 30), // 10:05:30 local
    });
    render(<HealthCheckTimeline healthChecks={[check]} />);

    expect(screen.getByText('healthy')).toBeInTheDocument();
    expect(screen.getByText('250ms')).toBeInTheDocument();
    expect(screen.getByText('10:05:30')).toBeInTheDocument();
  });

  it('displays checks newest first', () => {
    const older = makeCheck({
      checkedAt: new Date('2024-01-01T08:00:00'),
      responseTime: 111,
    });
    const newer = makeCheck({
      checkedAt: new Date('2024-01-01T09:00:00'),
      responseTime: 222,
    });

    render(<HealthCheckTimeline healthChecks={[older, newer]} />);

    const times = screen.getAllByText(/ms/);
    // newer check (222ms) should appear before older (111ms)
    expect(times[0].textContent).toBe('222ms');
    expect(times[1].textContent).toBe('111ms');
  });

  it('shows at most 10 checks when more than 10 are provided', () => {
    const checks = Array.from({ length: 15 }, (_, i) =>
      makeCheck({
        checkedAt: new Date(2024, 0, 1, 0, i, 0),
        responseTime: i * 10,
      })
    );

    render(<HealthCheckTimeline healthChecks={checks} />);

    // Each check row renders responseTime as "Xms"
    const responseItems = screen.getAllByText(/ms$/);
    expect(responseItems).toHaveLength(10);
  });

  it('renders a degraded check correctly', () => {
    const check = makeCheck({
      status: 'degraded',
      responseTime: 1500,
      checkedAt: new Date(2024, 0, 1, 14, 30, 0),
    });
    render(<HealthCheckTimeline healthChecks={[check]} />);

    expect(screen.getByText('degraded')).toBeInTheDocument();
    expect(screen.getByText('1500ms')).toBeInTheDocument();
  });

  it('renders a down check correctly', () => {
    const check = makeCheck({
      status: 'down',
      responseTime: 5000,
      checkedAt: new Date(2024, 0, 1, 23, 59, 59),
    });
    render(<HealthCheckTimeline healthChecks={[check]} />);

    expect(screen.getByText('down')).toBeInTheDocument();
    expect(screen.getByText('5000ms')).toBeInTheDocument();
    expect(screen.getByText('23:59:59')).toBeInTheDocument();
  });

  it('does not show the empty state message when checks are present', () => {
    render(<HealthCheckTimeline healthChecks={[makeCheck()]} />);
    expect(
      screen.queryByText('No health checks yet — run your first check')
    ).not.toBeInTheDocument();
  });
});
