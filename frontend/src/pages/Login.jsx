import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg, fieldErrors } from '../api';
import { Field } from '../components/ui';
import Brand from '../components/Brand';
import Ribbon from '../components/Ribbon';
import { RunnerHero } from '../components/art';

export function AuthHero({ title, text }) {
  return (
    <section className="auth-hero" aria-label="About FitTrack">
      <Ribbon />
      <Brand />
      <div>
        <RunnerHero />
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="auth-points">
          <span className="chip">Workouts</span><span className="chip">Meals</span><span className="chip">Progress</span><span className="chip">Goals</span>
        </div>
      </div>
    </section>
  );
}

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ login: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fe, setFe] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setFe({});
    try {
      await login(form.login, form.password);
      nav(loc.state?.from || '/', { replace: true });
    } catch (err) {
      if (err.response?.data?.errorCode === 'EMAIL_NOT_VERIFIED') {
        const email = err.response.data.email || (form.login.includes('@') ? form.login : '');
        nav(`/verify-email?email=${encodeURIComponent(email)}`, { state: { notice: 'Your email is not verified yet. Enter the code we sent you, or ask for a new one.' } });
        return;
      }
      setError(errMsg(err)); setFe(fieldErrors(err));
    } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <AuthHero title="Discover a healthier, stronger you." text="Log workouts, meals and measurements in one place and watch your progress take shape." />
      <main className="auth-panel" id="main">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div><h2>Welcome back</h2><p className="muted">Log in to continue your training.</p></div>
          {error && <div className="alert error" role="alert">{error}</div>}
          <Field label="Username or email" error={fe.login}>
            {(p) => <input {...p} className="input" autoComplete="username" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} required autoFocus />}
          </Field>
          <Field label="Password" error={fe.password}>
            {(p) => (
              <div style={{ position: 'relative' }}>
                <input {...p} className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required style={{ paddingRight: 48 }} />
                <button type="button" className="btn ghost icon sm" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} style={{ position: 'absolute', right: 5, top: 5, border: 0 }}>
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            )}
          </Field>
          <div className="row-between"><span /><Link to="/forgot-password" className="link-sm">Forgot password?</Link></div>
          <button className="btn block" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
          <p className="muted">New here? <Link to="/register"><b>Create an account</b></Link></p>
          <p className="hint">Demo account (after running the seed script): demo@fittrack.app / Demo1234</p>
        </form>
      </main>
    </div>
  );
}
