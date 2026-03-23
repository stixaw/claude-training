import { useState, useEffect, useCallback, useRef } from 'react';
import type { Service, HealthCheckEntry, ServiceStatus } from '../types';

const STORAGE_KEY_SERVICES = 'healthmonitor_services';
const STORAGE_KEY_HISTORY = 'healthmonitor_history';
const CHECK_INTERVAL_MS = 30_000;
const CHECK_TIMEOUT_MS = 10_000;
const MAX_HISTORY_PER_SERVICE = 50;

async function pingService(url: string): Promise<{ status: 'up' | 'down'; responseTime: number | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  const start = Date.now();
  try {
    await fetch(url, { mode: 'no-cors', signal: controller.signal });
    return { status: 'up', responseTime: Date.now() - start };
  } catch {
    return { status: 'down', responseTime: null };
  } finally {
    clearTimeout(timeout);
  }
}

function loadServices(): Service[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SERVICES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadHistory(): Record<string, HealthCheckEntry[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function useHealthMonitor() {
  const [services, setServices] = useState<Service[]>(loadServices);
  const [history, setHistory] = useState<Record<string, HealthCheckEntry[]>>(loadHistory);
  const checkingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SERVICES, JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  }, [history]);

  const checkService = useCallback(async (serviceId: string) => {
    if (checkingRef.current.has(serviceId)) return;
    checkingRef.current.add(serviceId);

    setServices(prev =>
      prev.map(s => s.id === serviceId ? { ...s, status: 'pending' as ServiceStatus } : s)
    );

    const service = services.find(s => s.id === serviceId);
    if (!service) {
      checkingRef.current.delete(serviceId);
      return;
    }

    const result = await pingService(service.url);
    const entry: HealthCheckEntry = {
      id: crypto.randomUUID(),
      serviceId,
      timestamp: Date.now(),
      status: result.status,
      responseTime: result.responseTime,
    };

    setServices(prev =>
      prev.map(s =>
        s.id === serviceId
          ? { ...s, status: result.status, lastChecked: entry.timestamp, responseTime: result.responseTime }
          : s
      )
    );

    setHistory(prev => {
      const existing = prev[serviceId] ?? [];
      const updated = [entry, ...existing].slice(0, MAX_HISTORY_PER_SERVICE);
      return { ...prev, [serviceId]: updated };
    });

    checkingRef.current.delete(serviceId);
  }, [services]);

  const checkAll = useCallback(() => {
    services.forEach(s => checkService(s.id));
  }, [services, checkService]);

  // Initial check on mount and when services change (new ones added)
  const prevServiceIds = useRef<string[]>([]);
  useEffect(() => {
    const current = services.map(s => s.id);
    const newIds = current.filter(id => !prevServiceIds.current.includes(id));
    newIds.forEach(id => checkService(id));
    prevServiceIds.current = current;
  }, [services.map(s => s.id).join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  // Polling interval
  useEffect(() => {
    const interval = setInterval(checkAll, CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [checkAll]);

  const addService = useCallback((name: string, url: string) => {
    const service: Service = {
      id: crypto.randomUUID(),
      name,
      url,
      status: 'pending',
      lastChecked: null,
      responseTime: null,
    };
    setServices(prev => [...prev, service]);
  }, []);

  const removeService = useCallback((id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
    setHistory(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  return { services, history, addService, removeService, checkService, checkAll };
}
