import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { useHealthMonitor } from './hooks/useHealthMonitor';
import type { Service } from './types';

vi.mock('./hooks/useHealthMonitor');

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 'svc-1',
    name: 'My API',
    url: 'https://example.com',
    status: 'up',
    lastChecked: Date.now(),
    responseTime: 50,
    ...overrides,
  };
}

function mockHook(overrides = {}) {
  vi.mocked(useHealthMonitor).mockReturnValue({
    services: [],
    history: {},
    addService: vi.fn(),
    removeService: vi.fn(),
    checkService: vi.fn(),
    checkAll: vi.fn(),
    ...overrides,
  });
}

beforeEach(() => {
  mockHook();
});

describe('App – empty state', () => {
  it('shows empty state heading', () => {
    render(<App />);
    expect(screen.getByText(/no services yet/i)).toBeInTheDocument();
  });

  it('opens add modal from empty state button', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /add your first service/i }));
    expect(screen.getByPlaceholderText('My API')).toBeInTheDocument();
  });
});

describe('App – with services', () => {
  it('renders service cards', () => {
    mockHook({ services: [makeService()] });
    render(<App />);
    expect(screen.getByText('My API')).toBeInTheDocument();
  });

  it('opens add modal from header button', async () => {
    mockHook({ services: [makeService()] });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /^\+ add service$/i }));
    expect(screen.getByPlaceholderText('My API')).toBeInTheDocument();
  });

  it('closes modal when cancelled', async () => {
    mockHook({ services: [makeService()] });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /^\+ add service$/i }));
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.queryByPlaceholderText('My API')).not.toBeInTheDocument();
  });

  it('calls addService and closes modal on submit', async () => {
    const addService = vi.fn();
    mockHook({ services: [makeService()], addService });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /^\+ add service$/i }));
    await userEvent.type(screen.getByPlaceholderText('My API'), 'New');
    await userEvent.type(screen.getByPlaceholderText('https://example.com'), 'https://new.com');
    await userEvent.click(screen.getByRole('button', { name: /^add service$/i }));
    expect(addService).toHaveBeenCalledWith('New', 'https://new.com');
    expect(screen.queryByPlaceholderText('My API')).not.toBeInTheDocument();
  });
});

describe('App – history drawer', () => {
  it('opens history panel when no history exists for service', async () => {
    // history key absent — exercises the `?? []` fallback in App
    mockHook({ services: [makeService()], history: {} });
    render(<App />);
    await userEvent.click(screen.getByText('My API'));
    expect(screen.getByText('No checks yet.')).toBeInTheDocument();
  });

  it('opens history panel when a service card is clicked', async () => {
    mockHook({ services: [makeService()], history: { 'svc-1': [] } });
    render(<App />);
    await userEvent.click(screen.getByText('My API'));
    expect(screen.getByText('No checks yet.')).toBeInTheDocument();
  });

  it('closes history panel when the same card is clicked again', async () => {
    mockHook({ services: [makeService()], history: { 'svc-1': [] } });
    render(<App />);
    await userEvent.click(screen.getByText('My API'));
    expect(screen.getByText('No checks yet.')).toBeInTheDocument();
    await userEvent.click(screen.getAllByText('My API')[0]);
    expect(screen.queryByText('No checks yet.')).not.toBeInTheDocument();
  });

  it('closes history panel via close button inside panel', async () => {
    mockHook({ services: [makeService()], history: { 'svc-1': [] } });
    render(<App />);
    await userEvent.click(screen.getByText('My API'));
    await userEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(screen.queryByText('No checks yet.')).not.toBeInTheDocument();
  });
});

describe('App – service actions', () => {
  it('calls removeService when remove is clicked', async () => {
    const removeService = vi.fn();
    mockHook({ services: [makeService()], removeService });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /remove/i }));
    expect(removeService).toHaveBeenCalledWith('svc-1');
  });

  it('calls checkService when check now is clicked', async () => {
    const checkService = vi.fn();
    mockHook({ services: [makeService()], checkService });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /check now/i }));
    expect(checkService).toHaveBeenCalledWith('svc-1');
  });

  it('calls checkAll when refresh all is clicked', async () => {
    const checkAll = vi.fn();
    mockHook({ services: [makeService()], checkAll });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /refresh all/i }));
    expect(checkAll).toHaveBeenCalledOnce();
  });
});
