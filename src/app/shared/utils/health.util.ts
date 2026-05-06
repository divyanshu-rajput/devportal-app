export const HEALTH_COLORS = {
  healthy: '#4CAF50',
  degraded: '#FF9800',
  critical: '#F44336',
  unknown: '#9E9E9E',
} as const;

export type MetricTone = 'healthy' | 'degraded' | 'critical' | 'neutral';

export function systemHealthTone(percentage: number): MetricTone {
  if (percentage >= 90) return 'healthy';
  if (percentage >= 70) return 'degraded';
  return 'critical';
}
