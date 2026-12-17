import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, TrendingUp } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg, fieldErrors, localToday } from '../api';
import useApi from '../utils/useApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { showWeight, saveWeight, showLength, saveLength, unitLabels } from '../utils/units';
import { fmtDate, dayKey, num } from '../utils/format';
import { ChartTip, Confirm, Empty, ErrorBox, Field, Modal, PageHead, Pager, Skeleton } from '../components/ui';

const MEAS = ['chest', 'waist', 'hips', 'arms', 'thighs', 'neck'];
const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', '#e6b17a', '#9fd3c7'];

function ProgressForm({ initial, onClose, onSaved }) {
  const { units } = useAuth();
  const toast = useToast();
  const L = unitLabels(units);
  const [f, setF] = useState(() => initial ? {
    date: dayKey(initial.date), weight: initial.weightKg != null ? showWeight(initial.weightKg, units) : '', bodyFat: initial.bodyFat ?? '', notes: initial.notes || '',
    m: MEAS.reduce((o, k) => ({ ...o, [k]: initial.measurements?.[k] != null ? showLength(initial.measurements[k], units) : '' }), {}),
    metrics: (initial.metrics || []).map((x) => ({ name: x.name, value: x.value, unit: x.unit })),
  } : { date: localToday(), weight: '', bodyFat: '', notes: '', m: MEAS.reduce((o, k) => ({ ...o, [k]: '' }), {}), metrics: [] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fe, setFe] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    const measurements = {};
    MEAS.forEach((k) => { const v = saveLength(f.m[k], units); if (v !== undefined) measurements[k] = v; });
    const metrics = f.metrics.filter((x) => x.name.trim() && x.value !== '').map((x) => ({ name: x.name.trim(), value: Number(x.value), unit: x.unit }));
    const body = { date: f.date, notes: f.notes, measurements, metrics };
    const w = saveWeight(f.weight, units);
    if (w !== undefined) body.weightKg = w;
    if (f.bodyFat !== '') body.bodyFat = Number(f.bodyFat);
    setBusy(true); setError(''); setFe({});
    try {
      if (initial) await api.put(`/progress/${initial.id}`, body); else await api.post('/progress', body);
      toast.success(initial ? 'Entry updated' : 'Progress saved');
      onSaved();
    } catch (err) { setError(errMsg(err)); setFe(fieldErrors(err)); } finally { setBusy(false); }
  };

  return (
    <Modal title={initial ? 'Edit progress entry' : 'Record progress'} onClose={onClose}>
      <form onSubmit={submit} className="stack" noValidate>
        {error && <div className="alert error" role="alert">{error}</div>}
        <div className="form-grid">
          <Field label="Date">{(p) => <input {...p} className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />}</Field>
          <Field label={`Weight (${L.weight})`} error={fe.weightKg}>{(p) => <input {...p} className="input" type="number" step="0.1" min="0" inputMode="decimal" value={f.weight} onChange={(e) => setF({ ...f, weight: e.target.value })} />}</Field>
          <Field label="Body fat (%)" error={fe.bodyFat}>{(p) => <input {...p} className="input" type="number" step="0.1" min="0" inputMode="decimal" value={f.bodyFat} onChange={(e) => setF({ ...f, bodyFat: e.target.value })} />}</Field>
        </div>
        <div className="stack-sm">
          <h3>Body measurements ({L.length})</h3>
          <div className="form-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
            {MEAS.map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)} error={fe[`measurements.${k}`]}>{(p) => <input {...p} className="input" type="number" step="0.1" min="0" inputMode="decimal" value={f.m[k]} onChange={(e) => setF({ ...f, m: { ...f.m, [k]: e.target.value } })} />}</Field>)}
          </div>
        </div>
        <div className="stack-sm">
          <div className="between"><h3>Performance metrics</h3><button type="button" className="btn ghost sm" onClick={() => setF({ ...f, metrics: [...f.metrics, { name: '', value: '', unit: '' }] })}><Plus size={16} /> Add metric</button></div>
          {f.metrics.length === 0 && <p className="muted">Track things like run times or lifting maxes, e.g. "5K run time" in min.</p>}
          {f.metrics.map((x, i) => (
            <div key={i} className="sub-row" style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) 40px' }} role="group" aria-label={`Metric ${i + 1}`}>
              <Field label="Name">{(p) => <input {...p} className="input" value={x.name} placeholder="Bench press 1RM" onChange={(e) => setF({ ...f, metrics: f.metrics.map((m, j) => (j === i ? { ...m, name: e.target.value } : m)) })} />}</Field>
              <Field label="Value">{(p) => <input {...p} className="input" type="number" step="any" inputMode="decimal" value={x.value} onChange={(e) => setF({ ...f, metrics: f.metrics.map((m, j) => (j === i ? { ...m, value: e.target.value } : m)) })} />}</Field>
              <Field label="Unit">{(p) => <input {...p} className="input" value={x.unit} placeholder="kg, min" onChange={(e) => setF({ ...f, metrics: f.metrics.map((m, j) => (j === i ? { ...m, unit: e.target.value } : m)) })} />}</Field>
              <button type="button" className="btn danger icon sm" onClick={() => setF({ ...f, metrics: f.metrics.filter((_, j) => j !== i) })} aria-label={`Remove metric ${i + 1}`}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <Field label="Notes">{(p) => <textarea {...p} className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} maxLength={500} />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : initial ? 'Save changes' : 'Save entry'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Progress() {
  const { units } = useAuth();
  const toast = useToast();
  const L = unitLabels(units);
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);
  const [page, setPage] = useState(1);
  const [metric, setMetric] = useState('');
  const series = useApi('/progress/series');
  const list = useApi('/progress', useMemo(() => ({ page, limit: 8 }), [page]));
  const refresh = () => { series.reload(); list.reload(); };

  const weight = (series.data?.weight || []).map((p) => ({ date: p.date, weight: showWeight(p.weightKg, units), bodyFat: p.bodyFat }));
  const meas = (series.data?.measurements || []).map((p) => ({ date: p.date, ...MEAS.reduce((o, k) => (p[k] != null ? { ...o, [k]: showLength(p[k], units) } : o), {}) }));
  const activeMeas = MEAS.filter((k) => meas.some((p) => p[k] != null));
  const metrics = series.data?.metrics || [];
  const cur = metrics.find((m) => m.name === metric) || metrics[0];
  const axis = { stroke: 'var(--chart-grid)', tick: { fill: 'var(--muted)', fontSize: 12 } };
  const tickDate = (d) => fmtDate(`${d}T00:00:00Z`);

  const remove = async () => {
    try { await api.delete(`/progress/${del.id}`); toast.success('Entry deleted'); setDel(null); refresh(); } catch (e) { toast.error(errMsg(e)); setDel(null); }
  };

  return (
    <div className="page">
      <PageHead title="Progress" action={<button type="button" className="btn" onClick={() => setEditing({})}><Plus size={18} /> Record progress</button>}>
        Weight, body measurements and performance metrics over time.
      </PageHead>
      {series.error && <ErrorBox message={series.error} onRetry={series.reload} />}
      {!series.data ? <Skeleton h={300} /> : (weight.length === 0 && meas.length === 0 && metrics.length === 0) ? (
        <section className="card"><Empty icon={TrendingUp} title="No progress recorded yet" action={<button type="button" className="btn sm" onClick={() => setEditing({})}>Record your first entry</button>}>Add your weight, measurements or a performance metric to see charts here.</Empty></section>
      ) : (
        <div className="grid cols-2">
          {weight.length > 0 && (
            <section className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-head"><div><h2>Weight</h2><p>{num(weight[weight.length - 1].weight, 1)} {L.weight} latest{weight.length > 1 ? `, ${weight[weight.length - 1].weight - weight[0].weight > 0 ? '+' : ''}${num(weight[weight.length - 1].weight - weight[0].weight, 1)} ${L.weight} since ${tickDate(weight[0].date)}` : ''}</p></div></div>
              <div className="chart-box tall" role="img" aria-label="Line chart of body weight over time">
                <ResponsiveContainer><LineChart data={weight} margin={{ left: -10, right: 8, top: 8 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={tickDate} {...axis} minTickGap={24} /><YAxis domain={['auto', 'auto']} {...axis} width={46} />
                  <Tooltip content={<ChartTip fmt={tickDate} />} /><Line type="monotone" dataKey="weight" name={`Weight (${L.weight})`} stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                </LineChart></ResponsiveContainer>
              </div>
            </section>
          )}
          {meas.length > 0 && (
            <section className="card">
              <div className="card-head"><div><h2>Body measurements</h2><p>{L.length}</p></div></div>
              <div className="chart-box" role="img" aria-label="Line chart of body measurements">
                <ResponsiveContainer><LineChart data={meas} margin={{ left: -10, right: 8, top: 8 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={tickDate} {...axis} minTickGap={24} /><YAxis domain={['auto', 'auto']} {...axis} width={46} />
                  <Tooltip content={<ChartTip fmt={tickDate} />} /><Legend iconType="circle" />
                  {activeMeas.map((k, i) => <Line key={k} type="monotone" dataKey={k} name={k[0].toUpperCase() + k.slice(1)} stroke={COLORS[i % COLORS.length]} strokeWidth={2.5} dot={false} connectNulls />)}
                </LineChart></ResponsiveContainer>
              </div>
            </section>
          )}
          {cur && (
            <section className="card">
              <div className="card-head"><div><h2>Performance</h2><p>{cur.unit || 'value'}</p></div>
                <select className="input" style={{ width: 'auto' }} value={cur.name} onChange={(e) => setMetric(e.target.value)} aria-label="Choose a metric">{metrics.map((m) => <option key={m.name}>{m.name}</option>)}</select></div>
              <div className="chart-box" role="img" aria-label={`Line chart of ${cur.name}`}>
                <ResponsiveContainer><LineChart data={cur.points} margin={{ left: -10, right: 8, top: 8 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={tickDate} {...axis} minTickGap={24} /><YAxis domain={['auto', 'auto']} {...axis} width={46} />
                  <Tooltip content={<ChartTip fmt={tickDate} />} /><Line type="monotone" dataKey="value" name={cur.name} stroke="var(--chart-2)" strokeWidth={3} dot={{ r: 3 }} />
                </LineChart></ResponsiveContainer>
              </div>
            </section>
          )}
        </div>
      )}

      <section className="card">
        <div className="card-head"><h2>Entries</h2></div>
        {!list.data ? <Skeleton h={50} count={3} /> : list.data.items.length === 0 ? <p className="muted">No entries yet.</p> : (
          <>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Date</th><th>Weight ({L.weight})</th><th>Body fat</th><th>Measurements</th><th>Performance</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{list.data.items.map((p) => (
                <tr key={p.id}>
                  <td className="nowrap">{fmtDate(p.date)}</td>
                  <td>{p.weightKg != null ? num(showWeight(p.weightKg, units), 1) : '-'}</td>
                  <td>{p.bodyFat != null ? `${p.bodyFat}%` : '-'}</td>
                  <td className="muted">{MEAS.filter((k) => p.measurements?.[k] != null).map((k) => `${k} ${num(showLength(p.measurements[k], units), 1)}`).join(', ') || '-'}</td>
                  <td className="muted">{(p.metrics || []).map((m) => `${m.name}: ${m.value}${m.unit ? ` ${m.unit}` : ''}`).join(', ') || '-'}</td>
                  <td className="right nowrap">
                    <button type="button" className="btn ghost icon sm" onClick={() => setEditing(p)} aria-label={`Edit entry from ${fmtDate(p.date)}`}><Pencil size={15} /></button>{' '}
                    <button type="button" className="btn danger icon sm" onClick={() => setDel(p)} aria-label={`Delete entry from ${fmtDate(p.date)}`}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}</tbody>
            </table></div>
            <Pager page={list.data.page} pages={list.data.pages} onChange={setPage} />
          </>
        )}
      </section>
      {editing && <ProgressForm initial={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
      {del && <Confirm title="Delete entry?" message={`The entry from ${fmtDate(del.date)} will be removed permanently.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}
