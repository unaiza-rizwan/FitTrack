import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, MailCheck } from 'lucide-react';
import api, { errMsg, fieldErrors } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Field } from '../components/ui';
import { AuthHero } from './Login';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

/** 6 separate boxes that behave like one field (paste, backspace and arrows work) */
function CodeInput({ value, onChange, disabled }) {
  const refs = useRef([]);
  const chars = value.padEnd(6, ' ').split('');
  const set = (i, ch) => {
    const arr = chars.slice();
    arr[i] = ch || ' ';
    onChange(arr.join('').replace(/\s+$/, ''));
  };
  return (
    <div className="code-input" role="group" aria-label="6 digit code">
      {chars.map((c, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          className="input code-box"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit ${i + 1}`}
          value={c.trim()}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, '').slice(-1);
            set(i, d);
            if (d && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !c.trim() && i > 0) refs.current[i - 1]?.focus();
            if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
            if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus();
          }}
          onPaste={(e) => {
            const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
            if (!t) return;
            e.preventDefault();
            onChange(t);
            refs.current[Math.min(t.length, 5)]?.focus();
          }}
        />
      ))}
    </div>
  );
}

function useCountdown(start = 0) {
  const [s, setS] = useState(start);
  useEffect(() => {
    if (s <= 0) return undefined;
    const t = setTimeout(() => setS(s - 1), 1000);
    return () => clearTimeout(t);
  }, [s]);
  return [s, setS];
}

function DevCode({ code }) {
  if (!code) return null;
  return (
    <div className="alert info" role="status">
      <b>Email is not set up on this server yet</b>, so here is your code: <b className="dev-code">{code}</b>
      <small style={{ display: 'block', marginTop: 4 }}>This message only appears while you run the app locally without SMTP settings.</small>
    </div>
  );
}

export function ForgotPassword() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!emailOk(email)) return setError('Enter the email address you registered with');
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      nav(`/reset-password?email=${encodeURIComponent(email.trim())}`, { state: { devCode: data.devCode } });
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
    return undefined;
  };

  return (
    <div className="auth">
      <AuthHero title="Locked out? It happens." text="Tell us your email and we will send a 6 digit code to set a new password." />
      <main className="auth-panel" id="main">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div><h2>Forgot your password?</h2><p className="muted">Enter your email. If an account exists, we will send a code.</p></div>
          {error && <div className="alert error" role="alert">{error}</div>}
          <Field label="Email">{(p) => <input {...p} className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />}</Field>
          <button className="btn block" disabled={busy}>{busy ? 'Sending...' : 'Send reset code'}</button>
          <p className="muted"><Link to="/login"><b>Back to log in</b></Link></p>
        </form>
      </main>
    </div>
  );
}

export function ResetPassword() {
  const [sp] = useSearchParams();
  const loc = useLocation();
  const nav = useNavigate();
  const toast = useToast();
  const email = sp.get('email') || '';
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fe, setFe] = useState({});
  const [wait, setWait] = useCountdown(45);

  const resend = async () => {
    try {
      await api.post('/auth/forgot-password', { email });
      setWait(45); toast.success('If the account exists, a new code is on its way');
    } catch (err) { setError(errMsg(err)); }
  };

  const submit = async (e) => {
    e.preventDefault();
    const local = {};
    if (code.length !== 6) local.code = 'Enter all 6 digits';
    if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) local.newPassword = 'Use at least 8 characters with a letter and a number';
    setFe(local);
    if (Object.keys(local).length) return;
    setBusy(true); setError('');
    try {
      await api.post('/auth/reset-password', { email, code, newPassword: pw });
      toast.success('Password changed. Log in with your new password.');
      nav('/login', { replace: true });
    } catch (err) { setError(errMsg(err)); setFe(fieldErrors(err)); } finally { setBusy(false); }
  };

  if (!email) return <ForgotPassword />;
  return (
    <div className="auth">
      <AuthHero title="Almost there." text="Enter the code from your email and choose a new password." />
      <main className="auth-panel" id="main">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div><h2>Set a new password</h2><p className="muted">We sent a code to <b>{email}</b>. It works for 10 minutes.</p></div>
          <DevCode code={loc.state?.devCode} />
          {error && <div className="alert error" role="alert">{error}</div>}
          <div>
            <CodeInput value={code} onChange={setCode} />
            {fe.code && <span className="field-error" role="alert">{fe.code}</span>}
          </div>
          <Field label="New password" error={fe.newPassword} hint="At least 8 characters, with a letter and a number.">
            {(p) => (
              <div style={{ position: 'relative' }}>
                <input {...p} className="input" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} style={{ paddingRight: 48 }} />
                <button type="button" className="btn ghost icon sm" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} style={{ position: 'absolute', right: 5, top: 5, border: 0 }}>
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            )}
          </Field>
          <button className="btn block" disabled={busy}>{busy ? 'Saving...' : 'Change password'}</button>
          <p className="muted">
            No email?{' '}
            <button type="button" className="linkbtn" onClick={resend} disabled={wait > 0}>{wait > 0 ? `Send again in ${wait}s` : 'Send a new code'}</button>
            {' · '}<Link to="/login"><b>Log in</b></Link>
          </p>
        </form>
      </main>
    </div>
  );
}

export function VerifyEmail() {
  const [sp] = useSearchParams();
  const loc = useLocation();
  const nav = useNavigate();
  const toast = useToast();
  const { verifyEmail } = useAuth();
  const [email, setEmail] = useState(sp.get('email') || '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [devCode, setDevCode] = useState(loc.state?.devCode || '');
  const [wait, setWait] = useCountdown(loc.state?.emailSent === false ? 0 : 45);
  const asked = !!sp.get('email');

  const resend = async () => {
    if (!emailOk(email)) return setError('Enter your email address first');
    setError('');
    try {
      const { data } = await api.post('/auth/resend-code', { email });
      setDevCode(data.devCode || ''); setWait(45); toast.success('If the account needs it, a new code is on its way');
    } catch (err) { setError(errMsg(err)); }
    return undefined;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!emailOk(email)) return setError('Enter your email address');
    if (code.length !== 6) return setError('Enter all 6 digits of the code');
    setBusy(true); setError('');
    try {
      await verifyEmail(email, code);
      toast.success('Email confirmed. Welcome to FitTrack!');
      nav('/', { replace: true });
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
    return undefined;
  };

  return (
    <div className="auth">
      <AuthHero title="One quick check." text="We confirm your email so only you can sign in and reset your password." />
      <main className="auth-panel" id="main">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="mail-badge" aria-hidden="true"><MailCheck size={30} /></div>
          <div>
            <h2>Check your email</h2>
            <p className="muted">{asked ? <>We sent a 6 digit code to <b>{email}</b>. It works for 15 minutes.</> : 'Enter your email and the 6 digit code we sent you.'}</p>
          </div>
          {loc.state?.notice && <div className="alert info" role="status">{loc.state.notice}</div>}
          <DevCode code={devCode} />
          {error && <div className="alert error" role="alert">{error}</div>}
          {!asked && <Field label="Email">{(p) => <input {...p} className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>}
          <CodeInput value={code} onChange={setCode} />
          <button className="btn block" disabled={busy}>{busy ? 'Checking...' : 'Confirm email'}</button>
          <p className="muted">
            <button type="button" className="linkbtn" onClick={resend} disabled={wait > 0}>{wait > 0 ? `Send again in ${wait}s` : 'Send a new code'}</button>
            {' · '}<Link to="/login"><b>Back to log in</b></Link>
          </p>
        </form>
      </main>
    </div>
  );
}
