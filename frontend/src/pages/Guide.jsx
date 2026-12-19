import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ChevronDown, Dumbbell, Apple, CalendarCheck, Search, BookOpen, Utensils, Plus } from 'lucide-react';
import api, { errMsg, localToday } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHead, Field } from '../components/ui';
import { Banner, Icon } from '../components/art';
import { CountUp, celebrate, stagger } from '../components/fx';
import { ACTIVITY, GOALS, plan as calcPlan, bmiLabel } from '../utils/calc';
import { EXERCISES, GROUPS, effort } from '../data/exercises';
import { FOODS, FOOD_CATEGORIES, findFood } from '../data/foods';
import { MENUS } from '../data/meals';
import { PLANS, dayToExercises } from '../data/plans';
import { GLOSSARY } from '../data/glossary';
import { cap } from '../utils/format';
import HeightField from '../components/HeightField';
import { showLength, showWeight, saveLength, saveWeight, unitLabels } from '../utils/units';

const TABS = [
  ['plan', 'My numbers', Calculator],
  ['exercises', 'Exercises', Dumbbell],
  ['foods', 'Foods', Apple],
  ['menus', 'Sample menus', Utensils],
  ['plans', 'Ready plans', CalendarCheck],
  ['words', 'Words explained', BookOpen],
];

const ageFrom = (d) => (d ? Math.max(10, Math.floor((Date.now() - new Date(d).getTime()) / 31557600000)) : '');

function Calc() {
  const { user, setUser, units } = useAuth();
  const L = unitLabels(units);
  const imperial = units === 'imperial';
  const toast = useToast();
  const [f, setF] = useState({
    sex: user.gender === 'female' ? 'female' : 'male', age: ageFrom(user.birthDate) || 25, height: user.heightCm ? showLength(user.heightCm, units) : imperial ? 67 : 170, weight: user.weightKg ? showWeight(user.weightKg, units) : imperial ? 154 : 70, activity: 'light', goal: 'maintain',
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const heightCm = saveLength(f.height, units);
  const weightKg = saveWeight(f.weight, units);
  const ok = f.age >= 14 && f.age <= 90 && heightCm >= 120 && heightCm <= 230 && weightKg >= 30 && weightKg <= 250;
  const r = useMemo(() => (ok ? calcPlan({ sex: f.sex, weightKg, heightCm, age: Number(f.age), activity: f.activity, goal: f.goal }) : null), [f, ok, heightCm, weightKg]);

  const apply = async () => {
    setBusy(true);
    try {
      const { data } = await api.put('/users/me/settings', { preferences: { dailyCalorieTarget: r.calories }, onboardingDone: true });
      setUser(data.user);
      celebrate();
      toast.success(`Your daily calorie aim is now ${r.calories} kcal`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div className="grid cols-2 guide-calc">
      <section className="card stack">
        <div><h2>Tell us about you</h2><p className="muted">We work out how much you should eat and drink. Nothing is saved until you press the button.</p></div>
        <div className="form-grid">
          <Field label="I am">{(p) => <select {...p} className="input" value={f.sex} onChange={set('sex')}><option value="male">Male</option><option value="female">Female</option></select>}</Field>
          <Field label="Age (years)">{(p) => <input {...p} className="input" type="number" min="14" max="90" value={f.age} onChange={set('age')} />}</Field>
          <HeightField units={units} value={f.height} onChange={(v) => setF({ ...f, height: v })} />
          <Field label={`Weight (${L.weight})`}>{(p) => <input {...p} className="input" type="number" step="0.1" inputMode="decimal" value={f.weight} onChange={set('weight')} />}</Field>
          <Field label="How active are you?" className="full">{(p) => <select {...p} className="input" value={f.activity} onChange={set('activity')}>{ACTIVITY.map((a) => <option key={a.key} value={a.key}>{a.label}</option>)}</select>}</Field>
          <Field label="My goal" className="full">{(p) => <select {...p} className="input" value={f.goal} onChange={set('goal')}>{GOALS.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}</select>}</Field>
        </div>
        {!ok && <p className="alert error">Check your age, height and weight. They look too small or too large.</p>}
      </section>

      <section className="card stack result-card" aria-live="polite">
        {!r ? <p className="muted">Fill in your details to see your numbers.</p> : (
          <>
            <div>
              <p className="muted">Eat about</p>
              <p className="big-num"><CountUp value={r.calories} /> <small>kcal a day</small></p>
              <p className="muted tiny">Your body burns about {r.tdee} kcal a day. {f.goal === 'lose' ? 'We take off 400 so you lose weight slowly and safely.' : f.goal === 'gain' ? 'We add 300 to help you build up.' : 'Eating this keeps your weight steady.'}</p>
            </div>
            <div className="macro-row">
              {[['Protein', r.protein, 'chart-1', 'builds muscle'], ['Carbs', r.carbs, 'chart-2', 'energy'], ['Fat', r.fat, 'chart-3', 'hormones']].map(([n, v, c, t]) => (
                <div key={n} className="macro"><i style={{ background: `var(--${c})` }} /><b><CountUp value={v} /> g</b><span>{n}</span><small>{t}</small></div>
              ))}
            </div>
            <div className="macro-row">
              <div className="macro"><b><CountUp value={r.water} decimals={1} /> L</b><span>Water a day</span><small>about {Math.round(r.water * 4)} glasses</small></div>
              <div className="macro"><b><CountUp value={r.bmi} decimals={1} /></b><span>BMI</span><small>{bmiLabel(r.bmi)}</small></div>
            </div>
            <button type="button" className="btn" onClick={apply} disabled={busy}>{busy ? 'Saving...' : 'Use this as my daily aim'}</button>
            <p className="tiny muted">These are estimates for healthy adults. If you have a medical condition, ask a doctor or dietitian.</p>
          </>
        )}
      </section>
    </div>
  );
}

function Exercises() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('');
  const [level, setLevel] = useState('');
  const [home, setHome] = useState(false);
  const [open, setOpen] = useState(null);
  const list = EXERCISES.filter((e) => (!group || e.group === group) && (!level || e.level === level) && (!home || /^none|mat/i.test(e.equipment)) && e.name.toLowerCase().includes(q.toLowerCase()));
  const log = async (e) => {
    try {
      await api.post('/workouts', { name: e.name, category: e.category, tags: ['starter'], date: localToday(), notes: '', durationMin: 0, caloriesBurned: 0, exercises: [{ name: e.name, sets: e.unit === 'min' ? 1 : e.sets, reps: e.unit === 'min' || e.unit === 'sec' ? 1 : e.reps, weight: 0 }] });
      toast.success(`${e.name} added to your workouts`);
    } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <div className="stack">
      <div className="card stack-sm">
        <div className="filters">
          <Field label="Find an exercise" className="grow2">{(p) => <input {...p} className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. squat, plank, walking" />}</Field>
          <Field label="Level">{(p) => <select {...p} className="input" value={level} onChange={(e) => setLevel(e.target.value)}><option value="">Any</option><option>Beginner</option><option>Intermediate</option></select>}</Field>
          <label className="check" style={{ alignSelf: 'end', paddingBottom: 10 }}><input type="checkbox" checked={home} onChange={(e) => setHome(e.target.checked)} /><span>No equipment needed</span></label>
        </div>
        <div className="cluster" role="group" aria-label="Body part">
          <button type="button" className={`pill ${!group ? 'on' : ''}`} onClick={() => setGroup('')}>All</button>
          {GROUPS.map((g) => <button key={g} type="button" className={`pill ${group === g ? 'on' : ''}`} onClick={() => setGroup(g)}>{g}</button>)}
        </div>
      </div>
      <p className="muted" aria-live="polite">{list.length} exercises</p>
      <div className="grid cols-2">
        {list.map((e, i) => (
          <article key={e.id} className="card lib-card" style={stagger(i)}>
            <button type="button" className="lib-head" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>
              <span className="lib-title"><b>{e.name}</b><span className="muted tiny">{e.group} · {e.level} · {e.equipment}</span></span>
              <span className="chip lime">{effort(e)}</span>
              <ChevronDown size={18} className={open === e.id ? 'flip' : ''} aria-hidden="true" />
            </button>
            {open === e.id && (
              <div className="lib-body">
                <ol>{e.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
                <p className="tip"><b>Tip:</b> {e.tip}</p>
                <button type="button" className="btn sm soft" onClick={() => log(e)}><Plus size={15} /> Add to my workouts today</button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

const mealGuess = () => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : h < 19 ? 'snack' : 'dinner'; };

function Foods() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const list = FOODS.filter((f) => (!cat || f.category === cat) && f.name.toLowerCase().includes(q.toLowerCase()));
  const log = async (f) => {
    const type = mealGuess();
    try {
      await api.post('/nutrition', { mealType: type, date: localToday(), notes: '', items: [{ name: f.name, unit: f.serving, quantity: 1, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat }] });
      toast.success(`${f.name} logged as ${type}`);
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div className="stack">
      <div className="card stack-sm">
        <Field label="Search a food or dish">{(p) => <input {...p} className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. biryani, daal, banana" />}</Field>
        <div className="cluster" role="group" aria-label="Food group">
          <button type="button" className={`pill ${!cat ? 'on' : ''}`} onClick={() => setCat('')}>All</button>
          {FOOD_CATEGORIES.map((c) => <button key={c} type="button" className={`pill ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <p className="tiny muted">Numbers are typical averages for one serving. Homemade and restaurant food can differ a lot, so use them as a guide.</p>
      </div>
      <div className="grid cols-3">
        {list.map((f, i) => (
          <article key={f.id} className="card food-card" style={stagger(i % 9)}>
            <div className="food-top"><span className="food-emoji" aria-hidden="true">{f.emoji}</span><div><b>{f.name}</b><div className="muted tiny">{f.serving}</div></div></div>
            <div className="food-kcal"><b>{f.calories}</b> kcal</div>
            <div className="food-macros"><span>Protein <b>{f.protein}g</b></span><span>Carbs <b>{f.carbs}g</b></span><span>Fat <b>{f.fat}g</b></span></div>
            <button type="button" className="btn sm ghost" onClick={() => log(f)}>Log as {mealGuess()}</button>
          </article>
        ))}
      </div>
      {list.length === 0 && <p className="muted">No food found. Try another word.</p>}
    </div>
  );
}

function Menus() {
  const [goal, setGoal] = useState('lose');
  const m = MENUS.find((x) => x.goal === goal);
  const sum = (items) => items.map(findFood).filter(Boolean).reduce((t, f) => ({ k: t.k + f.calories, p: t.p + f.protein }), { k: 0, p: 0 });
  const day = m.meals.reduce((t, x) => { const s = sum(x.items); return { k: t.k + s.k, p: t.p + s.p }; }, { k: 0, p: 0 });
  return (
    <div className="stack">
      <div className="seg" role="group" aria-label="Goal">
        {MENUS.map((x) => <button key={x.goal} type="button" aria-pressed={goal === x.goal} onClick={() => setGoal(x.goal)}>{x.title}</button>)}
      </div>
      <div className="card"><h2>{m.title}: about {m.kcal} kcal</h2><p className="muted">{m.note}</p><p className="tiny muted">This sample day adds up to about <b>{Math.round(day.k)} kcal</b> and <b>{Math.round(day.p)} g protein</b>. Eat a bit more or less to match your own number from "My numbers".</p></div>
      <div className="grid cols-2">
        {m.meals.map((x, i) => {
          const s = sum(x.items);
          return (
            <section key={x.type} className="card" style={stagger(i)}>
              <div className="card-head"><h3>{x.type}</h3><span className="muted">{Math.round(s.k)} kcal</span></div>
              <ul className="menu-list">{x.items.map((n) => { const f = findFood(n); return <li key={n}><span aria-hidden="true">{f?.emoji}</span><span>{n}<small>{f?.serving}</small></span><b>{f?.calories}</b></li>; })}</ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Plans() {
  const toast = useToast();
  const [busy, setBusy] = useState('');
  const add = async (p, d) => {
    setBusy(`${p.id}${d.name}`);
    try {
      await api.post('/workouts', { name: d.name, category: d.category, tags: ['starter'], date: localToday(), notes: `From the "${p.title}" plan`, durationMin: 0, caloriesBurned: 0, exercises: dayToExercises(d) });
      toast.success(`"${d.name}" added. Find it on the Workouts page.`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); }
  };
  return (
    <div className="grid cols-2">
      {PLANS.map((p, i) => (
        <section key={p.id} className="card stack-sm" style={stagger(i)}>
          <div className="between"><h3>{p.title}</h3><span className="chip lime">{p.goal}</span></div>
          <p className="muted">{p.blurb}</p>
          {p.days.map((d) => (
            <div key={d.name} className="plan-day">
              <div><b>{d.name}</b><div className="tiny muted">{d.exercises.join(', ')}</div></div>
              <button type="button" className="btn sm" disabled={!!busy} onClick={() => add(p, d)}>{busy === `${p.id}${d.name}` ? 'Adding...' : 'Add for today'}</button>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function Words() {
  const [q, setQ] = useState('');
  const list = GLOSSARY.filter((g) => `${g.term} ${g.text}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="stack">
      <Field label="Search a word">{(p) => <input {...p} className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. protein, rep, BMI" />}</Field>
      <div className="grid cols-2">{list.map((g, i) => <article key={g.key} className="card" style={stagger(i)}><h3>{g.term}</h3><p className="muted">{g.text}</p></article>)}</div>
    </div>
  );
}

export default function Guide() {
  const { units } = useAuth();
  const [tab, setTab] = useState('plan');
  return (
    <div className="page">
      <PageHead title="Starter guide">New to fitness? Start here. No experience needed.</PageHead>
      <Banner photo="guide" name="book" title="Three steps to begin">Work out your numbers, pick an easy plan, then log what you eat. Everything below is in plain words.</Banner>
      <div className="steps3">
        {[['1', 'calculator', 'Find your numbers', 'How many calories and how much water suit you.'], ['2', 'dumbbell', 'Pick a plan', 'Ready workouts with steps for every move.'], ['3', 'bowl', 'Log your food', 'Search 80+ foods, including desi dishes.']].map(([n, ic, t, d], i) => (
          <div key={n} className="step3" style={stagger(i)}><span className="art-tile lime" style={{ width: 44, height: 44 }}><Icon name={ic === 'calculator' ? 'target' : ic} size={26} /></span><div><b>{t}</b><p className="muted tiny">{d}</p></div></div>
        ))}
      </div>
      <div className="tabs" role="tablist" aria-label="Guide sections">
        {TABS.map(([k, l, I]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><I size={16} aria-hidden="true" /> {l}</button>)}
      </div>
      <div role="tabpanel" key={tab} className="tabpanel">
        {tab === 'plan' && <Calc key={units} />}
        {tab === 'exercises' && <Exercises />}
        {tab === 'foods' && <Foods />}
        {tab === 'menus' && <Menus />}
        {tab === 'plans' && <Plans />}
        {tab === 'words' && <Words />}
      </div>
      <p className="tiny muted">Need help? <Link to="/support">Contact support</Link> or read the <Link to="/help">Help guide</Link>.</p>
    </div>
  );
}
