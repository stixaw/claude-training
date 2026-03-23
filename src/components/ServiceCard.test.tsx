import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ServiceCard } from './ServiceCard';
import type { Service } from '../types';

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 'svc-1',
    name: 'My Service',
    url: 'https://example.com',
    status: 'up',
    lastChecked: null,
    responseTime: null,
    ...overrides,
  };
}

describe('ServiceCard', () => {
  it('renders name and url', () => {
    render(<ServiceCard service={makeService()} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('My Service')).toBeInTheDocument();
    expect(screen.getByText('https://example.com')).toBeInTheDocument();
  });

  it('shows "up" badge for up status', () => {
    render(<ServiceCard service={makeService({ status: 'up' })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('up')).toBeInTheDocument();
  });

  it('shows "down" badge for down status', () => {
    render(<ServiceCard service={makeService({ status: 'down' })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('down')).toBeInTheDocument();
  });

  it('shows "···" badge for pending status', () => {
    render(<ServiceCard service={makeService({ status: 'pending' })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('···')).toBeInTheDocument();
  });

  it('shows "Never" when lastChecked is null', () => {
    render(<ServiceCard service={makeService({ lastChecked: null })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('Never')).toBeInTheDocument();
  });

  it('shows seconds ago for recent check', () => {
    const ts = Date.now() - 10_000;
    render(<ServiceCard service={makeService({ lastChecked: ts })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('10s ago')).toBeInTheDocument();
  });

  it('shows minutes ago for check within the last hour', () => {
    const ts = Date.now() - 5 * 60_000;
    render(<ServiceCard service={makeService({ lastChecked: ts })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('5m ago')).toBeInTheDocument();
  });

  it('shows locale time for check older than 1 hour', () => {
    const ts = Date.now() - 2 * 3_600_000;
    render(<ServiceCard service={makeService({ lastChecked: ts })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    const expected = new Date(ts).toLocaleTimeString();
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('shows response time when provided', () => {
    render(<ServiceCard service={makeService({ responseTime: 123 })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.getByText('123ms')).toBeInTheDocument();
  });

  it('hides response time when null', () => {
    render(<ServiceCard service={makeService({ responseTime: null })} onSelect={vi.fn()} onRemove={vi.fn()} onCheck={vi.fn()} />);
    expect(screen.queryByText(/ms/)).not.toBeInTheDocument();
  });

  it('calls onSelect when card is clicked', async () => {
    const onSelect = vi.fn();
    render(<ServiceCard service={makeService()} onSelect={onSelect} onRemove={vi.fn()} onCheck={vi.fn()} />);
    await userEvent.click(screen.getByText('My Service'));
    expect(onSelect).toHaveBeenCalledWith('svc-1');
  });

  it('calls onCheck when "Check now" is clicked without bubbling to onSelect', async () => {
    const onCheck = vi.fn();
    const onSelect = vi.fn();
    render(<ServiceCard service={makeService()} onSelect={onSelect} onRemove={vi.fn()} onCheck={onCheck} />);
    await userEvent.click(screen.getByRole('button', { name: /check now/i }));
    expect(onCheck).toHaveBeenCalledWith('svc-1');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('calls onRemove when "Remove" is clicked without bubbling to onSelect', async () => {
    const onRemove = vi.fn();
    const onSelect = vi.fn();
    render(<ServiceCard service={makeService()} onSelect={onSelect} onRemove={onRemove} onCheck={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(onRemove).toHaveBeenCalledWith('svc-1');
    expect(onSelect).not.toHaveBeenCalled();
  });
});
