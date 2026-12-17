import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="FitTrack home">
      <span className="logo-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 64 64">
          <path d="M6 36h12l7-18 11 30 7-20 4 8h11" fill="none" stroke="#0a0b0d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      Fit<span>Track</span>
    </Link>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const links = [
    { to: user ? "/welcome" : "/", label: "Home", end: true },
    { to: "/features", label: "Features" },
    { to: "/programs", label: "Programs" },
    { to: "/about", label: "About" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  const actions = user ? (
    <>
      <Link to="/" className="lp-btn btn-primary">Open my dashboard</Link>
      <button type="button" className="lp-btn btn-ghost" onClick={logout}>Log out</button>
    </>
  ) : (
    <>
      <Link to="/login" className="lp-btn btn-ghost">Log in</Link>
      <Link to="/register" className="lp-btn btn-primary">Get started free</Link>
    </>
  );

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="container nav-inner">
        <Logo />

        <nav className={`nav-links ${open ? "open" : ""}`} aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.label} to={l.to} end={l.end} className={({ isActive }) => (isActive ? "lp-active" : "")}>
              {l.label}
            </NavLink>
          ))}
          <div className="nav-actions mobile-only">{actions}</div>
        </nav>

        <div className="nav-actions desktop-only">{actions}</div>

        <button type="button" className={`burger ${open ? "open" : ""}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
