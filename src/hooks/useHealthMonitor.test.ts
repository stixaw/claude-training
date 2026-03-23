import { renderHook, act, waitFor } from '@testing-library/react';
import { useHealthMonitor } from './useHealthMonitor';

const STORAGE_KEY_SERVICES = 'healthmonitor_services';
const STORAGE_KEY_HISTORY = 'healthmonitor_history';

function makeService(overrides = {}) {
  return {
    id: 'svc-1',
    name: 'Test',
    url: 'https://example.com',
    status: 'up' as const,
    lastChecked: null,
    responseTime: null,
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
  global.fetch = vi.fn().mockResolvedValue(new Response());
});

// ── loadServices ─────────────────────────────────────────────────────────────

describe('loadServices', () => {
  it('returns empty array when localStorage is empty', () => {
    const { result } = renderHook(() => useHealthMonitor());
    expect(result.current.services).toEqual([]);
  });

  it('hydrates services from localStorage', () => {
    const stored = [makeService()];
    localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(stored));
    const { result } = renderHook(() => useHealthMonitor());
    expect(result.current.services[0].id).toBe('svc-1');
  });

  it('returns empty array when localStorage has invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY_SERVICES, 'bad-json{');
    const { result } = renderHook(() => useHealthMonitor());
    expect(result.current.services).toEqual([]);
  });
});

// ── loadHistory ───────────────────────────────────────────────────────────────

describe('loadHistory', () => {
  it('returns empty object when localStorage is empty', () => {
    const { result } = renderHook(() => useHealthMonitor());
    expect(result.current.history).toEqual({});
  });

  it('hydrates history from localStorage', () => {
    const entry = { id: 'e1', serviceId: 'svc-1', timestamp: 1000, status: 'up', responseTime: 42 };
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify({ 'svc-1': [entry] }));
    const { result } = renderHook(() => useHealthMonitor());
    expect(result.current.history['svc-1']).toHaveLength(1);
  });

  it('returns empty object when localStorage has invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY_HISTORY, 'bad{');
    const { result } = renderHook(() => useHealthMonitor());
    expect(result.current.history).toEqual({});
  });
});

// ── persistence ───────────────────────────────────────────────────────────────

describe('localStorage persistence', () => {
  it('persists services on change', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_SERVICES)!);
      expect(stored).toHaveLength(1);
    });
  });

  it('persists history on change', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY)!);
      expect(Object.keys(stored)).toHaveLength(1);
    });
  });
});

// ── addService ────────────────────────────────────────────────────────────────

describe('addService', () => {
  it('adds a service with pending status', () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('My API', 'https://api.com'));
    expect(result.current.services).toHaveLength(1);
    expect(result.current.services[0].name).toBe('My API');
    expect(result.current.services[0].url).toBe('https://api.com');
    expect(result.current.services[0].status).toBe('pending');
  });

  it('auto-checks a newly added service', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));
  });

  it('marks service down when fetch fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => expect(result.current.services[0].status).toBe('down'));
    expect(result.current.history[result.current.services[0].id][0].responseTime).toBeNull();
  });

  it('records response time on successful check', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));
    expect(result.current.services[0].responseTime).toBeGreaterThanOrEqual(0);
  });
});

// ── removeService ─────────────────────────────────────────────────────────────

describe('removeService', () => {
  it('removes the service and its history', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));

    const id = result.current.services[0].id;
    act(() => result.current.removeService(id));

    expect(result.current.services).toHaveLength(0);
    expect(result.current.history[id]).toBeUndefined();
  });
});

// ── checkService ──────────────────────────────────────────────────────────────

describe('checkService', () => {
  it('sets status to pending then up on success', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));

    // Manually trigger another check
    act(() => { result.current.checkService(result.current.services[0].id); });
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));
    expect(result.current.history[result.current.services[0].id].length).toBeGreaterThanOrEqual(1);
  });

  it('does nothing when service id is not found', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    // Call checkService with an ID not in the list (fresh hook, no services)
    await act(async () => {
      await result.current.checkService('ghost-id');
    });
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('skips concurrent check for the same service', async () => {
    let resolveFirst!: () => void;
    global.fetch = vi.fn().mockImplementationOnce(
      () => new Promise<Response>(res => { resolveFirst = () => res(new Response()); })
    ).mockResolvedValue(new Response());

    const { result } = renderHook(() => useHealthMonitor());

    // Add a service — initial check starts and hangs
    act(() => result.current.addService('A', 'https://a.com'));

    // Immediately try a second check while first is in progress
    act(() => { result.current.checkService(result.current.services[0].id); });

    // Only one fetch call made so far
    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Let the first check complete
    await act(async () => { resolveFirst(); });
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));
  });

  it('caps history at 50 entries', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    await waitFor(() => expect(result.current.services[0].status).toBe('up'));

    const id = result.current.services[0].id;
    // Run 55 checks
    for (let i = 0; i < 54; i++) {
      await act(async () => { await result.current.checkService(id); });
    }
    await waitFor(() => expect(result.current.history[id].length).toBeLessThanOrEqual(50));
  });
});

// ── checkAll ──────────────────────────────────────────────────────────────────

describe('checkAll', () => {
  it('checks every service', async () => {
    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));
    act(() => result.current.addService('B', 'https://b.com'));
    await waitFor(() => expect(result.current.services.every(s => s.status === 'up')).toBe(true));

    vi.mocked(global.fetch).mockClear();
    await act(async () => { result.current.checkAll(); });
    await waitFor(() => expect(vi.mocked(global.fetch).mock.calls.length).toBe(2));
  });
});

// ── polling interval ──────────────────────────────────────────────────────────

describe('polling', () => {
  it('re-checks all services every 30 seconds', async () => {
    vi.useFakeTimers();
    global.fetch = vi.fn().mockResolvedValue(new Response());

    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('A', 'https://a.com'));

    // Flush initial auto-check
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });

    vi.mocked(global.fetch).mockClear();

    // Advance past the 30s polling interval
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });

    expect(vi.mocked(global.fetch)).toHaveBeenCalledTimes(1);
  });
});

// ── pingService timeout ───────────────────────────────────────────────────────

describe('pingService timeout', () => {
  it('aborts fetch and marks service down after 10s timeout', async () => {
    vi.useFakeTimers();

    globalThis.fetch = vi.fn().mockImplementation((_url: string, options: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        options.signal!.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    });

    const { result } = renderHook(() => useHealthMonitor());
    act(() => result.current.addService('Slow', 'https://slow.example.com'));

    // Advance past the 10s fetch timeout — triggers abort → fetch rejects → status down
    await act(async () => { await vi.advanceTimersByTimeAsync(10_001); });

    expect(result.current.services[0].status).toBe('down');
  });
});
