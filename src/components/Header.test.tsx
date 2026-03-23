import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from './Header';
import type { Service } from '../types';

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: '1',
    name: 'Test',
    url: 'https://example.com',
    status: 'healthy',
    lastCheckedAt: null,
    createdAt: new Date(),
    ...overrides,
  };
}

describe('Header', () => {
  it('renders the app title', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} isCheckingAll={false} />);
    expect(screen.getByText('PDE Service Monitor')).toBeInTheDocument();
  });

  it('shows service count badge', () => {
    render(<Header services={[makeService(), makeService({ id: '2' })]} onCheckAll={vi.fn()} isCheckingAll={false} />);
    expect(screen.getByText('2 services')).toBeInTheDocument();
  });

  it('shows 0 services when empty', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} isCheckingAll={false} />);
    expect(screen.getByText('0 services')).toBeInTheDocument();
  });

  it('renders Check All button', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} isCheckingAll={false} />);
    expect(screen.getByRole('button', { name: 'Check All' })).toBeInTheDocument();
  });

  it('calls onCheckAll when Check All is clicked', async () => {
    const onCheckAll = vi.fn();
    render(<Header services={[]} onCheckAll={onCheckAll} isCheckingAll={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Check All' }));
    expect(onCheckAll).toHaveBeenCalledOnce();
  });

  it('disables Check All button when isCheckingAll is true', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} isCheckingAll={true} />);
    expect(screen.getByRole('button', { name: 'Check All' })).toBeDisabled();
  });

  it('enables Check All button when isCheckingAll is false', () => {
    render(<Header services={[]} onCheckAll={vi.fn()} isCheckingAll={false} />);
    expect(screen.getByRole('button', { name: 'Check All' })).not.toBeDisabled();
  });
});
