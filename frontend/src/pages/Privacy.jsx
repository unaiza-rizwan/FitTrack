import { Link } from 'react-router-dom';
import Brand from '../components/Brand';

export default function Privacy() {
  return (
    <div className="page" style={{ maxWidth: 820, paddingTop: 36 }}>
      <Brand />
      <h1>Privacy policy</h1>
      <p className="muted">Version 1.0. FitTrack is built to follow the principles of the GDPR.</p>
      <section className="card prose">
        <h2>What we store</h2>
        <p>Your account details (name, username, email, profile picture), and the fitness data you enter: workouts, meals, measurements, goals, reminders, forum posts and support messages.</p>
        <h2>How we protect it</h2>
        <ul>
          <li>Passwords are hashed with bcrypt and never stored in plain text.</li>
          <li>Your email address is encrypted at rest with AES-256-GCM.</li>
          <li>Traffic between your browser and FitTrack is protected with HTTPS in production.</li>
          <li>You can only read and change your own data. Other members only see what your privacy settings allow.</li>
        </ul>
        <h2>Your choices</h2>
        <ul>
          <li>Choose whether your profile is public or private, and whether workouts and progress are shared.</li>
          <li>Download a full copy of your data at any time (Reports, then Export all my data).</li>
          <li>Delete your account and every record linked to it from Settings, Privacy and data.</li>
          <li>Withdraw consent by deleting your account.</li>
        </ul>
        <h2>Sharing</h2>
        <p>We do not sell your data and we do not share it with third parties for advertising.</p>
        <h2>Contact</h2>
        <p>Questions about your data? Send a message from the <Link to="/support"><b>Support</b></Link> page.</p>
      </section>
      <Link to="/login" className="btn ghost" style={{ width: 'fit-content' }}>Back to log in</Link>
    </div>
  );
}
