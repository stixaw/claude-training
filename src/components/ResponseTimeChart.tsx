import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { HealthCheck, ServiceStatus } from '../types';
import { formatTime } from '../utils/timeFormat';

interface ResponseTimeChartProps {
  healthChecks: HealthCheck[];
}

const STATUS_COLORS: Record<ServiceStatus, string> = {
  healthy: '#22C55E',
  degraded: '#EAB308',
  down: '#EF4444',
  unknown: '#9CA3AF',
};

interface ChartDataPoint {
  time: string;
  responseTime: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: ChartDataPoint }>;
  label?: string;
}

export function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: '4px',
        padding: '8px 12px',
      }}
    >
      <p style={{ fontSize: '13px' }}>Response Time: {payload[0].value}ms</p>
      <p style={{ fontSize: '13px' }}>Time: {label}</p>
    </div>
  );
}

export function ResponseTimeChart({ healthChecks }: ResponseTimeChartProps) {
  if (healthChecks.length < 2) return null;

  const sorted = [...healthChecks]
    .sort((a, b) => a.checkedAt.getTime() - b.checkedAt.getTime())
    .slice(-20);

  const mostRecentStatus = sorted[sorted.length - 1].status;
  const lineColor = STATUS_COLORS[mostRecentStatus];

  const data: ChartDataPoint[] = sorted.map(check => ({
    time: formatTime(check.checkedAt),
    responseTime: check.responseTime,
  }));

  return (
    <div style={{ marginTop: '16px', marginBottom: '16px' }}>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: '#9CA3AF' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9CA3AF' }}
            label={{ value: 'ms', position: 'insideTop', offset: -5, fill: '#9CA3AF', fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={1000}
            stroke="#9CA3AF"
            strokeDasharray="5 5"
            label={{ value: '1s threshold', position: 'right', fill: '#9CA3AF', fontSize: 11 }}
          />
          <Line
            type="monotone"
            dataKey="responseTime"
            stroke={lineColor}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
