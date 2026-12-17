import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Salad, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react';
import api, { errMsg, fieldErrors, localToday } from '../api';
import useApi from '../utils/useApi';
import useDebounce from '../utils/useDebounce';
import { useToast } from '../context/ToastContext';
import { fmtDate, fmtLong, cap, dayKey, num, shiftDay } from '../utils/format';
import { FOODS, findFood, scaleFood, suggestFoods } from '../data/foods';
import { mealAim } from '../utils/calc';
import { Confirm, Empty, ErrorBox, Field, Modal, PageHead, Pager, Ring, Skeleton } from '../components/ui';

const TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const blankItem = () => ({ name: '', quantity: 1, unit: 'serving', calories: '', protein: '', carbs: '', fat: '' });
const itemFromFood = (food, qty = 1) => ({ name: food.name, quantity: qty, unit: food.serving, _fid: food.id, ...scaleFood(food, qty) });

function MealForm({ initial, date, preset, presetFood, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(() => initial
    ? { mealType: initial.mealType, date: dayKey(initial.date), notes: initial.notes || '', items: initial.items.map((i) => ({ ...i })) }
    : { mealType: preset || 'breakfast', date, notes: '', items: [presetFood ? itemFromFood(presetFood) : blankItem()] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fe, setFe] = useState({});
  const setItem = (i, k, v) => setF({
    ...f,
    items: f.items.map((x, j) => {
      if (j !== i) return x;
      if (k === 'name') {
        // choosing a food from the list fills its serving size and nutrition
        const food = findFood(v);
        return food ? itemFromFood(food, Number(x.quantity) || 1) : { ...x, name: v, _fid: undefined };
      }
      if (k === 'quantity' && x._fid !== undefined) {
        const food = FOODS[x._fid];
        return { ...x, quantity: v, ...scaleFood(food, Number(v) || 0) };
      }
      // hand-editing a nutrition number detaches the item from the list
      return { ...x, [k]: v, ...(['calories', 'protein', 'carbs', 'fat'].includes(k) ? { _fid: undefined } : {}) };
    }),
  });
  const total = f.items.reduce((s, i) => s + (Number(i.calories) || 0), 0);

  const submit = async (e) => {
    e.preventDefault();
    if (f.items.length === 0 || f.items.some((i) => !i.name.trim())) return setFe({ items: 'Every food item needs a name' });
    const n = (v) => Number(v) || 0;
    const body = { mealType: f.mealType, date: f.date, notes: f.notes, items: f.items.map((i) => ({ name: i.name.trim(), unit: String(i.unit || 'serving'), quantity: n(i.quantity), calories: n(i.calories), protein: n(i.protein), carbs: n(i.carbs), fat: n(i.fat) })) };
    setBusy(true); setError(''); setFe({});
    try {
      if (initial) await api.put(`/nutrition/${initial.id}`, body); else await api.post('/nutrition', body);
      toast.success(initial ? 'Meal updated' : 'Meal logged');
      onSaved(f.date);
    } catch (err) { setError(errMsg(err)); setFe(fieldErrors(err)); } finally { setBusy(false); }
    return undefined;
  };

  return (
    <Modal title={initial ? 'Edit meal' : 'Log a meal'} onClose={onClose}>
      <form onSubmit={submit} className="stack" noValidate>
        <datalist id="food-names">{FOODS.map((x) => <option key={x.id} value={x.name}>{x.serving}</option>)}</datalist>
        {error && <div className="alert error" role="alert">{error}</div>}
        <p className="alert info tiny" style={{ margin: 0 }}>Type a food (try "roti", "daal" or "biryani") and pick it from the list. Calories, protein, carbs and fat fill in for you. Change the quantity and they update.</p>
        <div className="form-grid">
          <Field label="Meal type">{(p) => <select {...p} className="input" value={f.mealType} onChange={(e) => setF({ ...f, mealType: e.target.value })}>{TYPES.map((t) => <option key={t} value={t}>{cap(t)}</option>)}</select>}</Field>
          <Field label="Date" error={fe.date}>{(p) => <input {...p} className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />}</Field>
        </div>
        <div className="stack-sm">
          <div className="between"><h3>Food items</h3><button type="button" className="btn ghost sm" onClick={() => setF({ ...f, items: [...f.items, blankItem()] })}><Plus size={16} /> Add item</button></div>
          {fe.items && <span className="field-error" role="alert">{fe.items}</span>}
          {f.items.map((it, i) => (
            <div key={i} className="sub-row food" role="group" aria-label={`Food item ${i + 1}`}>
              <Field label="Food">{(p) => <input {...p} className="input" list="food-names" value={it.name} onChange={(e) => setItem(i, 'name', e.target.value)} placeholder="Start typing a food" />}</Field>
              <Field label="Qty">{(p) => <input {...p} className="input" type="number" min="0" step="any" inputMode="decimal" value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} />}</Field>
              <Field label="Unit">{(p) => <input {...p} className="input" value={it.unit} onChange={(e) => setItem(i, 'unit', e.target.value)} />}</Field>
              <Field label="Calories">{(p) => <input {...p} className="input" type="number" min="0" inputMode="numeric" value={it.calories} onChange={(e) => setItem(i, 'calories', e.target.value)} />}</Field>
              <Field label="Protein g">{(p) => <input {...p} className="input" type="number" min="0" step="any" inputMode="decimal" value={it.protein} onChange={(e) => setItem(i, 'protein', e.target.value)} />}</Field>
              <Field label="Carbs g">{(p) => <input {...p} className="input" type="number" min="0" step="any" inputMode="decimal" value={it.carbs} onChange={(e) => setItem(i, 'carbs', e.target.value)} />}</Field>
              <Field label="Fat g">{(p) => <input {...p} className="input" type="number" min="0" step="any" inputMode="decimal" value={it.fat} onChange={(e) => setItem(i, 'fat', e.target.value)} />}</Field>
              <button type="button" className="btn danger icon sm" onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== i) })} aria-label={`Remove food item ${i + 1}`}><Trash2 size={16} /></button>
            </div>
          ))}
          <p className="muted">Meal total: <b>{num(total)} kcal</b></p>
        </div>
        <Field label="Notes">{(p) => <textarea {...p} className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} maxLength={500} />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : initial ? 'Save changes' : 'Log meal'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Nutrition() {
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const [date, setDate] = useState(localToday());
  const [editing, setEditing] = useState(sp.get('new') ? {} : null);
  const [del, setDel] = useState(null);
  const [h, setH] = useState({ q: '', mealType: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const q = useDebounce(h.q);
  const daily = useApi('/nutrition/daily', { date });
  const hist = useApi('/nutrition', useMemo(() => ({ ...h, q, page, limit: 8 }), [h, q, page]));
  useEffect(() => { if (sp.get('new')) { sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);

  const refresh = () => { daily.reload(); hist.reload(); };
  const remove = async () => {
    try { await api.delete(`/nutrition/${del.id}`); toast.success('Meal deleted'); setDel(null); refresh(); } catch (e) { toast.error(errMsg(e)); setDel(null); }
  };
  const t = daily.data?.totals;
  const target = daily.data?.target || 2200;
  const kcalFrom = t ? { Protein: t.protein * 4, Carbs: t.carbs * 4, Fat: t.fat * 9 } : {};
  const kcalSum = Object.values(kcalFrom).reduce((a, b) => a + b, 0) || 1;
  const isToday = date === localToday();

  return (
    <div className="page">
      <PageHead title="Nutrition" action={<button type="button" className="btn" onClick={() => setEditing({})}><Plus size={18} /> Log a meal</button>}>
        Log what you eat to see calories and macros for the day.
      </PageHead>

      <section className="card">
        <div className="card-head">
          <div className="cluster">
            <button type="button" className="btn ghost icon sm" onClick={() => setDate(shiftDay(date, -1))} aria-label="Previous day"><ChevronLeft size={18} /></button>
            <h2 style={{ minWidth: 190, textAlign: 'center' }}>{isToday ? 'Today' : fmtLong(`${date}T00:00:00Z`)}</h2>
            <button type="button" className="btn ghost icon sm" onClick={() => setDate(shiftDay(date, 1))} aria-label="Next day"><ChevronRight size={18} /></button>
          </div>
          <input className="input" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} style={{ width: 'auto' }} aria-label="Pick a date" />
        </div>
        {daily.error && <ErrorBox message={daily.error} onRetry={daily.reload} />}
        {!daily.data ? <Skeleton h={140} /> : (
          <div className="grid" style={{ gridTemplateColumns: 'auto minmax(0,1fr)', alignItems: 'center', gap: 28 }}>
            <Ring value={t.calories} max={target} label={num(t.calories)} sub={`of ${num(target)} kcal`} size={140} />
            <div className="stack-sm">
              {[['Protein', t.protein, 'var(--chart-1)'], ['Carbs', t.carbs, 'var(--chart-2)'], ['Fat', t.fat, 'var(--chart-3)']].map(([n, g, c]) => (
                <div key={n}>
                  <div className="between"><b>{n}</b><span className="muted">{num(g, 1)} g &middot; {Math.round((kcalFrom[n] / kcalSum) * 100)}%</span></div>
                  <div className="progress" style={{ marginTop: 6 }} aria-hidden="true"><i style={{ width: `${(kcalFrom[n] / kcalSum) * 100}%`, background: c }} /></div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {daily.data && isToday && (() => {
        const left = Math.round(target - t.calories);
        const nextType = TYPES.find((ty) => !(daily.data.meals || []).some((m) => m.mealType === ty)) || 'snack';
        const ideas = left > 60 ? suggestFoods(Math.min(left, 500), 6) : [];
        return (
          <section className="card tip-card" aria-label="What should I eat">
            <div className="card-head"><div className="cluster"><span className="tip-ico" aria-hidden="true"><Lightbulb size={20} /></span><div><h2>{left > 0 ? `${num(left)} kcal left today` : 'You reached your calorie aim'}</h2><p>{left > 0 ? `A good next step is ${nextType}. Tap an idea to log it.` : `That is the plan for today (${num(target)} kcal). Water or a walk is a great finish.`}</p></div></div></div>
            {ideas.length > 0 && <div className="cluster">{ideas.map((fd) => <button key={fd.id} type="button" className="food-chip" onClick={() => setEditing({ preset: nextType, food: fd })}><span aria-hidden="true">{fd.emoji}</span> {fd.name}<small>{fd.calories} kcal</small></button>)}</div>}
            <p className="tiny muted" style={{ marginTop: 12 }}>Not sure how much to eat? Open the <Link to="/guide"><b>Starter guide</b></Link> to work out your own daily calories and see sample menus.</p>
          </section>
        );
      })()}

      <div className="grid cols-2">
        {TYPES.map((type) => {
          const meals = (daily.data?.meals || []).filter((m) => m.mealType === type);
          return (
            <section key={type} className="card">
              <div className="card-head"><h2>{cap(type)}</h2><span className="muted">{num(meals.reduce((s2, m) => s2 + m.calories, 0))} of about {num(mealAim(target, type))} kcal</span></div>
              {meals.length === 0 ? <p className="muted">Nothing logged. <button type="button" className="btn sm ghost" onClick={() => setEditing({ preset: type })}>Add {type}</button></p> : (
                <div className="list">
                  {meals.map((m) => (
                    <div key={m.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                      <div className="grow">
                        {m.items.map((i, k) => <div key={k} className="ex-line" style={{ borderTop: k ? undefined : 0, padding: '4px 0' }}><span>{i.name} <span className="muted tiny">{i.quantity} {i.unit}</span></span><span>{i.calories} kcal</span></div>)}
                        <p className="muted tiny" style={{ marginTop: 4 }}>P {num(m.protein, 1)} g &middot; C {num(m.carbs, 1)} g &middot; F {num(m.fat, 1)} g</p>
                      </div>
                      <div className="cluster" style={{ flexWrap: 'nowrap' }}>
                        <button type="button" className="btn ghost icon sm" onClick={() => setEditing(m)} aria-label={`Edit ${type}`}><Pencil size={15} /></button>
                        <button type="button" className="btn danger icon sm" onClick={() => setDel(m)} aria-label={`Delete ${type}`}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="card">
        <div className="card-head"><div><h2>History</h2><p>Search every meal you have logged</p></div></div>
        <div className="filters" style={{ marginBottom: 16 }}>
          <Field label="Search food" className="grow2">{(p) => <input {...p} className="input" type="search" value={h.q} onChange={(e) => { setH({ ...h, q: e.target.value }); setPage(1); }} placeholder="e.g. rice" />}</Field>
          <Field label="Meal">{(p) => <select {...p} className="input" value={h.mealType} onChange={(e) => { setH({ ...h, mealType: e.target.value }); setPage(1); }}><option value="">All</option>{TYPES.map((t2) => <option key={t2} value={t2}>{cap(t2)}</option>)}</select>}</Field>
          <Field label="From">{(p) => <input {...p} className="input" type="date" value={h.from} onChange={(e) => { setH({ ...h, from: e.target.value }); setPage(1); }} />}</Field>
          <Field label="To">{(p) => <input {...p} className="input" type="date" value={h.to} onChange={(e) => { setH({ ...h, to: e.target.value }); setPage(1); }} />}</Field>
        </div>
        {hist.error && <ErrorBox message={hist.error} onRetry={hist.reload} />}
        {!hist.data ? <Skeleton h={50} count={4} /> : hist.data.items.length === 0 ? <Empty icon={Salad} title="No meals found">Try another search or log a meal.</Empty> : (
          <>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Date</th><th>Meal</th><th>Foods</th><th className="right">kcal</th><th className="right">P / C / F</th></tr></thead>
              <tbody>{hist.data.items.map((m) => (
                <tr key={m.id}><td className="nowrap">{fmtDate(m.date)}</td><td>{cap(m.mealType)}</td><td>{m.items.map((i) => i.name).join(', ')}</td><td className="right"><b>{m.calories}</b></td><td className="right nowrap">{num(m.protein)} / {num(m.carbs)} / {num(m.fat)}</td></tr>
              ))}</tbody>
            </table></div>
            <Pager page={hist.data.page} pages={hist.data.pages} onChange={setPage} />
          </>
        )}
      </section>

      {editing && <MealForm initial={editing.id ? editing : null} preset={editing.preset} presetFood={editing.food} date={date} onClose={() => setEditing(null)} onSaved={(d) => { setEditing(null); if (d) setDate(d); refresh(); }} key={editing.id || `${editing.preset}-${editing.food?.id}` || 'new'} />}
      {del && <Confirm title="Delete meal?" message="This meal entry will be removed permanently." onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}
