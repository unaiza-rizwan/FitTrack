import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg, fieldErrors } from '../api';
import { Field } from '../components/ui';
import { AuthHero } from './Login';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', consent: false });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fe, setFe] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setError('Profile picture must be a JPG, PNG or WebP image');
    if (f.size > 2 * 1024 * 1024) return setError('Profile picture must be 2 MB or smaller');
    setError(''); setFile(f);
    return undefined;
  };

  const submit = async (e) => {
    e.preventDefault();
    const local = {};
    if (!form.name.trim()) local.name = 'Name is required';
    if (!/^[A-Za-z0-9_.]{3,24}$/.test(form.username)) local.username = 'Use 3 to 24 letters, numbers, dots or underscores';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) local.email = 'Enter a valid email address';
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) local.password = 'Use at least 8 characters with a letter and a number';
    if (!form.consent) local.consent = 'Please accept the privacy policy to create an account';
    setFe(local);
    if (Object.keys(local).length) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('avatar', file);
    setBusy(true); setError('');
    try {
      const out = await register(fd);
      if (out.needsVerification) nav(`/verify-email?email=${encodeURIComponent(out.email || form.email)}`, { replace: true, state: { devCode: out.devCode, emailSent: out.emailSent } });
      else nav('/', { replace: true });
    } catch (err) { setError(errMsg(err)); setFe(fieldErrors(err)); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <AuthHero title="Your training, finally in one place." text="Create your account in a minute. Your data stays yours: export or delete it any time." />
      <main className="auth-panel" id="main">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div><h2>Create your account</h2><p className="muted">Start tracking today.</p></div>
          {error && <div className="alert error" role="alert">{error}</div>}
          <div className="avatar-pick">
            <span className="avatar lg" aria-hidden="true">{preview ? <img src={preview} alt="" /> : <Camera size={28} />}</span>
            <div>
              <label className="btn ghost sm" style={{ cursor: 'pointer' }}>
                {file ? 'Change picture' : 'Add profile picture'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" />
              </label>
              <p className="hint" style={{ marginTop: 6 }}>Optional. JPG, PNG or WebP, up to 2 MB.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Full name" error={fe.name} className="full">{(p) => <input {...p} className="input" autoComplete="name" value={form.name} onChange={set('name')} />}</Field>
            <Field label="Username" error={fe.username}>{(p) => <input {...p} className="input" autoComplete="username" value={form.username} onChange={set('username')} />}</Field>
            <Field label="Email" error={fe.email}>{(p) => <input {...p} className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')} />}</Field>
            <Field label="Password" error={fe.password} hint="At least 8 characters, with a letter and a number." className="full">
              {(p) => <input {...p} className="input" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
            </Field>
          </div>
          <div>
            <label className="check">
              <input type="checkbox" checked={form.consent} onChange={set('consent')} aria-invalid={fe.consent ? 'true' : undefined} />
              <span>I agree to the <Link to="/privacy" target="_blank"><b>privacy policy</b></Link> and to FitTrack storing my fitness data.<small>You can export or delete your data at any time in Settings.</small></span>
            </label>
            {fe.consent && <span className="field-error" role="alert">{fe.consent}</span>}
          </div>
          <button className="btn block" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
          <p className="muted">Already have an account? <Link to="/login"><b>Log in</b></Link></p>
        </form>
      </main>
    </div>
  );
}
