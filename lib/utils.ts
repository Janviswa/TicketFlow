/**
 * Format a date string relative to now (e.g. "2h ago", "3d ago")
 */
export function formatRelative(dateStr: string): string {
  const date = new Date(dateStr);
  const now  = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000); // seconds
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff/86400)}d ago`;
  return date.toLocaleDateString('en-US', { month:'short', day:'numeric' });
}

/**
 * Clamp a number between min and max
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/**
 * Capitalise first letter of each word
 */
export function titleCase(str: string): string {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}
/**
 * Department options for registration and ticket forms
 */
export const departmentOptions = [
  'Engineering',
  'IT',
  'HR',
  'Finance',
  'Sales',
  'Marketing',
  'Operations',
  'Legal',
  'Product',
  'Design',
  'Customer Support',
  'Other',
];

export function getStatusColor(status: string) {
  switch (status) {
    case 'open':
      return '#2563eb';
    case 'in_progress':
      return '#7c3aed';
    case 'resolved':
      return '#059669';
    case 'escalated':
      return '#dc2626';
    default:
      return '#64748b';
  }
}

export function getPriorityColor(priority: string) {
  switch (priority) {
    case 'critical':
      return '#dc2626';
    case 'high':
      return '#d97706';
    case 'medium':
      return '#2563eb';
    case 'low':
      return '#059669';
    default:
      return '#64748b';
  }
}

export function getRiskColor(level: string) {
  switch (level) {
    case 'critical':
      return '#dc2626';
    case 'high':
      return '#d97706';
    case 'medium':
      return '#2563eb';
    case 'low':
      return '#059669';
    default:
      return '#64748b';
  }
}

export function getSentimentEmoji(sentiment?: string) {
    switch (sentiment?.toLowerCase()) {
    case 'positive':
      return '😊';
    case 'negative':
      return '😟';
    default:
      return '😐';
  }
}

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}