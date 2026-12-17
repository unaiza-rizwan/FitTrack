import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Dumbbell, Salad, Users, Search } from 'lucide-react';
import useApi from '../utils/useApi';
import useDebounce from '../utils/useDebounce';
import { fmtDate, cap } from '../utils/format';
import { Avatar, Empty, ErrorBox, Field, PageHead, Skeleton } from '../components/ui';
import { FollowButton } from './Community';

const CATS = ['strength', 'cardio', 'yoga', 'hiit', 'flexibility', 'sports', 'other'];
const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function SearchPage() {
  const [sp, setSp] = useSearchParams();
  const [f, setF] = useState({ q: sp.get('q') || '', type: 'all', category: '', mealType: '', from: '', to: '', sort: '-date' });
  const dq = useDebounce(f.q);
  useEffect(() => { setF((x) => ({ ...x, q: sp.get('q') || '' })); }, [sp]);
  const params = useMemo(() => ({ ...f, q: dq }), [f, dq]);
  const hasInput = dq || f.category || f.mealType || f.from || f.to;
  const { data, loading, error, reload } = useApi('/search', params, { skip: !hasInput });
  const set = (k) => (e) => { const v = e.target.value; setF({ ...f, [k]: v }); if (k === 'q') setSp(v ? { q: v } : {}, { replace: true }); };
  const total = data ? data.workouts.length + data.nutrition.length + data.users.length : 0;

  return (
    <div className="page">
      <PageHead title="Search">Find workouts, nutrition entries and other members, then narrow the results with filters.</PageHead>
      <section className="card">
        <div className="filters">
          <Field label="Search" className="grow2">{(p) => <input {...p} className="input" type="search" value={f.q} onChange={set('q')} placeholder="Try bench, rice or a username" autoFocus />}</Field>
          <Field label="Look in">{(p) => <select {...p} className="input" value={f.type} onChange={set('type')}><option value="all">Everything</option><option value="workouts">Workouts</option><option value="nutrition">Nutrition</option><option value="users">People</option></select>}</Field>
          <Field label="Workout category">{(p) => <select {...p} className="input" value={f.category} onChange={set('category')}><option value="">Any</option>{CATS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select>}</Field>
          <Field label="Meal type">{(p) => <select {...p} className="input" value={f.mealType} onChange={set('mealType')}><option value="">Any</option>{MEALS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select>}</Field>
          <Field label="From">{(p) => <input {...p} className="input" type="date" value={f.from} onChange={set('from')} />}</Field>
          <Field label="To">{(p) => <input {...p} className="input" type="date" value={f.to} onChange={set('to')} />}</Field>
          <Field label="Sort workouts">{(p) => <select {...p} className="input" value={f.sort} onChange={set('sort')}><option value="-date">Newest first</option><option value="date">Oldest first</option><option value="name">Name A to Z</option><option value="-durationMin">Longest first</option></select>}</Field>
        </div>
      </section>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!hasInput ? <section className="card"><Empty icon={Search} title="Start typing to search">You can also filter by date or category without a search term.</Empty></section>
        : loading && !data ? <Skeleton h={70} count={3} />
        : data && total === 0 ? <section className="card"><Empty icon={Search} title="No results">Nothing matches "{data.query}" with these filters.</Empty></section>
        : data && (
          <div className="stack" style={{ opacity: loading ? 0.6 : 1 }}>
            {data.workouts.length > 0 && <section className="card"><div className="card-head"><h2>Workouts</h2><span className="chip">{data.workouts.length}</span></div><div className="list">{data.workouts.map((w) => <Link key={w.id} to="/workouts" className="list-item" style={{ textDecoration: 'none' }}><span className="badge-ico"><Dumbbell size={20} /></span><div className="grow"><strong>{w.name}</strong><span>{fmtDate(w.date)} &middot; {cap(w.category)} &middot; {w.exercises.map((e) => e.name).slice(0, 3).join(', ')}</span></div><span className={`chip ${w.status === 'completed' ? 'ok' : 'warn'}`}>{w.status}</span></Link>)}</div></section>}
            {data.nutrition.length > 0 && <section className="card"><div className="card-head"><h2>Nutrition</h2><span className="chip">{data.nutrition.length}</span></div><div className="list">{data.nutrition.map((m) => <Link key={m.id} to="/nutrition" className="list-item" style={{ textDecoration: 'none' }}><span className="badge-ico"><Salad size={20} /></span><div className="grow"><strong>{cap(m.mealType)}: {m.items.map((i) => i.name).join(', ')}</strong><span>{fmtDate(m.date)}</span></div><b>{m.calories} kcal</b></Link>)}</div></section>}
            {data.users.length > 0 && <section className="card"><div className="card-head"><h2>People</h2><span className="chip">{data.users.length}</span></div><div className="list">{data.users.map((u) => <div key={u.id} className="list-item"><Avatar user={u} /><Link to={`/community/users/${u.id}`} className="grow" style={{ textDecoration: 'none' }}><strong>{u.name}</strong><span>@{u.username}{u.isPrivate ? ' · private' : ''}</span></Link><FollowButton user={u} small /></div>)}</div></section>}
          </div>
        )}
    </div>
  );
}
