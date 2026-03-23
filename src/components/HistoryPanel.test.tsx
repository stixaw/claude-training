import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HistoryPanel } from './HistoryPanel';
import type { Service, HealthCheckEntry } from '../types';

const service: Service = {
  id: 'svc-1',
  name: 'My API',
  url: 'https://example.com',
  status: 'up',
  lastChecked: null,
  responseTime: null,
};

function makeEntry(overrides: Partial<HealthCheckEntry> = {}): HealthCheckEntry {
  return {
    id: crypto.randomUUID(),
    serviceId: 'svc-1',
    timestamp: Date.now(),
    status: 'up',
    responseTime: 100,
    ...overrides,
  };
}

describe('HistoryPanel', () => {
  it('renders service name and url', () => {
    render(<HistoryPanel service={service} history={[]} onClose={vi.fn()} />);
    expect(screen.getByText('My API')).toBeInTheDocument();
    expect(screen.getByText('https://example.com')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const onClose = vi.fn();
    render(<HistoryPanel service={service} history={[]} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows "No checks yet." when history is empty', () => {
    render(<HistoryPanel service={service} history={[]} onClose={vi.fn()} />);
    expect(screen.getByText('No checks yet.')).toBeInTheDocument();
  });

  it('does not show uptime bar when history is empty', () => {
    render(<HistoryPanel service={service} history={[]} onClose={vi.fn()} />);
    expect(screen.queryByText('Uptime')).not.toBeInTheDocument();
  });

  it('shows uptime bar when history has entries', () => {
    render(<HistoryPanel service={service} history={[makeEntry()]} onClose={vi.fn()} />);
    expect(screen.getByText('Uptime')).toBeInTheDocument();
  });

  it('uses text-up class for 100% uptime', () => {
    const history = [makeEntry({ status: 'up' })];
    render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(screen.getByText('100%')).toHaveClass('text-up');
  });

  it('uses text-pending class for 80–99% uptime', () => {
    const history = [
      ...Array(8).fill(null).map(() => makeEntry({ status: 'up' })),
      makeEntry({ status: 'down' }),
      makeEntry({ status: 'down' }),
    ];
    render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(screen.getByText('80%')).toHaveClass('text-pending');
  });

  it('uses text-down class for below 80% uptime', () => {
    const history = [
      makeEntry({ status: 'up' }),
      ...Array(4).fill(null).map(() => makeEntry({ status: 'down' })),
    ];
    render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(screen.getByText('20%')).toHaveClass('text-down');
  });

  it('shows response time when present', () => {
    const history = [makeEntry({ responseTime: 42 })];
    render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(screen.getByText('42ms')).toBeInTheDocument();
  });

  it('hides response time when null', () => {
    const history = [makeEntry({ responseTime: null })];
    render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(screen.queryByText(/ms/)).not.toBeInTheDocument();
  });

  it('renders sparkline entries', () => {
    const history = [makeEntry({ status: 'up' }), makeEntry({ status: 'down' })];
    const { container } = render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(container.querySelectorAll('.spark--up')).toHaveLength(1);
    expect(container.querySelectorAll('.spark--down')).toHaveLength(1);
  });

  it('sparkline shows at most 40 entries', () => {
    const history = Array(50).fill(null).map(() => makeEntry());
    const { container } = render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    expect(container.querySelectorAll('.spark').length).toBeLessThanOrEqual(40);
  });

  it('renders history entries with formatted date and time', () => {
    const ts = new Date('2024-06-15T14:30:00').getTime();
    const history = [makeEntry({ timestamp: ts })];
    render(<HistoryPanel service={service} history={history} onClose={vi.fn()} />);
    const expectedDate = new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
    expect(screen.getByText(expectedDate)).toBeInTheDocument();
  });
});
