import { Link } from 'react-router-dom';

export function Mark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M6 36h12l7-18 11 30 7-20 4 8h11" fill="none" stroke="#d4f26b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Brand({ to = '/' }) {
  return (
    <Link to={to} className="brand" aria-label="FitTrack home">
      <span className="mark"><Mark /></span>
      FitTrack
    </Link>
  );
}
