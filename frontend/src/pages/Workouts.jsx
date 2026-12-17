import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Pencil, Trash2, CheckCircle2, Undo2, Dumbbell, X, Search, Sparkles, Info } from 'lucide-react';
import api, { errMsg, fieldErrors, localToday } from '../api';
import useApi from '../utils/useApi';
import useDebounce from '../utils/useDebounce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { showWeight, saveWeight, unitLabels } from '../utils/units';
import { fmtDate, cap, dayKey } from '../utils/format';
import { Confirm, Empty, ErrorBox, Field, Modal, PageHead, Pager, Skeleton } from '../components/ui';
import { EXERCISES, findExercise, effort } from '../data/exercises';
import { PLANS, dayToExercises } from '../data/plans';
import { celebrate } from '../components/fx';

const CATS = ['strength', 'cardio', 'yoga', 'hiit', 'flexibility', 'sports', 'other'];
const blankEx = () => ({ name: '', sets: 3, reps: 10, weight: '', notes: '' });

function TagInput({ value, onChange }) {
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim().toLowerCase().replace(/^#/, '');
    if (t && !value.includes(t) && value.length < 10) onChange([...value, t]);
    setText('');
  };
  return (
    <div className="tag-input">
      {value.map((t) => <span key={t} className="chip lime">#{t}<button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove tag ${t}`}><X size={12} /></button></span>)}
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={value.length ? '' : 'Add a tag and press Enter'} aria-label="Add tag"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)); }}
        onBlur={add} />
    </div>
  );
}

function WorkoutForm({ initial, onClose, onSaved }) {
  const { units } = useAuth();
  const toast = useToast();
  const wl = unitLabels(units).weight;
  const [f, setF] = useState(() => initial ? {
    name: initial.name, category: initial.category, tags: initial.tags || [], date: dayKey(initial.date), durationMin: initial.durationMin || '', caloriesBurned: initial.caloriesBurned || '', notes: initial.notes || '',
    exercises: initial.exercises.map((e) => ({ name: e.name, sets: e.sets, reps: e.reps, weight: e.weight ? showWeight(e.weight, units) : '', notes: e.notes || '' })),
  } : { name: '', category: 'strength', tags: [], date: localToday(), durationMin: '', caloriesBurned: '', notes: '', exercises: [blankEx()] });
  const [busy, setBusy] = useState(false);
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');

  const setEx = (i, k, v) => setF({
    ...f,
    exercises: f.exercises.map((e, j) => {
      if (j !== i) return e;
      const next = { ...e, [k]: v };
      // Picking a known exercise fills sensible sets/reps if the row is still untouched
      const lib = k === 'name' ? findExercise(v) : null;
      if (lib && Number(e.sets) === 3 && Number(e.reps) === 10) { next.sets = lib.unit === 'min' ? 1 : lib.sets; next.reps = lib.unit === 'min' ? 1 : lib.unit === 'sec' ? 1 : lib.reps; }
      return next;
    }),
  });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setFe({ name: 'Give the workout a name' });
    if (f.exercises.some((x) => !x.name.trim())) return setFe({ exercises: 'Every exercise needs a name, or remove the empty row' });
    const body = {
      name: f.name.trim(), category: f.category, tags: f.tags, date: f.date, notes: f.notes,
      durationMin: Number(f.durationMin) || 0, caloriesBurned: Number(f.caloriesBurned) || 0,
      exercises: f.exercises.map((x) => ({ name: x.name.trim(), sets: Number(x.sets) || 0, reps: Number(x.reps) || 0, weight: saveWeight(x.weight, units) || 0, notes: x.notes })),
    };
    setBusy(true); setError(''); setFe({});
    try {
      if (initial) await api.put(`/workouts/${initial.id}`, body); else await api.post('/workouts', body);
      toast.success(initial ? 'Workout updated' : 'Workout added');
      onSaved();
    } catch (err) { setError(errMsg(err)); setFe(fieldErrors(err)); } finally { setBusy(false); }
    return undefined;
  };

  return (
    <Modal title={initial ? 'Edit workout' : 'New workout'} onClose={onClose}>
      <form onSubmit={submit} className="stack" noValidate>
        <datalist id="exercise-names">{EXERCISES.map((e) => <option key={e.id} value={e.name}>{e.group}</option>)}</datalist>
        {error && <div className="alert error" role="alert">{error}</div>}
        <div className="form-grid">
          <Field label="Workout name" error={fe.name} className="full">{(p) => <input {...p} className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Upper body strength" maxLength={80} />}</Field>
          <Field label="Category">{(p) => <select {...p} className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select>}</Field>
          <Field label="Date" error={fe.date}>{(p) => <input {...p} className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />}</Field>
          <Field label="Duration (minutes)" error={fe.durationMin}>{(p) => <input {...p} className="input" type="number" min="0" max="1440" inputMode="numeric" value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: e.target.value })} />}</Field>
          <Field label="Calories burned (optional)">{(p) => <input {...p} className="input" type="number" min="0" inputMode="numeric" value={f.caloriesBurned} onChange={(e) => setF({ ...f, caloriesBurned: e.target.value })} />}</Field>
          <div className="field full"><span className="label" id="tags-l">Tags</span><TagInput value={f.tags} onChange={(tags) => setF({ ...f, tags })} /></div>
        </div>

        <div className="stack-sm">
          <div className="between"><h3>Exercises</h3><button type="button" className="btn ghost sm" onClick={() => setF({ ...f, exercises: [...f.exercises, blankEx()] })}><Plus size={16} /> Add exercise</button></div>
          {fe.exercises && <span className="field-error" role="alert">{fe.exercises}</span>}
          {f.exercises.length === 0 && <p className="muted">No exercises yet. Add a movement. Not sure what to do? Type a body part like "squat" or open the <Link to="/guide">Starter guide</Link>.</p>}
          {f.exercises.map((x, i) => (
            <div key={i} className="sub-row" role="group" aria-label={`Exercise ${i + 1}`}>
              <Field label="Exercise">{(p) => <input {...p} className="input" list="exercise-names" value={x.name} onChange={(e) => setEx(i, 'name', e.target.value)} placeholder="Start typing, e.g. squat" />}</Field>
              <Field label="Sets">{(p) => <input {...p} className="input" type="number" min="0" inputMode="numeric" value={x.sets} onChange={(e) => setEx(i, 'sets', e.target.value)} />}</Field>
              <Field label="Reps">{(p) => <input {...p} className="input" type="number" min="0" inputMode="numeric" value={x.reps} onChange={(e) => setEx(i, 'reps', e.target.value)} />}</Field>
              <Field label={`Weight (${wl})`}>{(p) => <input {...p} className="input" type="number" min="0" step="0.5" inputMode="decimal" value={x.weight} onChange={(e) => setEx(i, 'weight', e.target.value)} />}</Field>
              <Field label="Notes">{(p) => <input {...p} className="input" value={x.notes} onChange={(e) => setEx(i, 'notes', e.target.value)} placeholder="Tempo, cues" />}</Field>
              <button type="button" className="btn danger icon sm" onClick={() => setF({ ...f, exercises: f.exercises.filter((_, j) => j !== i) })} aria-label={`Remove exercise ${i + 1}`}><Trash2 size={16} /></button>
              {findExercise(x.name) && (
                <p className="ex-tip"><Info size={14} aria-hidden="true" /> <span><b>{findExercise(x.name).group}, {findExercise(x.name).level.toLowerCase()}.</b> Try {effort(findExercise(x.name))}. {findExercise(x.name).tip}</span></p>
              )}
            </div>
          ))}
        </div>

        <Field label="Workout notes">{(p) => <textarea {...p} className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} maxLength={1000} placeholder="How did it feel?" />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : initial ? 'Save changes' : 'Add workout'}</button>
        </div>
      </form>
    </Modal>
  );
}

function PlanPicker({ onClose, onAdded }) {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const add = async (plan, day) => {
    setBusy(`${plan.id}-${day.name}`);
    try {
      await api.post('/workouts', { name: day.name, category: day.category, tags: ['starter'], date: localToday(), notes: `From the "${plan.title}" plan`, durationMin: 0, caloriesBurned: 0, exercises: dayToExercises(day) });
      toast.success(`Added "${day.name}" to your workouts`);
      onAdded();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); }
  };
  return (
    <Modal title="Start from a ready plan" onClose={onClose}>
      <p className="muted">New to training? Pick a plan and tap a day to add it for today. You can edit it afterwards.</p>
      <div className="stack">
        {PLANS.map((p) => (
          <section key={p.id} className="plan-card">
            <div className="between"><h3>{p.title}</h3><span className="chip lime">{p.goal}</span></div>
            <p className="muted">{p.blurb}</p>
            {p.days.map((d) => (
              <div key={d.name} className="plan-day">
                <div><b>{d.name}</b><div className="tiny muted">{d.exercises.join(', ')}</div></div>
                <button type="button" className="btn sm" disabled={!!busy} onClick={() => add(p, d)}>{busy === `${p.id}-${d.name}` ? 'Adding...' : 'Add for today'}</button>
              </div>
            ))}
          </section>
        ))}
      </div>
    </Modal>
  );
}

export default function Workouts() {
  const { units } = useAuth();
  const toast = useToast();
  const wl = unitLabels(units).weight;
  const [sp, setSp] = useSearchParams();
  const [filters, setFilters] = useState({ q: '', category: '', tag: '', status: '', from: '', to: '', sort: '-date' });
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [editing, setEditing] = useState(sp.get('new') ? {} : null);
  const [del, setDel] = useState(null);
  const [plans, setPlans] = useState(false);
  const q = useDebounce(filters.q);
  const params = useMemo(() => ({ ...filters, q, page, limit: 9 }), [filters, q, page]);
  const { data, loading, error, reload } = useApi('/workouts', params);
  const tags = useApi('/workouts/meta/tags');

  useEffect(() => { if (sp.get('new')) { sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };
  const hasFilter = Object.entries(filters).some(([k, v]) => k !== 'sort' && v);

  const toggle = async (w) => {
    try { await api.patch(`/workouts/${w.id}/complete`); toast.success(w.status === 'completed' ? 'Marked as planned' : `${w.name} completed. Nice work!`); if (w.status !== 'completed') celebrate(); window.dispatchEvent(new Event('notifications:changed')); reload(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async () => {
    try { await api.delete(`/workouts/${del.id}`); toast.success('Workout deleted'); setDel(null); reload(); tags.reload(); } catch (e) { toast.error(errMsg(e)); setDel(null); }
  };

  return (
    <div className="page">
      <PageHead title="Workouts" action={<div className="cluster"><button type="button" className="btn soft" onClick={() => setPlans(true)}><Sparkles size={18} /> Ready plans</button><button type="button" className="btn" onClick={() => setEditing({})}><Plus size={18} /> New workout</button></div>}>
        Build routines with exercises, sets, reps and weights. Mark them done when you finish.
      </PageHead>

      <section className="card" aria-label="Filter workouts">
        <div className="filters">
          <Field label="Search" className="grow2">{(p) => <input {...p} className="input" type="search" value={filters.q} onChange={set('q')} placeholder="Name, exercise, tag or note" />}</Field>
          <button type="button" className="btn ghost" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} aria-controls="more-filters">{showFilters ? 'Hide filters' : `More filters${hasFilter ? ' (on)' : ''}`}</button>
        </div>
        <div className="filters" id="more-filters" hidden={!showFilters} style={{ marginTop: showFilters ? 14 : 0 }}>
          <Field label="Category">{(p) => <select {...p} className="input" value={filters.category} onChange={set('category')}><option value="">All</option>{CATS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select>}</Field>
          <Field label="Tag">{(p) => <select {...p} className="input" value={filters.tag} onChange={set('tag')}><option value="">All</option>{(tags.data?.tags || []).map((t) => <option key={t} value={t}>#{t}</option>)}</select>}</Field>
          <Field label="Status">{(p) => <select {...p} className="input" value={filters.status} onChange={set('status')}><option value="">All</option><option value="planned">Planned</option><option value="completed">Completed</option></select>}</Field>
          <Field label="From">{(p) => <input {...p} className="input" type="date" value={filters.from} onChange={set('from')} />}</Field>
          <Field label="To">{(p) => <input {...p} className="input" type="date" value={filters.to} onChange={set('to')} />}</Field>
          <Field label="Sort by">{(p) => <select {...p} className="input" value={filters.sort} onChange={set('sort')}><option value="-date">Newest first</option><option value="date">Oldest first</option><option value="name">Name A to Z</option><option value="-durationMin">Longest first</option></select>}</Field>
          {hasFilter && <button type="button" className="btn ghost sm" onClick={() => { setFilters({ q: '', category: '', tag: '', status: '', from: '', to: '', sort: '-date' }); setPage(1); }}>Clear filters</button>}
        </div>
      </section>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data ? <Skeleton h={190} count={3} /> : data && (
        data.items.length === 0 ? (
          <section className="card"><Empty icon={hasFilter ? Search : Dumbbell} title={hasFilter ? 'No workouts match' : 'No workouts yet'} action={!hasFilter && <div className="cluster"><button type="button" className="btn sm" onClick={() => setPlans(true)}>Start from a ready plan</button><button type="button" className="btn sm ghost" onClick={() => setEditing({})}>Build my own</button></div>}>
            {hasFilter ? 'Try different filters or clear them.' : 'Create a routine to start tracking your sets, reps and weights.'}
          </Empty></section>
        ) : (
          <>
            <div className="grid cols-3" style={{ opacity: loading ? 0.6 : 1 }}>
              {data.items.map((w) => (
                <article key={w.id} className="card item-card">
                  <div className="between">
                    <div className="cluster"><span className="chip lime">{cap(w.category)}</span><span className={`chip ${w.status === 'completed' ? 'ok' : 'warn'}`}>{w.status === 'completed' ? 'Done' : 'Planned'}</span></div>
                    <span className="muted tiny">{fmtDate(w.date)}</span>
                  </div>
                  <h3>{w.name}</h3>
                  <div>
                    {w.exercises.slice(0, 4).map((e, i) => (
                      <div key={e.id || e._id || i} className="ex-line"><span>{e.name}</span><span>{e.sets} x {e.reps}{e.weight ? ` @ ${showWeight(e.weight, units)} ${wl}` : ''}</span></div>
                    ))}
                    {w.exercises.length > 4 && <p className="muted tiny">+ {w.exercises.length - 4} more exercises</p>}
                    {w.exercises.length === 0 && <p className="muted tiny">No exercises added</p>}
                  </div>
                  <div className="cluster">{w.durationMin > 0 && <span className="chip">{w.durationMin} min</span>}{w.tags.map((t) => <span key={t} className="chip">#{t}</span>)}</div>
                  <div className="cluster" style={{ marginTop: 'auto' }}>
                    <button type="button" className="btn sm soft" onClick={() => toggle(w)}>{w.status === 'completed' ? <><Undo2 size={15} /> Undo</> : <><CheckCircle2 size={15} /> Complete</>}</button>
                    <button type="button" className="btn sm ghost icon" onClick={() => setEditing(w)} aria-label={`Edit ${w.name}`}><Pencil size={15} /></button>
                    <button type="button" className="btn sm danger icon" onClick={() => setDel(w)} aria-label={`Delete ${w.name}`}><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
            <Pager page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )
      )}

      {editing && <WorkoutForm initial={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); tags.reload(); }} />}
      {plans && <PlanPicker onClose={() => setPlans(false)} onAdded={() => { setPlans(false); reload(); tags.reload(); }} />}
      {del && <Confirm title="Delete workout?" message={`"${del.name}" will be removed permanently.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}
