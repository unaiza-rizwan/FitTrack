import { useState } from 'react';
import { Plus, Pencil, Trash2, Target, Trophy, Scale, Dumbbell, Flag } from 'lucide-react';
import api, { errMsg, fieldErrors } from '../api';
import useApi from '../utils/useApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { showWeight, saveWeight } from '../utils/units';
import { fmtDate, num, dayKey } from '../utils/format';
import { Confirm, Empty, ErrorBox, Field, Modal, PageHead, Skeleton } from '../components/ui';

const ICON = { weight: Scale, workouts: Dumbbell, custom: Flag };

function GoalForm({ initial, onClose, onSaved }) {
  const { units } = useAuth();
  const toast = useToast();
  const lb = units === 'imperial';
  const [f, setF] = useState(() => initial ? {
    title: initial.title, type: initial.type, direction: initial.direction, target: initial.type === 'weight' ? showWeight(initial.target, units) : initial.target,
    startValue: initial.startValue, unit: initial.unit, deadline: initial.deadline ? dayKey(initial.deadline) : '',
  } : { title: '', type: 'workouts', direction: 'increase', target: '', startValue: 0, unit: '', deadline: '' });
  const [busy, setBusy] = useState(false);
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setFe({ title: 'Give your goal a title' });
    if (f.target === '' || Number.isNaN(Number(f.target))) return setFe({ target: 'Set a numeric target' });
    const body = { title: f.title.trim(), type: f.type, direction: f.direction, deadline: f.deadline || undefined, unit: f.unit };
    body.target = f.type === 'weight' ? saveWeight(f.target, units) : Number(f.target);
    if (f.type === 'custom') body.startValue = Number(f.startValue) || 0;
    if (f.type === 'weight') body.direction = undefined;
    setBusy(true); setError(''); setFe({});
    try {
      if (initial) await api.put(`/goals/${initial.id}`, body); else await api.post('/goals', body);
      toast.success(initial ? 'Goal updated' : 'Goal created');
      onSaved();
    } catch (err) { setError(errMsg(err)); setFe(fieldErrors(err)); } finally { setBusy(false); }
    return undefined;
  };

  return (
    <Modal title={initial ? 'Edit goal' : 'New goal'} onClose={onClose} narrow>
      <form onSubmit={submit} className="stack" noValidate>
        {error && <div className="alert error" role="alert">{error}</div>}
        <Field label="Goal title" error={fe.title}>{(p) => <input {...p} className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Run 5K under 25 minutes" maxLength={100} />}</Field>
        {!initial && (
          <Field label="Goal type" hint={f.type === 'weight' ? 'Updates automatically when you log your weight.' : f.type === 'workouts' ? 'Counts workouts you complete from now on.' : 'You update the current value yourself.'}>
            {(p) => <select {...p} className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="workouts">Complete a number of workouts</option><option value="weight">Reach a body weight</option><option value="custom">Custom target</option></select>}
          </Field>
        )}
        <div className="form-grid">
          <Field label={f.type === 'weight' ? `Target weight (${lb ? 'lb' : 'kg'})` : 'Target'} error={fe.target}>{(p) => <input {...p} className="input" type="number" step="any" inputMode="decimal" value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} />}</Field>
          {f.type === 'custom' && <Field label="Starting value">{(p) => <input {...p} className="input" type="number" step="any" inputMode="decimal" value={f.startValue} onChange={(e) => setF({ ...f, startValue: e.target.value })} />}</Field>}
          {f.type === 'custom' && <Field label="Unit">{(p) => <input {...p} className="input" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} placeholder="min, km, reps" />}</Field>}
          {f.type === 'custom' && <Field label="Direction">{(p) => <select {...p} className="input" value={f.direction} onChange={(e) => setF({ ...f, direction: e.target.value })}><option value="increase">Get higher</option><option value="decrease">Get lower</option></select>}</Field>}
          <Field label="Deadline (optional)" error={fe.deadline}>{(p) => <input {...p} className="input" type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} />}</Field>
        </div>
        <div className="modal-foot" style={{ paddingTop: 0 }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : initial ? 'Save changes' : 'Create goal'}</button>
        </div>
      </form>
    </Modal>
  );
}

function UpdateValue({ goal, onClose, onSaved }) {
  const toast = useToast();
  const [v, setV] = useState(goal.current);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await api.patch(`/goals/${goal.id}/progress`, { current: Number(v) }); toast.success('Progress updated'); window.dispatchEvent(new Event('notifications:changed')); onSaved(); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <Modal title="Update progress" onClose={onClose} narrow>
      <form onSubmit={submit} className="stack">
        {err && <div className="alert error" role="alert">{err}</div>}
        <Field label={`Current value${goal.unit ? ` (${goal.unit})` : ''}`} hint={`Target: ${goal.target}${goal.unit ? ` ${goal.unit}` : ''}`}>{(p) => <input {...p} className="input" type="number" step="any" value={v} onChange={(e) => setV(e.target.value)} />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={busy}>Save</button></div>
      </form>
    </Modal>
  );
}

export default function Goals() {
  const { units } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/goals');
  const [edit, setEdit] = useState(null);
  const [upd, setUpd] = useState(null);
  const [del, setDel] = useState(null);
  const remove = async () => { try { await api.delete(`/goals/${del.id}`); toast.success('Goal deleted'); setDel(null); reload(); } catch (e) { toast.error(errMsg(e)); setDel(null); } };
  const disp = (g, v) => (g.type === 'weight' ? num(showWeight(v, units), 1) : num(v, 1));
  const unit = (g) => (g.type === 'weight' ? (units === 'imperial' ? 'lb' : 'kg') : g.unit);

  const active = (data?.items || []).filter((g) => g.status === 'active');
  const done = (data?.items || []).filter((g) => g.status === 'achieved');

  return (
    <div className="page">
      <PageHead title="Goals" action={<button type="button" className="btn" onClick={() => setEdit({})}><Plus size={18} /> New goal</button>}>Set targets, watch the bar fill, and get a notification when you reach them.</PageHead>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data ? <Skeleton h={140} count={2} /> : data && data.items.length === 0 ? (
        <section className="card"><Empty icon={Target} title="No goals yet" action={<button type="button" className="btn sm" onClick={() => setEdit({})}>Create your first goal</button>}>A good goal is specific: "Complete 12 workouts this month" or "Reach 75 kg".</Empty></section>
      ) : data && (
        <>
          <div className="grid cols-2">
            {active.map((g) => { const I = ICON[g.type]; return (
              <article key={g.id} className="card item-card">
                <div className="between"><span className="badge-ico"><I size={20} aria-hidden="true" /></span>{g.deadline && <span className="chip">Due {fmtDate(g.deadline)}</span>}</div>
                <h3>{g.title}</h3>
                <div>
                  <div className="between"><span className="stat"><span className="v" style={{ fontSize: '1.6rem' }}>{disp(g, g.current)}<small>/ {disp(g, g.target)} {unit(g)}</small></span></span><b>{g.percent}%</b></div>
                  <div className="progress" role="progressbar" aria-valuenow={g.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${g.title} progress`} style={{ marginTop: 10 }}><i style={{ width: `${g.percent}%` }} /></div>
                </div>
                <div className="cluster">
                  {g.type === 'custom' && <button type="button" className="btn sm soft" onClick={() => setUpd(g)}>Update value</button>}
                  <button type="button" className="btn sm ghost icon" onClick={() => setEdit(g)} aria-label={`Edit ${g.title}`}><Pencil size={15} /></button>
                  <button type="button" className="btn sm danger icon" onClick={() => setDel(g)} aria-label={`Delete ${g.title}`}><Trash2 size={15} /></button>
                </div>
              </article>
            ); })}
          </div>
          {done.length > 0 && (
            <section className="card">
              <div className="card-head"><h2>Achieved</h2><span className="chip ok">{done.length}</span></div>
              <div className="list">{done.map((g) => (
                <div key={g.id} className="list-item"><span className="badge-ico"><Trophy size={20} aria-hidden="true" /></span><div className="grow"><strong>{g.title}</strong><span>Reached {fmtDate(g.achievedAt)}</span></div>
                  <button type="button" className="btn sm danger icon" onClick={() => setDel(g)} aria-label={`Delete ${g.title}`}><Trash2 size={15} /></button></div>
              ))}</div>
            </section>
          )}
        </>
      )}
      {edit && <GoalForm initial={edit.id ? edit : null} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
      {upd && <UpdateValue goal={upd} onClose={() => setUpd(null)} onSaved={() => { setUpd(null); reload(); }} />}
      {del && <Confirm title="Delete goal?" message={`"${del.title}" will be removed permanently.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}
