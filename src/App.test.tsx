import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as healthCheckModule from './utils/healthCheck';

vi.mock('./utils/healthCheck');

const mockPerformHealthCheck = vi.mocked(healthCheckModule.performHealthCheck);

beforeEach(() => {
  mockPerformHealthCheck.mockClear();
  mockPerformHealthCheck.mockResolvedValue({ status: 'healthy', responseTime: 100 });
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App – initial state', () => {
  it('renders the header title', () => {
    render(<App />);
    expect(screen.getByText('PDE Service Monitor')).toBeInTheDocument();
  });

  it('renders all 6 pre-configured services', () => {
    render(<App />);
    expect(screen.getByText('PDE Documents Service')).toBeInTheDocument();
    expect(screen.getByText('PDE Providers Service Next')).toBeInTheDocument();
    expect(screen.getByText('PDE Identity Service Next')).toBeInTheDocument();
    expect(screen.getByText('PDE Job Recommendation Service')).toBeInTheDocument();
    expect(screen.getByText('CHG Work Schedule Service')).toBeInTheDocument();
    expect(screen.getByText('PDE Availability Service')).toBeInTheDocument();
  });

  it('shows 6 services in the header badge', () => {
    render(<App />);
    expect(screen.getByText('6 services')).toBeInTheDocument();
  });

  it('shows status summary bar with Unknown count', () => {
    render(<App />);
    expect(screen.getByText(/Unknown/)).toBeInTheDocument();
  });

  it('renders the Add Service form', () => {
    render(<App />);
    expect(screen.getByPlaceholderText('Service name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Health endpoint URL')).toBeInTheDocument();
  });
});

describe('App – ADD_SERVICE', () => {
  it('adds a new service to the list', async () => {
    render(<App />);
    await userEvent.type(screen.getByPlaceholderText('Service name'), 'New API');
    await userEvent.type(screen.getByPlaceholderText('Health endpoint URL'), 'https://new.example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Add Service' }));
    expect(screen.getByText('New API')).toBeInTheDocument();
    expect(screen.getByText('7 services')).toBeInTheDocument();
  });
});

describe('App – DELETE_SERVICE', () => {
  it('removes a service when delete is confirmed', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    await userEvent.click(screen.getByRole('button', { name: 'Delete Service' }));
    expect(window.confirm).toHaveBeenCalledWith(
      'Delete PDE Documents Service? This will remove all health check history and incidents.'
    );
    expect(screen.queryByText('PDE Documents Service')).not.toBeInTheDocument();
    expect(screen.getByText('5 services')).toBeInTheDocument();
  });

  it('does not remove a service when delete is cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    await userEvent.click(screen.getByRole('button', { name: 'Delete Service' }));
    expect(screen.getByText('PDE Documents Service')).toBeInTheDocument();
  });

  it('shows empty state after deleting all services', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<App />);
    const serviceNames = [
      'PDE Documents Service',
      'PDE Providers Service Next',
      'PDE Identity Service Next',
      'PDE Job Recommendation Service',
      'CHG Work Schedule Service',
      'PDE Availability Service',
    ];
    for (const name of serviceNames) {
      await userEvent.click(screen.getByText(name));
      await userEvent.click(screen.getByRole('button', { name: 'Delete Service' }));
    }
    expect(screen.getByText('No services monitored')).toBeInTheDocument();
  });
});

describe('App – ADD_HEALTH_CHECK and UPDATE_SERVICE_STATUS', () => {
  it('runs a health check when Run Check is clicked', async () => {
    render(<App />);
    const buttons = screen.getAllByRole('button', { name: 'Run Check' });
    await userEvent.click(buttons[0]);
    await waitFor(() => {
      expect(mockPerformHealthCheck).toHaveBeenCalledOnce();
    });
  });

  it('updates service status to down after a failed check', async () => {
    mockPerformHealthCheck.mockResolvedValue({ status: 'down', responseTime: 5000 });
    render(<App />);
    const buttons = screen.getAllByRole('button', { name: 'Run Check' });
    await userEvent.click(buttons[0]);
    await waitFor(() => {
      expect(screen.getAllByText('down').length).toBeGreaterThan(0);
    });
  });

  it('updates service status to degraded after a slow check', async () => {
    mockPerformHealthCheck.mockResolvedValue({ status: 'degraded', responseTime: 1500 });
    render(<App />);
    const buttons = screen.getAllByRole('button', { name: 'Run Check' });
    await userEvent.click(buttons[0]);
    await waitFor(() => {
      expect(screen.getAllByText('degraded').length).toBeGreaterThan(0);
    });
  });

  it('shows response time in timeline after a check', async () => {
    mockPerformHealthCheck.mockResolvedValue({ status: 'healthy', responseTime: 42 });
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    const buttons = screen.getAllByRole('button', { name: 'Run Check' });
    await userEvent.click(buttons[0]);
    await waitFor(() => {
      expect(screen.getAllByText('42ms').length).toBeGreaterThan(0);
    });
  });
});

describe('App – Check All', () => {
  it('runs checks for all services sequentially when Check All is clicked', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Check All' }));
    await vi.runAllTimersAsync();
    await waitFor(() => {
      expect(mockPerformHealthCheck).toHaveBeenCalledTimes(6);
    });
    vi.useRealTimers();
  });
});

describe('App – expand/collapse', () => {
  it('expands a card when the card body is clicked', async () => {
    render(<App />);
    expect(screen.queryByText('Recent Checks')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('PDE Documents Service'));
    expect(screen.getByText('Recent Checks')).toBeInTheDocument();
  });

  it('collapses an expanded card when clicked again', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    expect(screen.getByText('Recent Checks')).toBeInTheDocument();
    await userEvent.click(screen.getByText('PDE Documents Service'));
    expect(screen.queryByText('Recent Checks')).not.toBeInTheDocument();
  });
});

describe('App – ADD_INCIDENT', () => {
  it('adds an incident to a service', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'DB is slow');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    expect(screen.getByText('DB is slow')).toBeInTheDocument();
  });
});

describe('App – RESOLVE_INCIDENT', () => {
  it('resolves an incident', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'DB is slow');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    await userEvent.click(screen.getByRole('button', { name: 'Resolve' }));
    expect(screen.queryByRole('button', { name: 'Resolve' })).not.toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });

  it('only resolves the targeted incident when multiple incidents exist', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));

    // Add two incidents
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'First issue');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));

    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'Second issue');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));

    // Resolve only the first (top) one — incidents are newest-first, so First issue is second
    const resolveButtons = screen.getAllByRole('button', { name: 'Resolve' });
    await userEvent.click(resolveButtons[0]);

    // One resolved, one still open
    expect(screen.getAllByRole('button', { name: 'Resolve' })).toHaveLength(1);
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });
});

describe('App – DELETE_SERVICE cleans up health checks and incidents', () => {
  it('removes associated incidents when a service is deleted', async () => {
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    await userEvent.click(screen.getByRole('button', { name: 'Add Incident' }));
    await userEvent.type(screen.getByPlaceholderText('Incident title'), 'Test incident');
    await userEvent.click(screen.getByRole('button', { name: 'Create Incident' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete Service' }));
    expect(screen.queryByText('Test incident')).not.toBeInTheDocument();
  });

  it('removes associated health checks when a service is deleted', async () => {
    mockPerformHealthCheck.mockResolvedValue({ status: 'healthy', responseTime: 42 });
    render(<App />);
    await userEvent.click(screen.getByText('PDE Documents Service'));
    const buttons = screen.getAllByRole('button', { name: 'Run Check' });
    await userEvent.click(buttons[0]);
    await waitFor(() => expect(screen.getAllByText('42ms').length).toBeGreaterThan(0));
    await userEvent.click(screen.getByRole('button', { name: 'Delete Service' }));
    expect(screen.queryByText('42ms')).not.toBeInTheDocument();
  });
});
