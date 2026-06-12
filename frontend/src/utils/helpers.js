/** Copy text to clipboard; returns a promise */
export async function copyToClipboard(text) {
  await navigator.clipboard.writeText(text)
}

/** Word count for any string */
export function wordCount(text = '') {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/** Risk colour token */
export function riskColor(level) {
  return level === 'High'
    ? 'var(--danger)'
    : level === 'Medium'
    ? 'var(--warning)'
    : 'var(--success)'
}

/** Risk background token */
export function riskBg(level) {
  return level === 'High'
    ? 'var(--danger-dim)'
    : level === 'Medium'
    ? 'var(--warning-dim)'
    : 'var(--success-dim)'
}
