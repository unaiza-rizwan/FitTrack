import { IMAGES } from '../assets/images';

/** Original line illustrations. They use currentColor so the tile decides the colour. */
const P = {
  dumbbell: (<><path d="M14 22v20M22 16v32M42 16v32M50 22v20M22 32h20" /><path d="M8 28v8M56 28v8" /></>),
  run: (<><circle cx="40" cy="12" r="5" /><path d="M36 22l-8 8 8 6-4 14M36 22l10 6 8-2M28 30l-8 2M36 36l10 10 8 2" /></>),
  yoga: (<><circle cx="32" cy="12" r="5" /><path d="M32 18v14M32 24l-16 8M32 24l16 8M32 32l-10 14h20L32 32z" /></>),
  bolt: (<path d="M36 6L16 36h14l-4 22 22-32H34l2-20z" />),
  bowl: (<><path d="M8 28h48c0 14-10 24-24 24S8 42 8 28z" /><path d="M20 22c0-6 5-6 5-12M30 22c0-6 5-6 5-12M40 22c0-6 5-6 5-12" /></>),
  apple: (<><path d="M32 20c-6-6-20-3-20 12 0 12 8 22 14 22 3 0 4-1 6-1s3 1 6 1c6 0 14-10 14-22 0-15-14-18-20-12z" /><path d="M32 20c0-6 3-10 8-12" /></>),
  drop: (<path d="M32 6C22 20 14 28 14 40a18 18 0 0 0 36 0C50 28 42 20 32 6z" />),
  scale: (<><rect x="8" y="10" width="48" height="44" rx="12" /><path d="M20 28a12 12 0 0 1 24 0M32 28l6-6" /></>),
  trophy: (<><path d="M20 8h24v14a12 12 0 0 1-24 0V8zM20 14H10c0 10 4 14 10 14M44 14h10c0 10-4 14-10 14M32 34v10M22 54h20M26 44h12v10H26z" /></>),
  heart: (<><path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" /><path d="M14 32h10l4-8 6 14 4-6h12" /></>),
  book: (<><path d="M10 12c8-3 16-3 22 2 6-5 14-5 22-2v38c-8-3-16-3-22 2-6-5-14-5-22-2V12z" /><path d="M32 14v38" /></>),
  target: (<><circle cx="32" cy="32" r="22" /><circle cx="32" cy="32" r="12" /><circle cx="32" cy="32" r="2" /></>),
};

export function Icon({ name, size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {P[name] || P.bolt}
    </svg>
  );
}

/** Rounded coloured tile with an illustration inside */
export function ArtTile({ name, size = 52, tone = 'lime' }) {
  return <span className={`art-tile ${tone}`} style={{ width: size, height: size }}><Icon name={name} size={Math.round(size * 0.58)} /></span>;
}

/** A page banner. Uses a photo from assets/images.js when one is set, otherwise the illustration. */
export function Banner({ photo, name, title, children, tone = 'lime' }) {
  const src = IMAGES[photo];
  return (
    <section className={`banner ${tone}`}>
      {src ? <img className="banner-photo" src={src} alt="" loading="lazy" /> : <BannerArt name={name} />}
      <div className="banner-text"><h2>{title}</h2><p>{children}</p></div>
    </section>
  );
}

function BannerArt({ name }) {
  return (
    <svg className="banner-art" viewBox="0 0 200 120" fill="none" aria-hidden="true" focusable="false">
      <circle cx="150" cy="60" r="52" fill="currentColor" opacity="0.10" />
      <circle cx="150" cy="60" r="34" fill="currentColor" opacity="0.10" />
      <path d="M10 100C60 110 110 90 150 50S190 10 198 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      <g transform="translate(118 28) scale(0.9)" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{P[name] || P.bolt}</g>
    </svg>
  );
}

/** Stylised running figure with motion lines for the sign-in screens and the welcome card */
export function RunnerHero() {
  return (
    <svg className="runner" viewBox="0 0 320 260" fill="none" aria-hidden="true" focusable="false">
      <circle cx="170" cy="130" r="104" fill="#d4f26b" opacity="0.07" />
      <circle cx="170" cy="130" r="70" fill="#d4f26b" opacity="0.07" />
      <g className="speed" stroke="#d4f26b" strokeWidth="4" strokeLinecap="round" opacity="0.6">
        <path d="M20 96h56" /><path d="M6 128h70" /><path d="M28 160h48" />
      </g>
      <g stroke="#eaf9a8" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="206" cy="58" r="14" fill="#d4f26b" stroke="none" />
        <path d="M194 90l-26 30 30 22-14 52" />
        <path d="M194 90l30 18 30-12" />
        <path d="M176 108l-30 6" />
        <path d="M198 142l34 30 24 4" />
      </g>
      <path d="M40 232h240" stroke="#d4f26b" strokeWidth="3" strokeLinecap="round" opacity="0.35" strokeDasharray="2 12" />
    </svg>
  );
}
