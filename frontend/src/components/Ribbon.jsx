/** The neon lime ribbon from the reference artwork: the one signature graphic of the app. */
export default function Ribbon({ className = '' }) {
  return (
    <svg className={`ribbon ${className}`} viewBox="0 0 600 420" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d="M40 330C160 380 330 360 420 270C500 190 470 90 390 78C290 62 250 170 330 232C410 292 540 250 585 150" stroke="#d4f26b" strokeWidth="7" strokeLinecap="round" filter="url(#glow)" />
      <path d="M10 250C110 300 250 300 330 220C400 150 380 50 300 40" stroke="#eaf9a8" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
