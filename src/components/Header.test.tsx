import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from './Header';
import type { Service } from '../types';

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: '1',
    name: 'Test',
    url: 'https://example.com',
    status: 'up',
    lastChecked: null,
    responseTime: null,
    ...overrides,
  };
}

describe('Header', () => {
  it('renders brand name', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} onAddService={vi.fn()} />);
    expect(screen.getByText('Health Monitor')).toBeInTheDocument();
  });

  it('shows no stats or refresh button when no services', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} onAddService={vi.fn()} />);
    expect(screen.queryByText(/up/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /refresh all/i })).not.toBeInTheDocument();
  });

  it('shows up/down counts when services exist', () => {
    const services = [makeService({ status: 'up' }), makeService({ id: '2', status: 'down' })];
    render(<Header services={services} onCheckAll={vi.fn()} onAddService={vi.fn()} />);
    expect(screen.getByText('1 up')).toBeInTheDocument();
    expect(screen.getByText('1 down')).toBeInTheDocument();
  });

  it('shows pending count when services are pending', () => {
    const services = [makeService({ status: 'pending' })];
    render(<Header services={services} onCheckAll={vi.fn()} onAddService={vi.fn()} />);
    expect(screen.getByText(/checking/i)).toBeInTheDocument();
  });

  it('hides pending stat when no services are pending', () => {
    const services = [makeService({ status: 'up' })];
    render(<Header services={services} onCheckAll={vi.fn()} onAddService={vi.fn()} />);
    expect(screen.queryByText(/checking/i)).not.toBeInTheDocument();
  });

  it('shows refresh all button when services exist', () => {
    render(<Header services={[makeService()]} onCheckAll={vi.fn()} onAddService={vi.fn()} />);
    expect(screen.getByRole('button', { name: /refresh all/i })).toBeInTheDocument();
  });

  it('calls onCheckAll when refresh all is clicked', async () => {
    const onCheckAll = vi.fn();
    render(<Header services={[makeService()]} onCheckAll={onCheckAll} onAddService={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /refresh all/i }));
    expect(onCheckAll).toHaveBeenCalledOnce();
  });

  it('calls onAddService when add service is clicked', async () => {
    const onAddService = vi.fn();
    render(<Header services={[]} onCheckAll={vi.fn()} onAddService={onAddService} />);
    await userEvent.click(screen.getByRole('button', { name: /add service/i }));
    expect(onAddService).toHaveBeenCalledOnce();
  });
});
