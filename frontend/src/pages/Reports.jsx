import { useState } from 'react';
import { FileDown, FileText, Table2, Database } from 'lucide-react';
import { download, errMsg, localToday } from '../api';
import { useToast } from '../context/ToastContext';
import { shiftDay } from '../utils/format';
import { Field, PageHead } from '../components/ui';

const TYPES = [
  ['workouts', 'Workouts', 'Every workout with exercises, duration and status'],
  ['nutrition', 'Nutrition', 'Meals with calories and macros, with daily averages'],
  ['progress', 'Progress', 'Weight, measurements and performance metrics'],
];

export default function Reports() {
  const toast = useToast();
  const today = localToday();
  const [type, setType] = useState('workouts');
  const [from, setFrom] = useState(shiftDay(today, -29));
  const [to, setTo] = useState(today);
  const [busy, setBusy] = useState('');
  const preset = (days) => { setFrom(shiftDay(today, -(days - 1))); setTo(today); };

  const get = async (format) => {
    if (from > to) return toast.error('The start date must be before the end date');
    setBusy(format);
    try { await download(`/reports/${type}`, { format, from, to }, `fittrack-${type}.${format}`); toast.success(`${format.toUpperCase()} report downloaded`); } catch (e) {
      let msg = errMsg(e);
      if (e.response?.data instanceof Blob) { try { msg = JSON.parse(await e.response.data.text()).message || msg; } catch { /* keep */ } }
      toast.error(msg);
    } finally { setBusy(''); }
  };
  const exportAll = async () => {
    setBusy('json');
    try { await download('/users/me/export', {}, 'fittrack-my-data.json'); toast.success('Your data was downloaded'); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); }
  };

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <PageHead title="Reports and export">Download your fitness progress and nutrition data as a PDF report or a CSV file for spreadsheets.</PageHead>
      <section className="card stack">
        <div className="field"><span className="label" id="rt">What to include</span>
          <div className="grid cols-3" role="radiogroup" aria-labelledby="rt">
            {TYPES.map(([v, l, d]) => (
              <button key={v} type="button" role="radio" aria-checked={type === v} onClick={() => setType(v)} className="card" style={{ textAlign: 'left', cursor: 'pointer', borderColor: type === v ? 'var(--lime)' : undefined, background: type === v ? 'var(--accent-soft)' : 'var(--surface-2)', display: 'grid', gap: 4 }}>
                <b>{l}</b><span className="muted tiny">{d}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="filters">
          <Field label="From">{(p) => <input {...p} className="input" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />}</Field>
          <Field label="To">{(p) => <input {...p} className="input" type="date" value={to} min={from} max={today} onChange={(e) => setTo(e.target.value)} />}</Field>
          <div className="seg" role="group" aria-label="Quick ranges">{[[7, '7 days'], [30, '30 days'], [90, '90 days'], [365, '1 year']].map(([d, l]) => <button key={d} type="button" aria-pressed={false} onClick={() => preset(d)}>{l}</button>)}</div>
        </div>
        <div className="cluster">
          <button type="button" className="btn" onClick={() => get('pdf')} disabled={!!busy}><FileText size={18} /> {busy === 'pdf' ? 'Preparing...' : 'Download PDF'}</button>
          <button type="button" className="btn soft" onClick={() => get('csv')} disabled={!!busy}><Table2 size={18} /> {busy === 'csv' ? 'Preparing...' : 'Download CSV'}</button>
        </div>
      </section>
      <section className="card between">
        <div><h3>Everything I have stored</h3><p className="muted">A full copy of your profile, workouts, meals, progress, goals and posts as JSON.</p></div>
        <button type="button" className="btn ghost" onClick={exportAll} disabled={!!busy}><Database size={18} /> {busy === 'json' ? 'Preparing...' : 'Export all my data'}</button>
      </section>
    </div>
  );
}
