export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US', rate: 1, label: 'US Dollar ($)' },
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', rate: 84, label: 'Indian Rupee (₹)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE', rate: 0.92, label: 'Euro (€)' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', rate: 0.79, label: 'British Pound (£)' },
};

export function formatMoney(amountUsd, currencyCode = 'USD', { compact = false } = {}) {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = Number(amountUsd || 0) * cfg.rate;

  if (compact) {
    if (currencyCode === 'INR') {
      if (Math.abs(converted) >= 1e7) return `${cfg.symbol}${(converted / 1e7).toFixed(2)}Cr`;
      if (Math.abs(converted) >= 1e5) return `${cfg.symbol}${(converted / 1e5).toFixed(1)}L`;
      if (Math.abs(converted) >= 1e3) return `${cfg.symbol}${(converted / 1e3).toFixed(1)}K`;
    } else {
      if (Math.abs(converted) >= 1e6) return `${cfg.symbol}${(converted / 1e6).toFixed(2)}M`;
      if (Math.abs(converted) >= 1e3) return `${cfg.symbol}${(converted / 1e3).toFixed(1)}K`;
    }
  }

  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    maximumFractionDigits: 0,
  }).format(converted);
}

export function formatNumber(value, { compact = false } = {}) {
  const num = Number(value || 0);
  if (compact) {
    if (Math.abs(num) >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (Math.abs(num) >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US').format(Math.round(num));
}

export function formatPercent(value, digits = 1) {
  return `${Number(value || 0).toFixed(digits)}%`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getRelativeTime(isoStr) {
  if (!isoStr) return '';
  const now = new Date();
  const then = new Date(isoStr);
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatShortDate(isoStr);
}

export function getTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetDateIso(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTES = [
  { bg: '#E0F2FE', text: '#0369A1' },
  { bg: '#CCFBF1', text: '#0F766E' },
  { bg: '#FEF3C7', text: '#B45309' },
  { bg: '#DCFCE7', text: '#15803D' },
  { bg: '#F1F5F9', text: '#334155' },
  { bg: '#FFE4E6', text: '#BE123C' },
  { bg: '#FFEDD5', text: '#C2410C' },
];

export function getAvatarPalette(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

export function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
