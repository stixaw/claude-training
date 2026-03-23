import type { ServiceStatus } from '../types';

export async function performHealthCheck(url: string): Promise<{ status: ServiceStatus; responseTime: number }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  const start = performance.now();

  try {
    // Try proxied request first
    const encodedUrl = encodeURIComponent(url);
    const proxyUrl = `/api/health?url=${encodedUrl}`;

    const response = await fetch(proxyUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    const end = performance.now();
    const responseTime = Math.round(end - start);

    if (response.ok) {
      return {
        status: responseTime < 1000 ? 'healthy' : 'degraded',
        responseTime,
      };
    } else {
      return { status: 'down', responseTime };
    }
  } catch {
    clearTimeout(timeoutId);

    // Fallback: no-cors
    const controller2 = new AbortController();
    const timeoutId2 = setTimeout(() => controller2.abort(), 5000);
    const start2 = performance.now();

    try {
      await fetch(url, { mode: 'no-cors', signal: controller2.signal });
      clearTimeout(timeoutId2);
      const end2 = performance.now();
      const responseTime = Math.round(end2 - start2);
      return { status: 'healthy', responseTime };
    } catch {
      clearTimeout(timeoutId2);
      return { status: 'down', responseTime: 5000 };
    }
  }
}
