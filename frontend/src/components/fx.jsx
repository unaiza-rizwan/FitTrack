import { useEffect, useRef, useState } from 'react';

export const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Number that counts up to its value (shows the final value at once when motion is reduced) */
export function CountUp({ value, duration = 900, decimals = 0 }) {
  const target = Number(value) || 0;
  const [v, setV] = useState(reduced() ? target : 0);
  const from = useRef(0);
  useEffect(() => {
    if (reduced()) { setV(target); return undefined; }
    const start = performance.now();
    const begin = from.current;
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      setV(begin + (target - begin) * eased);
      if (p < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return <>{decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString()}</>;
}

/** Wraps a list so children rise in one after another. Pass `i` via the CSS variable --i. */
export const stagger = (i) => ({ '--i': Math.min(i, 12) });

const COLORS = ['#d4f26b', '#9bd45b', '#eaf9a8', '#6fbf73', '#f4fbd0'];

/** One burst of confetti from the middle of the screen. Does nothing for reduced motion. */
export function celebrate() {
  if (reduced() || typeof document === 'undefined') return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 46; i += 1) {
    const s = document.createElement('i');
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 260;
    s.style.setProperty('--x', `${Math.cos(angle) * dist}px`);
    s.style.setProperty('--y', `${Math.sin(angle) * dist - 120}px`);
    s.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    s.style.setProperty('--d', `${900 + Math.random() * 700}ms`);
    s.style.background = COLORS[i % COLORS.length];
    if (i % 3 === 0) s.style.borderRadius = '50%';
    layer.appendChild(s);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1800);
}
