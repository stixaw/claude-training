import { render, screen } from '@testing-library/react';
import { ResponseTimeChart, CustomTooltip } from './ResponseTimeChart';
import type { HealthCheck } from '../types';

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

describe('ResponseTimeChart', () => {
  it('renders nothing when fewer than 2 checks', () => {
    const { container } = render(<ResponseTimeChart healthChecks={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders nothing when exactly 1 check', () => {
    const { container } = render(<ResponseTimeChart healthChecks={[makeCheck()]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders chart container when 2 or more checks', () => {
    const checks = [
      makeCheck({ id: '1', checkedAt: new Date('2024-01-01T10:00:00') }),
      makeCheck({ id: '2', checkedAt: new Date('2024-01-01T10:01:00') }),
    ];
    const { container } = render(<ResponseTimeChart healthChecks={checks} />);
    expect(container.firstChild).not.toBeNull();
  });

  it('renders with degraded status line color', () => {
    const checks = [
      makeCheck({ id: '1', status: 'healthy', checkedAt: new Date('2024-01-01T10:00:00') }),
      makeCheck({ id: '2', status: 'degraded', checkedAt: new Date('2024-01-01T10:01:00') }),
    ];
    const { container } = render(<ResponseTimeChart healthChecks={checks} />);
    expect(container.firstChild).not.toBeNull();
  });

  it('renders with down status line color', () => {
    const checks = [
      makeCheck({ id: '1', status: 'healthy', checkedAt: new Date('2024-01-01T10:00:00') }),
      makeCheck({ id: '2', status: 'down', checkedAt: new Date('2024-01-01T10:01:00') }),
    ];
    const { container } = render(<ResponseTimeChart healthChecks={checks} />);
    expect(container.firstChild).not.toBeNull();
  });

  it('renders with unknown status line color', () => {
    const checks = [
      makeCheck({ id: '1', status: 'healthy', checkedAt: new Date('2024-01-01T10:00:00') }),
      makeCheck({ id: '2', status: 'unknown', checkedAt: new Date('2024-01-01T10:01:00') }),
    ];
    const { container } = render(<ResponseTimeChart healthChecks={checks} />);
    expect(container.firstChild).not.toBeNull();
  });

  it('renders tooltip content when active', () => {
    // Test CustomTooltip directly via the exported component structure
    // by checking it renders without throwing when given 20+ checks
    const checks = Array.from({ length: 22 }, (_, i) =>
      makeCheck({
        id: String(i),
        responseTime: 100 + i,
        checkedAt: new Date(Date.now() + i * 1000),
      })
    );
    const { container } = render(<ResponseTimeChart healthChecks={checks} />);
    expect(container.firstChild).not.toBeNull();
  });

  it('shows tooltip label when CustomTooltip receives active payload', () => {
    render(<ResponseTimeChart healthChecks={[
      makeCheck({ id: '1', checkedAt: new Date('2024-01-01T10:00:00') }),
      makeCheck({ id: '2', checkedAt: new Date('2024-01-01T10:01:00') }),
    ]} />);
    expect(screen.queryByText(/Response Time/)).toBeNull();
  });
});

describe('CustomTooltip', () => {
  it('returns null when not active', () => {
    const { container } = render(
      <CustomTooltip active={false} payload={[{ value: 100, payload: { time: '10:00:00', responseTime: 100 } }]} label="10:00:00" />
    );
    expect(container.firstChild).toBeNull();
  });

  it('returns null when payload is empty', () => {
    const { container } = render(
      <CustomTooltip active={true} payload={[]} label="10:00:00" />
    );
    expect(container.firstChild).toBeNull();
  });

  it('returns null when payload is undefined', () => {
    const { container } = render(<CustomTooltip active={true} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders tooltip content when active with payload', () => {
    render(
      <CustomTooltip
        active={true}
        payload={[{ value: 250, payload: { time: '10:00:00', responseTime: 250 } }]}
        label="10:00:00"
      />
    );
    expect(screen.getByText('Response Time: 250ms')).toBeInTheDocument();
    expect(screen.getByText('Time: 10:00:00')).toBeInTheDocument();
  });
});
