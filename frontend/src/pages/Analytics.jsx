import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Salad } from 'lucide-react';
import useApi from '../utils/useApi';
import { useAuth } from '../context/AuthContext';
import { showWeight, unitLabels } from '../utils/units';
import { fmtDate, cap, num } from '../utils/format';
import { ChartTip, Empty, ErrorBox, PageHead, Skeleton } from '../components/ui';

const PIE = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', '#e6b17a', '#9fd3c7', '#b7a6e0'];
const axis = { stroke: 'var(--chart-grid)', tick: { fill: 'var(--muted)', fontSize: 12 } };
const tickDate = (d) => fmtDate(`${d}T00:00:00Z`);

function Legendy({ items }) {
  return <div className="legend" aria-hidden="true">{items.map((it, i) => <span key={it.name}><i style={{ background: PIE[i % PIE.length] }} />{cap(it.name)} ({it.value}{it.suffix || ''})</span>)}</div>;
}

function WorkoutTab({ range }) {
  const { units } = useAuth();
  const wl = unitLabels(units).weight;
  const { data, error, reload } = useApi('/analytics/workouts', { range });
  const [ex, setEx] = useState('');
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Skeleton h={260} count={2} />;
  if (data.totals.workouts === 0) return <section className="card"><Empty icon={BarChart3} title="No completed workouts in this period">Complete a workout and your charts show up here.</Empty></section>;

  const lifting = data.lifting.map((l) => ({ ...l, points: l.points.map((p) => ({ ...p, weight: showWeight(p.weight, units) })) }));
  const cur = lifting.find((l) => l.name === ex) || lifting[0];
  const history = data.exercises.find((e) => e.name === (ex || cur?.name));

  return (
    <div className="stack">
      <div className="grid cols-4 keep2">
        {[['Workouts', data.totals.workouts, ''], ['Per week', data.totals.avgPerWeek, ''], ['Minutes trained', num(data.totals.minutes), ''], ['Volume lifted', num(showWeight(data.totals.volume, units)), wl]].map(([l, v, u]) => (
          <div key={l} className="card stat"><div className="v">{v}<small>{u}</small></div><div className="l">{l}</div></div>
        ))}
      </div>
      <div className="grid cols-2">
        <section className="card">
          <div className="card-head"><div><h2>Workout frequency</h2><p>Completed workouts per week</p></div></div>
          <div className="chart-box" role="img" aria-label="Bar chart of workouts per week">
            <ResponsiveContainer><BarChart data={data.frequency} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} /><XAxis dataKey="week" tickFormatter={tickDate} {...axis} minTickGap={20} /><YAxis allowDecimals={false} {...axis} />
              <Tooltip content={<ChartTip fmt={(d) => `Week of ${tickDate(d)}`} />} cursor={{ fill: 'var(--accent-soft)' }} /><Bar dataKey="workouts" name="Workouts" fill="var(--chart-1)" radius={[8, 8, 3, 3]} />
            </BarChart></ResponsiveContainer>
          </div>
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Training time</h2><p>Minutes per week</p></div></div>
          <div className="chart-box" role="img" aria-label="Area chart of training minutes per week">
            <ResponsiveContainer><AreaChart data={data.frequency} margin={{ left: -14, right: 8, top: 8 }}>
              <defs><linearGradient id="gMin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} /><XAxis dataKey="week" tickFormatter={tickDate} {...axis} minTickGap={20} /><YAxis {...axis} />
              <Tooltip content={<ChartTip fmt={(d) => `Week of ${tickDate(d)}`} />} /><Area type="monotone" dataKey="minutes" name="Minutes" stroke="var(--chart-1)" strokeWidth={3} fill="url(#gMin)" />
            </AreaChart></ResponsiveContainer>
          </div>
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Lifting progress</h2><p>Heaviest weight per session ({wl})</p></div>
            {lifting.length > 0 && <select className="input" style={{ width: 'auto' }} value={cur.name} onChange={(e) => setEx(e.target.value)} aria-label="Choose an exercise">{lifting.map((l) => <option key={l.name}>{l.name}</option>)}</select>}</div>
          {lifting.length === 0 ? <p className="muted">Add weights to your exercises to chart your lifting progress.</p> : (
            <div className="chart-box" role="img" aria-label={`Line chart of ${cur.name} weight over time`}>
              <ResponsiveContainer><LineChart data={cur.points} margin={{ left: -14, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} /><XAxis dataKey="date" tickFormatter={tickDate} {...axis} minTickGap={20} /><YAxis domain={['auto', 'auto']} {...axis} />
                <Tooltip content={<ChartTip fmt={tickDate} />} /><Line type="monotone" dataKey="weight" name={`${cur.name} (${wl})`} stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart></ResponsiveContainer>
            </div>
          )}
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Workout types</h2><p>Share of completed workouts</p></div></div>
          <div className="chart-box" role="img" aria-label="Pie chart of workout categories">
            <ResponsiveContainer><PieChart><Pie data={data.categories} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3} stroke="none">{data.categories.map((c, i) => <Cell key={c.name} fill={PIE[i % PIE.length]} />)}</Pie><Tooltip content={<ChartTip />} /></PieChart></ResponsiveContainer>
          </div>
          <Legendy items={data.categories} />
        </section>
      </div>
      <section className="card">
        <div className="card-head"><div><h2>Exercise history</h2><p>{history ? `Recent sessions for ${history.name}` : 'Pick an exercise'}</p></div>
          <select className="input" style={{ width: 'auto' }} value={history?.name || ''} onChange={(e) => setEx(e.target.value)} aria-label="Choose exercise history">{data.exercises.map((e) => <option key={e.name}>{e.name}</option>)}</select></div>
        {history && <div className="table-wrap"><table className="table"><thead><tr><th>Date</th><th>Workout</th><th>Sets</th><th>Reps</th><th>Weight ({wl})</th></tr></thead>
          <tbody>{history.history.map((h, i) => <tr key={i}><td className="nowrap">{fmtDate(`${h.date}T00:00:00Z`)}</td><td>{h.workout}</td><td>{h.sets}</td><td>{h.reps}</td><td>{h.weight ? num(showWeight(h.weight, units), 1) : '-'}</td></tr>)}</tbody></table></div>}
      </section>
    </div>
  );
}

function NutritionTab({ range }) {
  const { data, error, reload } = useApi('/analytics/nutrition', { range });
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Skeleton h={260} count={2} />;
  if (data.averages.daysLogged === 0) return <section className="card"><Empty icon={Salad} title="No meals logged in this period">Log meals in Nutrition to see calorie and macro insights.</Empty></section>;
  const macros = data.macros.map((m) => ({ name: m.name, value: m.percent, suffix: '%' }));
  return (
    <div className="stack">
      <div className="grid cols-4 keep2">
        {[['Avg calories', num(data.averages.calories), 'kcal'], ['Avg protein', num(data.averages.protein), 'g'], ['Avg carbs', num(data.averages.carbs), 'g'], ['Avg fat', num(data.averages.fat), 'g']].map(([l, v, u]) => (
          <div key={l} className="card stat"><div className="v">{v}<small>{u}</small></div><div className="l">{l} per logged day</div></div>
        ))}
      </div>
      <div className="grid cols-2">
        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-head"><div><h2>Daily calories</h2><p>Dashed line is your target of {num(data.target)} kcal</p></div></div>
          <div className="chart-box tall" role="img" aria-label="Bar chart of calories per day compared with target">
            <ResponsiveContainer><BarChart data={data.daily} margin={{ left: -14, right: 8, top: 8 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} /><XAxis dataKey="date" tickFormatter={tickDate} {...axis} minTickGap={16} /><YAxis {...axis} />
              <Tooltip content={<ChartTip fmt={tickDate} />} cursor={{ fill: 'var(--accent-soft)' }} /><ReferenceLine y={data.target} stroke="var(--muted)" strokeDasharray="5 5" />
              <Bar dataKey="calories" name="Calories" fill="var(--chart-1)" radius={[8, 8, 3, 3]} />
            </BarChart></ResponsiveContainer>
          </div>
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Macronutrient split</h2><p>Share of calories</p></div></div>
          <div className="chart-box" role="img" aria-label="Pie chart of protein, carbs and fat share of calories">
            <ResponsiveContainer><PieChart><Pie data={macros} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3} stroke="none">{macros.map((c, i) => <Cell key={c.name} fill={PIE[i]} />)}</Pie><Tooltip content={<ChartTip />} /></PieChart></ResponsiveContainer>
          </div>
          <Legendy items={macros} />
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Macros per day</h2><p>Grams</p></div></div>
          <div className="chart-box" role="img" aria-label="Line chart of protein, carbs and fat per day">
            <ResponsiveContainer><LineChart data={data.daily} margin={{ left: -14, right: 8, top: 8 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} /><XAxis dataKey="date" tickFormatter={tickDate} {...axis} minTickGap={16} /><YAxis {...axis} />
              <Tooltip content={<ChartTip fmt={tickDate} />} /><Legend iconType="circle" />
              <Line dataKey="protein" name="Protein" stroke="var(--chart-1)" strokeWidth={2.5} dot={false} /><Line dataKey="carbs" name="Carbs" stroke="var(--chart-2)" strokeWidth={2.5} dot={false} /><Line dataKey="fat" name="Fat" stroke="var(--chart-3)" strokeWidth={2.5} dot={false} />
            </LineChart></ResponsiveContainer>
          </div>
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Calories by meal</h2></div></div>
          <div className="stack-sm">{data.mealTypes.map((m) => <div key={m.name}><div className="between"><b>{cap(m.name)}</b><span className="muted">{num(m.value)} kcal</span></div><div className="progress" style={{ marginTop: 6 }} aria-hidden="true"><i style={{ width: `${(m.value / Math.max(...data.mealTypes.map((x) => x.value))) * 100}%` }} /></div></div>)}</div>
        </section>
        <section className="card">
          <div className="card-head"><h2>Most logged foods</h2></div>
          <div className="list">{data.topFoods.map((f) => <div key={f.name} className="list-item"><div className="grow"><strong>{f.name}</strong><span>{f.count} {f.count === 1 ? 'time' : 'times'}</span></div><b>{num(f.calories)} kcal</b></div>)}</div>
        </section>
      </div>
    </div>
  );
}

export default function Analytics() {
  const [tab, setTab] = useState('workouts');
  const [range, setRange] = useState(30);
  return (
    <div className="page">
      <PageHead title="Analytics" action={
        <div className="cluster">
          <div className="seg" role="group" aria-label="Choose analytics type">
            <button type="button" aria-pressed={tab === 'workouts'} onClick={() => setTab('workouts')}>Workouts</button>
            <button type="button" aria-pressed={tab === 'nutrition'} onClick={() => setTab('nutrition')}>Nutrition</button>
          </div>
          <select className="input" style={{ width: 'auto' }} value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="Date range">
            <option value={7}>Last 7 days</option><option value={14}>Last 14 days</option><option value={30}>Last 30 days</option><option value={60}>Last 60 days</option><option value={90}>Last 90 days</option>
          </select>
        </div>
      }>Charts of your workouts and nutrition over time.</PageHead>
      {tab === 'workouts' ? <WorkoutTab range={range} /> : <NutritionTab range={range} />}
    </div>
  );
}
