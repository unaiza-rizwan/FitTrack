import { useEffect, useState } from 'react';
import { Camera, Download, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { download, errMsg, fieldErrors } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { showLength, showWeight, saveLength, saveWeight, unitLabels } from '../utils/units';
import { dayKey } from '../utils/format';
import { Avatar, Field, Modal, PageHead, Switch } from '../components/ui';

function ProfileTab() {
  const { user, setUser, units } = useAuth();
  const toast = useToast();
  const L = unitLabels(units);
  const [f, setF] = useState({
    name: user.name, email: user.email, bio: user.bio || '', gender: user.gender || '', fitnessLevel: user.fitnessLevel,
    birthDate: user.birthDate ? dayKey(user.birthDate) : '', height: user.heightCm ? showLength(user.heightCm, units) : '', weight: user.weightKg ? showWeight(user.weightKg, units) : '',
  });
  const [file, setFile] = useState(null);
  const [remove, setRemove] = useState(false);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');
  useEffect(() => { if (!file) { setPreview(''); return undefined; } const u = URL.createObjectURL(file); setPreview(u); return () => URL.revokeObjectURL(u); }, [file]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const pick = (e) => {
    const x = e.target.files[0];
    if (!x) return;
    if (!/^image\/(jpeg|png|webp)$/.test(x.type)) return setError('Profile picture must be a JPG, PNG or WebP image');
    if (x.size > 2 * 1024 * 1024) return setError('Profile picture must be 2 MB or smaller');
    setError(''); setFile(x); setRemove(false);
    return undefined;
  };

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', f.name); fd.append('email', f.email); fd.append('bio', f.bio); fd.append('gender', f.gender); fd.append('fitnessLevel', f.fitnessLevel); fd.append('birthDate', f.birthDate);
    fd.append('heightCm', saveLength(f.height, units) ?? ''); fd.append('weightKg', saveWeight(f.weight, units) ?? '');
    if (file) fd.append('avatar', file);
    if (remove) fd.append('removeAvatar', 'true');
    setBusy(true); setError(''); setFe({});
    try { const { data } = await api.put('/users/me', fd); setUser(data.user); setFile(null); setRemove(false); toast.success('Profile updated'); } catch (x) { setError(errMsg(x)); setFe(fieldErrors(x)); } finally { setBusy(false); }
  };

  const shown = remove ? { ...user, avatar: '' } : user;
  return (
    <form onSubmit={submit} className="card stack" noValidate>
      <div><h2>Profile</h2><p className="muted">This is what other members see on your profile.</p></div>
      {error && <div className="alert error" role="alert">{error}</div>}
      <div className="avatar-pick">
        {preview ? <span className="avatar lg"><img src={preview} alt="" /></span> : <Avatar user={shown} size="lg" />}
        <div className="cluster">
          <label className="btn ghost sm" style={{ cursor: 'pointer' }}><Camera size={16} /> {user.avatar || file ? 'Change picture' : 'Add picture'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" /></label>
          {(user.avatar || file) && !remove && <button type="button" className="btn danger sm" onClick={() => { setRemove(true); setFile(null); }}>Remove</button>}
        </div>
      </div>
      <div className="form-grid">
        <Field label="Full name" error={fe.name}>{(p) => <input {...p} className="input" value={f.name} onChange={set('name')} />}</Field>
        <Field label="Email" error={fe.email}>{(p) => <input {...p} className="input" type="email" value={f.email} onChange={set('email')} />}</Field>
        <Field label="Bio" error={fe.bio} className="full">{(p) => <textarea {...p} className="input" value={f.bio} onChange={set('bio')} maxLength={240} />}</Field>
        <Field label="Gender">{(p) => <select {...p} className="input" value={f.gender} onChange={set('gender')}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select>}</Field>
        <Field label="Date of birth" error={fe.birthDate}>{(p) => <input {...p} className="input" type="date" value={f.birthDate} onChange={set('birthDate')} />}</Field>
        <Field label={`Height (${L.length})`} error={fe.heightCm}>{(p) => <input {...p} className="input" type="number" step="0.1" inputMode="decimal" value={f.height} onChange={set('height')} />}</Field>
        <Field label={`Weight (${L.weight})`} error={fe.weightKg}>{(p) => <input {...p} className="input" type="number" step="0.1" inputMode="decimal" value={f.weight} onChange={set('weight')} />}</Field>
        <Field label="Fitness level">{(p) => <select {...p} className="input" value={f.fitnessLevel} onChange={set('fitnessLevel')}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select>}</Field>
      </div>
      <div className="cluster"><button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button><Link to={`/community/users/${user.id}`} className="btn ghost">View public profile</Link></div>
    </form>
  );
}

function usePrefs() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  return async (patch, msg = 'Settings saved') => {
    try { const { data } = await api.put('/users/me/settings', patch); setUser(data.user); if (msg) toast.success(msg); } catch (e) { toast.error(errMsg(e)); }
  };
}

function PreferencesTab() {
  const { user, units } = useAuth();
  const save = usePrefs();
  const p = user.preferences;
  const [cal, setCal] = useState(p.dailyCalorieTarget);
  const [wk, setWk] = useState(p.weeklyWorkoutTarget);
  return (
    <div className="card stack">
      <div><h2>Preferences</h2><p className="muted">Units, theme and your daily targets.</p></div>
      <div className="field"><span className="label" id="u-l">Units of measurement</span>
        <div className="seg" role="group" aria-labelledby="u-l"><button type="button" aria-pressed={units === 'metric'} onClick={() => save({ preferences: { units: 'metric' } })}>Metric (kg, cm)</button><button type="button" aria-pressed={units === 'imperial'} onClick={() => save({ preferences: { units: 'imperial' } })}>Imperial (lb, in)</button></div>
      </div>
      <div className="field"><span className="label" id="t-l">Theme</span>
        <div className="seg" role="group" aria-labelledby="t-l">{[['dark', 'Dark'], ['light', 'Light'], ['system', 'Match device']].map(([v, l]) => <button key={v} type="button" aria-pressed={p.theme === v} onClick={() => save({ preferences: { theme: v } }, 'Theme updated')}>{l}</button>)}</div>
      </div>
      <form className="form-grid" onSubmit={(e) => { e.preventDefault(); save({ preferences: { dailyCalorieTarget: Number(cal), weeklyWorkoutTarget: Number(wk) } }); }}>
        <Field label="Daily calorie target (kcal)">{(pp) => <input {...pp} className="input" type="number" min="800" max="10000" value={cal} onChange={(e) => setCal(e.target.value)} />}</Field>
        <Field label="Workouts per week">{(pp) => <input {...pp} className="input" type="number" min="1" max="14" value={wk} onChange={(e) => setWk(e.target.value)} />}</Field>
        <div className="full"><button className="btn">Save targets</button></div>
      </form>
    </div>
  );
}

function NotificationsTab() {
  const { user } = useAuth();
  const save = usePrefs();
  const n = user.preferences.notifications;
  const rows = [['workouts', 'Workout completions', 'When you finish a workout'], ['goals', 'Goal achievements', 'When you reach a goal'], ['social', 'Followers and forum replies', 'New followers and replies to your posts'], ['reminders', 'Reminders', 'Your workout, meal and goal reminders'], ['system', 'Support and updates', 'Replies from support and account messages']];
  return (
    <div className="card">
      <div style={{ marginBottom: 8 }}><h2>Notifications</h2><p className="muted">Choose which activity creates a notification.</p></div>
      <div className="row-setting"><div><strong>All notifications</strong><small>Turn everything on or off</small></div><Switch checked={n.enabled} onChange={(v) => save({ preferences: { notifications: { enabled: v } } })} label="All notifications" /></div>
      {rows.map(([k, l, d]) => <div className="row-setting" key={k} style={{ opacity: n.enabled ? 1 : 0.5 }}><div><strong>{l}</strong><small>{d}</small></div><Switch checked={n[k]} onChange={(v) => save({ preferences: { notifications: { [k]: v } } })} label={l} /></div>)}
    </div>
  );
}

function DeleteAccount({ onClose }) {
  const { logout } = useAuth();
  const toast = useToast();
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await api.delete('/users/me', { data: { password: pw } }); toast.success('Your account was deleted'); logout(); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <Modal title="Delete your account?" onClose={onClose} narrow>
      <form onSubmit={go} className="stack">
        <p className="muted">This permanently deletes your profile, workouts, meals, progress, goals and posts. It cannot be undone. Download your data first if you want a copy.</p>
        {err && <div className="alert error" role="alert">{err}</div>}
        <Field label="Enter your password to confirm">{(p) => <input {...p} className="input" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn danger solid" disabled={busy || !pw}>{busy ? 'Deleting...' : 'Delete everything'}</button></div>
      </form>
    </Modal>
  );
}

function PrivacyTab() {
  const { user } = useAuth();
  const toast = useToast();
  const save = usePrefs();
  const [del, setDel] = useState(false);
  const pr = user.privacy;
  const exportData = async () => { try { await download('/users/me/export', {}, 'fittrack-my-data.json'); toast.success('Your data was downloaded'); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="stack">
      <div className="card">
        <div style={{ marginBottom: 8 }}><h2>Privacy and sharing</h2><p className="muted">You decide what other members can see.</p></div>
        <div className="row-setting"><div><strong>Public profile</strong><small>When off, others only see your name and picture</small></div><Switch checked={pr.profileVisibility === 'public'} onChange={(v) => save({ privacy: { profileVisibility: v ? 'public' : 'private' } })} label="Public profile" /></div>
        <div className="row-setting" style={{ opacity: pr.profileVisibility === 'public' ? 1 : 0.5 }}><div><strong>Share completed workouts</strong><small>Show your latest workouts on your profile</small></div><Switch checked={pr.shareWorkouts} onChange={(v) => save({ privacy: { shareWorkouts: v } })} label="Share completed workouts" /></div>
        <div className="row-setting" style={{ opacity: pr.profileVisibility === 'public' ? 1 : 0.5 }}><div><strong>Share weight log</strong><small>Show your recent weigh-ins on your profile</small></div><Switch checked={pr.shareProgress} onChange={(v) => save({ privacy: { shareProgress: v } })} label="Share weight log" /></div>
      </div>
      <div className="card stack-sm">
        <h2>Your data</h2>
        <p className="muted">You agreed to the <Link to="/privacy" target="_blank"><b>privacy policy</b></Link> on {user.consent?.acceptedAt ? new Date(user.consent.acceptedAt).toLocaleDateString() : 'sign up'}. Withdraw consent any time by deleting your account.</p>
        <div className="cluster"><button type="button" className="btn ghost" onClick={exportData}><Download size={18} /> Download my data</button><button type="button" className="btn danger" onClick={() => setDel(true)}><Trash2 size={18} /> Delete my account</button></div>
      </div>
      {del && <DeleteAccount onClose={() => setDel(false)} />}
    </div>
  );
}

function SecurityTab() {
  const { saveToken } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (f.newPassword !== f.confirm) return setFe({ confirm: 'Passwords do not match' });
    setBusy(true); setError(''); setFe({});
    try { const { data } = await api.put('/users/me/password', { currentPassword: f.currentPassword, newPassword: f.newPassword }); saveToken(data.token); setF({ currentPassword: '', newPassword: '', confirm: '' }); toast.success('Password updated'); } catch (x) { setError(errMsg(x)); setFe(fieldErrors(x)); } finally { setBusy(false); }
    return undefined;
  };
  return (
    <form onSubmit={submit} className="card stack" style={{ maxWidth: 520 }} noValidate>
      <div><h2>Password</h2><p className="muted">Use at least 8 characters with a letter and a number.</p></div>
      {error && <div className="alert error" role="alert">{error}</div>}
      <Field label="Current password" error={fe.currentPassword}>{(p) => <input {...p} className="input" type="password" autoComplete="current-password" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} />}</Field>
      <Field label="New password" error={fe.newPassword}>{(p) => <input {...p} className="input" type="password" autoComplete="new-password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} />}</Field>
      <Field label="Confirm new password" error={fe.confirm}>{(p) => <input {...p} className="input" type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />}</Field>
      <button className="btn" style={{ width: 'fit-content' }} disabled={busy}>{busy ? 'Updating...' : 'Update password'}</button>
    </form>
  );
}

const TABS = [['profile', 'Profile', ProfileTab], ['prefs', 'Preferences', PreferencesTab], ['notify', 'Notifications', NotificationsTab], ['privacy', 'Privacy and data', PrivacyTab], ['security', 'Security', SecurityTab]];

export default function SettingsPage() {
  const [tab, setTab] = useState('profile');
  const Cur = TABS.find((t) => t[0] === tab)[2];
  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <PageHead title="Settings">Manage your profile, preferences, privacy and security.</PageHead>
      <div className="seg" role="group" aria-label="Settings sections" style={{ width: 'fit-content', maxWidth: '100%' }}>
        {TABS.map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <div><Cur /></div>
    </div>
  );
}
