import { Link } from "react-router-dom";
import { Logo } from "./Navbar.jsx";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="lp-muted footer-text">
            Track workouts, meals and progress in one place. Made for beginners and regulars alike.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/features">Features</Link>
          <Link to="/programs">Programs</Link>
          <Link to="/about">About</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Log in</Link>
          <Link to="/register">Create account</Link>
          <Link to="/forgot-password">Forgot password</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link to="/privacy">Privacy policy</Link>
          <span className="lp-muted">Need help? Log in and open Support.</span>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} FitTrack. All rights reserved.</div>
    </footer>
  );
}
