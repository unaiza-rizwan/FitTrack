import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { assetUrl } from '../api';
import { initials } from '../utils/format';

export function Avatar({ user, size = '' }) {
  const src = assetUrl(user?.avatar);
  return (
    <span className={`avatar ${size}`} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" /> : initials(user?.name || user?.username || '?')}
    </span>
  );
}

/** Label + control + error, wired for screen readers */
export function Field({ label, error, hint, children, className = '' }) {
  const id = useId();
  const child = children({ id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined });
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {child}
      {hint && !error && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="field-error" id={`${id}-err`} role="alert">{error}</span>}
    </div>
  );
}

export function Modal({ title, onClose, children, narrow, footer }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    const first = el.querySelector('input, select, textarea, button:not(.close)');
    (first || el).focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const f = [...el.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])')];
        if (!f.length) return;
        const a = f[0]; const b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
        else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
 return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${narrow ? 'narrow' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} tabIndex={-1}>
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="btn ghost icon sm close" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="modal-body">
          {children}
          {footer && <div className="modal-foot">{footer}</div>}
        </div>
      </div>
    </div>,   
    document.body,
  );
}
  

export function Confirm({ title, message, confirmLabel = 'Delete', onConfirm, onClose, busy }) {
  return (
    <Modal title={title} onClose={onClose} narrow footer={(
      <>
        <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="btn danger solid" onClick={onConfirm} disabled={busy}>{busy ? 'Working...' : confirmLabel}</button>
      </>
    )}>
      <p className="muted">{message}</p>
    </Modal>
  );
}

export function Empty({ icon: Icon, title, children, action }) {
  return (
    <div className="empty">
      {Icon && <Icon size={36} aria-hidden="true" />}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ h = 90, count = 1 }) {
  return (
    <div className="stack-sm" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => <div key={i} className="skeleton" style={{ height: h }} />)}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="alert error between" role="alert">
      <span>{message}</span>
      {onRetry && <button type="button" className="btn sm ghost" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function PageHead({ title, children, action }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{children && <p>{children}</p>}</div>
      {action}
    </div>
  );
}

export function Pager({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  return (
    <nav className="pager" aria-label="Pagination">
      <button type="button" className="btn ghost sm icon" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button>
      <span className="muted">Page {page} of {pages}</span>
      <button type="button" className="btn ghost sm icon" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={18} /></button>
    </nav>
  );
}

export function Switch({ checked, onChange, label, id }) {
  return (
    <span className="switch">
      <input type="checkbox" id={id} checked={!!checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <i />
    </span>
  );
}

export function ChartTip({ active, payload, label, fmt }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <b>{fmt ? fmt(label) : label}</b>
      {payload.map((p) => (
        <div key={p.dataKey || p.name} style={{ color: p.color || p.payload?.fill }}>{p.name}: {typeof p.value === 'number' ? Math.round(p.value * 10) / 10 : p.value}</div>
      ))}
    </div>
  );
}

export function Ring({ value, max, label, sub, size = 120, stroke = 11 }) {
  const [shown, setShown] = useState(false);
  useEffect(() => { const t = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(t); }, []);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value} of ${max}`}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--chart-1)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - (shown ? pct : 0))} style={{ transition: 'stroke-dashoffset .7s ease' }} />
      </svg>
      <div className="center"><div><b>{label}</b>{sub && <span>{sub}</span>}</div></div>
    </div>
  );
}
