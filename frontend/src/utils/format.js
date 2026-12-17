export const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

export function fmtDate(d, opts = { day: 'numeric', month: 'short' }) {
  if (!d) return '';
  // dates are stored as UTC midnight of the calendar day
  return new Date(d).toLocaleDateString(undefined, { ...opts, timeZone: 'UTC' });
}

export function fmtLong(d) {
  return fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(d) {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days} d ago`;
  return fmtDate(d, { day: 'numeric', month: 'short', year: 'numeric' });
}

export const num = (n, digits = 0) => (n == null || Number.isNaN(Number(n)) ? '-' : Number(n).toLocaleString(undefined, { maximumFractionDigits: digits }));

export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

export const shiftDay = (key, n) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
