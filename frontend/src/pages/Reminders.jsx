import { useState } from 'react';
import { Plus, Pencil, Trash2, AlarmClock, BellRing } from 'lucide-react';
import api, { errMsg, fieldErrors } from '../api';
import useApi from '../utils/useApi';
import { useToast } from '../context/ToastContext';
import { cap } from '../utils/format';
import { Confirm, Empty, ErrorBox, Field, Modal, PageHead, Skeleton, Switch } from '../components/ui';

const DAYS = [['S', 'Sunday'], ['M', 'Monday'], ['T', 'Tuesday'], ['W', 'Wednesday'], ['T', 'Thursday'], ['F', 'Friday'], ['S', 'Saturday']];
const TYPES = [['workout', 'Workout'], ['meal', 'Meal time'], ['goal', 'Goal check-in'], ['other', 'Other']];
const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };

function ReminderForm({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(initial ? { title: initial.title, type: initial.type, time: initial.time, days: initial.days } : { title: '', type: 'workout', time: '07:00', days: [1, 2, 3, 4, 5] });
  const [busy, setBusy] = useState(false);
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');
  const toggle = (d) => setF({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d].sort() });
  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setFe({ title: 'Give the reminder a title' });
    if (!f.days.length) return setFe({ days: 'Pick at least one day' });
    setBusy(true); setError(''); setFe({});
    const body = { ...f, title: f.title.trim(), tzOffset: new Date().getTimezoneOffset() };
    try { if (initial) await api.put(`/reminders/${initial.id}`, body); else await api.post('/reminders', body); toast.success(initial ? 'Reminder updated' : 'Reminder added'); onSaved(); } catch (x) { setError(errMsg(x)); setFe(fieldErrors(x)); } finally { setBusy(false); }
    return undefined;
  };
  return (
    <Modal title={initial ? 'Edit reminder' : 'New reminder'} onClose={onClose} narrow>
      <form onSubmit={submit} className="stack" noValidate>
        {error && <div className="alert error" role="alert">{error}</div>}
        <Field label="Title" error={fe.title}>{(p) => <input {...p} className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Morning workout" maxLength={100} />}</Field>
        <div className="form-grid">
          <Field label="Type">{(p) => <select {...p} className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}</Field>
          <Field label="Time" error={fe.time}>{(p) => <input {...p} className="input" type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} required />}</Field>
        </div>
        <div className="field"><span className="label" id="days-l">Repeat on</span>
          <div className="day-pick" role="group" aria-labelledby="days-l">{DAYS.map(([s, full], d) => <button key={d} type="button" aria-pressed={f.days.includes(d)} aria-label={full} onClick={() => toggle(d)}>{s}</button>)}</div>
          {fe.days && <span className="field-error" role="alert">{fe.days}</span>}
        </div>
        <div className="modal-foot" style={{ paddingTop: 0 }}><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save reminder'}</button></div>
      </form>
    </Modal>
  );
}

export default function Reminders() {
  const toast = useToast();
  const { data, error, reload } = useApi('/reminders');
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
  const [permState, setPermState] = useState(perm);
  const ask = async () => { const r = await Notification.requestPermission(); setPermState(r); if (r === 'granted') toast.success('Browser alerts are on'); };
  const toggle = async (r) => { try { await api.patch(`/reminders/${r.id}/toggle`); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const remove = async () => { try { await api.delete(`/reminders/${del.id}`); toast.success('Reminder deleted'); setDel(null); reload(); } catch (e) { toast.error(errMsg(e)); setDel(null); } };

  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <PageHead title="Reminders" action={<button type="button" className="btn" onClick={() => setEdit({})}><Plus size={18} /> New reminder</button>}>
        Get an alert for workouts, meal times and goal check-ins. Alerts appear in your notifications.
      </PageHead>
      {permState === 'default' && <div className="alert info between"><span>Turn on browser alerts to see reminders even when FitTrack is in another tab.</span><button type="button" className="btn sm" onClick={ask}><BellRing size={16} /> Turn on alerts</button></div>}
      {permState === 'denied' && <div className="alert">Browser alerts are blocked. Reminders still arrive inside FitTrack. Allow notifications for this site in your browser settings to also get pop-ups.</div>}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? <Skeleton h={80} count={3} /> : data.items.length === 0 ? <section className="card"><Empty icon={AlarmClock} title="No reminders yet" action={<button type="button" className="btn sm" onClick={() => setEdit({})}>Add a reminder</button>}>Pick a time and the days you want to be nudged.</Empty></section> : (
        <section className="card"><div className="list">
          {data.items.map((r) => (
            <div key={r.id} className="list-item" style={{ opacity: r.enabled ? 1 : 0.55 }}>
              <span className="badge-ico"><AlarmClock size={20} aria-hidden="true" /></span>
              <div className="grow"><strong>{r.title}</strong><span>{fmtTime(r.time)} &middot; {r.days.length === 7 ? 'Every day' : r.days.map((d) => DAYS[d][1].slice(0, 3)).join(', ')} &middot; {cap(r.type)}</span></div>
              <Switch checked={r.enabled} onChange={() => toggle(r)} label={`${r.enabled ? 'Turn off' : 'Turn on'} ${r.title}`} />
              <button type="button" className="btn ghost icon sm" onClick={() => setEdit(r)} aria-label={`Edit ${r.title}`}><Pencil size={15} /></button>
              <button type="button" className="btn danger icon sm" onClick={() => setDel(r)} aria-label={`Delete ${r.title}`}><Trash2 size={15} /></button>
            </div>
          ))}
        </div></section>
      )}
      {edit && <ReminderForm initial={edit.id ? edit : null} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
      {del && <Confirm title="Delete reminder?" message={`"${del.title}" will stop alerting you.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}
