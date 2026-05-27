/**
 * Utility helpers
 */

/**
 * Copy text to clipboard with visual feedback
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  }
}

/**
 * Format a date string for display
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get status badge class
 */
export function getStatusBadge(status) {
  const map = {
    hot: 'badge-hot',
    warm: 'badge-warm',
    cold: 'badge-cold',
    unqualified: 'badge-neutral',
  };
  return map[status] || 'badge-neutral';
}

/**
 * Get sentiment color
 */
export function getSentimentColor(sentiment) {
  const map = {
    very_positive: 'var(--accent-green)',
    positive: 'var(--accent-green)',
    neutral: 'var(--accent-amber)',
    negative: 'var(--accent-red)',
    very_negative: 'var(--accent-red)',
  };
  return map[sentiment] || 'var(--text-secondary)';
}

/**
 * Truncate text to a max length
 */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
