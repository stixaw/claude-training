import { performHealthCheck } from './healthCheck';

describe('performHealthCheck', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;
  let performanceNowSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // Fake only timers (setTimeout/clearTimeout), leave performance.now real so
    // we can spy on it with mockReturnValue independently.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fetchSpy = vi.spyOn(globalThis, 'fetch');
    performanceNowSpy = vi.spyOn(performance, 'now');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('returns healthy when proxy succeeds, ok=true, responseTime < 1000', async () => {
    performanceNowSpy.mockReturnValueOnce(0).mockReturnValueOnce(500);
    fetchSpy.mockResolvedValueOnce({ ok: true } as Response);

    const result = await performHealthCheck('http://example.com');

    expect(result).toEqual({ status: 'healthy', responseTime: 500 });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      `/api/health?url=${encodeURIComponent('http://example.com')}`,
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it('returns degraded when proxy succeeds, ok=true, responseTime >= 1000', async () => {
    performanceNowSpy.mockReturnValueOnce(0).mockReturnValueOnce(1500);
    fetchSpy.mockResolvedValueOnce({ ok: true } as Response);

    const result = await performHealthCheck('http://example.com');

    expect(result).toEqual({ status: 'degraded', responseTime: 1500 });
  });

  it('returns down when proxy succeeds but ok=false', async () => {
    performanceNowSpy.mockReturnValueOnce(0).mockReturnValueOnce(200);
    fetchSpy.mockResolvedValueOnce({ ok: false } as Response);

    const result = await performHealthCheck('http://example.com');

    expect(result).toEqual({ status: 'down', responseTime: 200 });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('returns healthy when proxy fetch throws and fallback no-cors succeeds', async () => {
    // First call: proxy throws; second call: fallback no-cors resolves
    fetchSpy
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce({} as Response);

    // start (proxy path), start2 (fallback path), end2 (fallback path)
    performanceNowSpy
      .mockReturnValueOnce(0)    // start
      .mockReturnValueOnce(100)  // start2
      .mockReturnValueOnce(400); // end2

    const result = await performHealthCheck('http://example.com');

    expect(result).toEqual({ status: 'healthy', responseTime: 300 });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy).toHaveBeenNthCalledWith(
      2,
      'http://example.com',
      expect.objectContaining({ mode: 'no-cors', signal: expect.any(AbortSignal) })
    );
  });

  it('returns down when proxy fetch throws and fallback no-cors also throws', async () => {
    fetchSpy
      .mockRejectedValueOnce(new Error('network error'))
      .mockRejectedValueOnce(new Error('no-cors failed'));

    performanceNowSpy.mockReturnValue(0);

    const result = await performHealthCheck('http://example.com');

    expect(result).toEqual({ status: 'down', responseTime: 5000 });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('fires the proxy timeout abort callback when fetch hangs past 5000ms', async () => {
    // fetch never resolves until the AbortSignal fires, then rejects with AbortError
    fetchSpy.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init.signal!;
        signal.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    });

    performanceNowSpy.mockReturnValue(0);

    const promise = performHealthCheck('http://example.com');

    // Advance past both the proxy timeout (5s) and the fallback timeout (5s)
    // so that both abort callbacks fire.
    await vi.advanceTimersByTimeAsync(5001);
    await vi.advanceTimersByTimeAsync(5001);

    const result = await promise;
    // Both fetches aborted → down
    expect(result).toEqual({ status: 'down', responseTime: 5000 });
  });
});
