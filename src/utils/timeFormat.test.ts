import { formatRelativeTime, formatTime } from './timeFormat';

describe('formatRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "just now" when diff is less than 1 minute', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 30 * 1000); // 30 seconds ago
    expect(formatRelativeTime(date)).toBe('just now');
  });

  it('returns "just now" when diff is exactly 0 seconds', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    expect(formatRelativeTime(new Date(now))).toBe('just now');
  });

  it('returns "just now" when diff is 59 seconds', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 59 * 1000);
    expect(formatRelativeTime(date)).toBe('just now');
  });

  it('returns minutes ago when diff is exactly 1 minute', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 60 * 1000);
    expect(formatRelativeTime(date)).toBe('1m ago');
  });

  it('returns minutes ago when diff is 45 minutes', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 45 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('45m ago');
  });

  it('returns minutes ago when diff is 59 minutes', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 59 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('59m ago');
  });

  it('returns hours ago when diff is exactly 1 hour', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('1h ago');
  });

  it('returns hours ago when diff is 5 hours', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 5 * 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('5h ago');
  });

  it('returns hours ago when diff is 23 hours', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 23 * 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('23h ago');
  });

  it('returns days ago when diff is exactly 1 day', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('1d ago');
  });

  it('returns days ago when diff is 7 days', () => {
    const now = new Date('2024-01-01T12:00:00.000Z');
    vi.setSystemTime(now);
    const date = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    expect(formatRelativeTime(date)).toBe('7d ago');
  });
});

describe('formatTime', () => {
  it('formats a time with zero-padded hours, minutes, and seconds', () => {
    const date = new Date('2024-01-01T09:05:03');
    expect(formatTime(date)).toBe(
      `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
    );
  });

  it('formats midnight as 00:00:00', () => {
    // Create a date at midnight local time
    const date = new Date(2024, 0, 1, 0, 0, 0);
    expect(formatTime(date)).toBe('00:00:00');
  });

  it('formats single-digit hours, minutes, seconds with padding', () => {
    const date = new Date(2024, 0, 1, 3, 7, 9);
    expect(formatTime(date)).toBe('03:07:09');
  });

  it('formats double-digit hours, minutes, seconds correctly', () => {
    const date = new Date(2024, 0, 1, 13, 45, 59);
    expect(formatTime(date)).toBe('13:45:59');
  });

  it('formats 23:59:59', () => {
    const date = new Date(2024, 0, 1, 23, 59, 59);
    expect(formatTime(date)).toBe('23:59:59');
  });
});
