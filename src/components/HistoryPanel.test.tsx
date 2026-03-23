import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IncidentList } from './IncidentList';
import type { Incident } from '../types';

function makeIncident(overrides: Partial<Incident> = {}): Incident {
  return {
    id: crypto.randomUUID(),
    serviceId: 'svc-1',
    title: 'Test incident',
    severity: 'warning',
    status: 'open',
    createdAt: new Date('2024-01-01'),
    resolvedAt: null,
    ...overrides,
  };
}

describe('IncidentList', () => {
  it('shows "No incidents recorded" when list is empty', () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByText('No incidents recorded')).toBeInTheDocument();
  });

  it('renders the Add Incident button', () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Add Incident' })).toBeInTheDocument();
  });

  it('toggles form open when Add Incident is clicked', async () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    expect(screen.getByPlaceholderText('Incident title')).toBeInTheDocument();
  });

  it('shows Create Incident and Cancel buttons in form', async () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    expect(screen.getByRole('button', { name: 'Create Incident' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('shows title error when submitting empty title', async () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    expect(screen.getByText('Title is required')).toBeInTheDocument();
  });

  it('clears title error when user types in title field', async () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    expect(screen.getByText('Title is required')).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'x');
    expect(screen.queryByText('Title is required')).not.toBeInTheDocument();
  });

  it('calls onAddIncident and closes form on valid submit', async () => {
    const onAddIncident = vi.fn();
    render(<IncidentList incidents={[]} onAddIncident={onAddIncident} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'DB down');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    expect(onAddIncident).toHaveBeenCalledWith('DB down', 'warning');
    expect(screen.queryByPlaceholderText('Incident title')).not.toBeInTheDocument();
  });

  it('allows selecting severity before submitting', async () => {
    const onAddIncident = vi.fn();
    render(<IncidentList incidents={[]} onAddIncident={onAddIncident} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.selectOptions(screen.getByRole('combobox'), 'critical');
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'Major outage');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    expect(onAddIncident).toHaveBeenCalledWith('Major outage', 'critical');
  });

  it('closes form when Cancel is clicked', async () => {
    render(<IncidentList incidents={[]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByPlaceholderText('Incident title')).not.toBeInTheDocument();
  });

  it('renders incident title and severity badge', () => {
    const incident = makeIncident({ title: 'DB down', severity: 'critical' });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByText('DB down')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it('renders warning and info severity badges', () => {
    const warning = makeIncident({ id: '1', severity: 'warning' });
    const info = makeIncident({ id: '2', severity: 'info' });
    render(<IncidentList incidents={[warning, info]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('Info')).toBeInTheDocument();
  });

  it('renders status badge', () => {
    const incident = makeIncident({ status: 'investigating' });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByText('Investigating')).toBeInTheDocument();
  });

  it('renders resolved status badge', () => {
    const incident = makeIncident({ status: 'resolved', resolvedAt: new Date() });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });

  it('shows Resolve button for open incidents', () => {
    const incident = makeIncident({ status: 'open' });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Resolve' })).toBeInTheDocument();
  });

  it('hides Resolve button for resolved incidents', () => {
    const incident = makeIncident({ status: 'resolved', resolvedAt: new Date() });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Resolve' })).not.toBeInTheDocument();
  });

  it('calls onResolveIncident when Resolve is clicked', async () => {
    const onResolveIncident = vi.fn();
    const incident = makeIncident({ id: 'inc-1', status: 'open' });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={onResolveIncident} />);
    await userEvent.click(screen.getByRole('button', { name: 'Resolve' }));
    expect(onResolveIncident).toHaveBeenCalledWith('inc-1');
  });

  it('applies line-through style for resolved incident title', () => {
    const incident = makeIncident({ status: 'resolved', resolvedAt: new Date() });
    render(<IncidentList incidents={[incident]} onAddIncident={vi.fn()} onResolveIncident={vi.fn()} />);
    const title = screen.getByText('Test incident');
    expect(title).toHaveStyle({ textDecoration: 'line-through' });
  });
});
