import { useState } from 'react';
import { LifeBuoy, Send, MessageCircle } from 'lucide-react';
import api, { errMsg, fieldErrors } from '../api';
import useApi from '../utils/useApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { timeAgo, cap } from '../utils/format';
import { Empty, ErrorBox, Field, Modal, PageHead, Skeleton } from '../components/ui';
import { FAQ } from './Help';

const CAT = { help: 'Need help', bug: 'Report an issue', feedback: 'Give feedback' };
const STATUS = { open: 'warn', answered: 'ok', closed: '' };

function NewTicket({ onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ category: 'help', subject: '', message: '' });
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setFe({});
    try { await api.post('/support', f); toast.success('Message sent. We will reply here.'); window.dispatchEvent(new Event('notifications:changed')); onSaved(); } catch (x) { setError(errMsg(x)); setFe(fieldErrors(x)); } finally { setBusy(false); }
  };
  return (
    <Modal title="Contact support" onClose={onClose}>
      <form onSubmit={submit} className="stack" noValidate>
        {error && <div className="alert error" role="alert">{error}</div>}
        <Field label="What is this about?">{(p) => <select {...p} className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{Object.entries(CAT).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}</Field>
        <Field label="Subject" error={fe.subject}>{(p) => <input {...p} className="input" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} maxLength={120} />}</Field>
        <Field label="Message" error={fe.message}>{(p) => <textarea {...p} className="input" rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={3000} />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={busy}><Send size={16} /> {busy ? 'Sending...' : 'Send message'}</button></div>
      </form>
    </Modal>
  );
}

function Thread({ ticket, onChanged, admin }) {
  const toast = useToast();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    setBusy(true);
    try { await api.post(`/support/${ticket.id}/responses`, { message: msg }); setMsg(''); onChanged(); } catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); }
  };
  const close = async () => { try { await api.patch(`/support/${ticket.id}/close`); toast.success('Ticket closed'); onChanged(); } catch (x) { toast.error(errMsg(x)); } };
  return (
    <article className="card stack-sm">
      <div className="between"><div className="cluster"><span className="chip lime">{CAT[ticket.category]}</span><span className={`chip ${STATUS[ticket.status]}`}>{cap(ticket.status)}</span></div><span className="muted tiny">{timeAgo(ticket.createdAt)}</span></div>
      <h3>{ticket.subject}{admin && ticket.user?.name ? <span className="muted"> &middot; {ticket.user.name}</span> : null}</h3>
      <div className="stack-sm">
        <div className="alert" style={{ whiteSpace: 'pre-wrap' }}>{ticket.message}</div>
        {ticket.responses.map((r) => <div key={r._id || r.id} className="alert" style={{ whiteSpace: 'pre-wrap', background: r.from === 'support' ? 'var(--accent-soft)' : undefined, marginLeft: r.from === 'support' ? 0 : 24 }}><b className="tiny">{r.from === 'support' ? 'FitTrack support' : 'You'} &middot; {timeAgo(r.createdAt)}</b><br />{r.message}</div>)}
      </div>
      {ticket.status !== 'closed' && (
        <form onSubmit={send} className="cluster" style={{ flexWrap: 'nowrap', alignItems: 'flex-end' }}>
          <div className="field" style={{ flex: 1 }}><label className="sr-only" htmlFor={`r-${ticket.id}`}>Reply</label><input id={`r-${ticket.id}`} className="input" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a reply" maxLength={3000} /></div>
          <button className="btn" disabled={busy || !msg.trim()}>Reply</button>
          <button type="button" className="btn ghost" onClick={close}>Close</button>
        </form>
      )}
    </article>
  );
}

export default function Support() {
  const { user } = useAuth();
  const mine = useApi('/support');
  const inbox = useApi('/support/inbox', undefined, { skip: user.role !== 'admin' });
  const [creating, setCreating] = useState(false);
  const reload = () => { mine.reload(); inbox.reload(); };
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <PageHead title="Support" action={<button type="button" className="btn" onClick={() => setCreating(true)}><MessageCircle size={18} /> Contact support</button>}>Ask for help, report a problem or share feedback. Replies appear here and in your notifications.</PageHead>
      {user.role === 'admin' && (
        <section className="stack"><h2>Support inbox</h2>
          {!inbox.data ? <Skeleton h={100} /> : inbox.data.items.length === 0 ? <p className="muted">No tickets from members.</p> : inbox.data.items.map((t) => <Thread key={t.id} ticket={t} onChanged={reload} admin />)}
        </section>
      )}
      <section className="stack"><h2>Your messages</h2>
        {mine.error && <ErrorBox message={mine.error} onRetry={mine.reload} />}
        {!mine.data ? <Skeleton h={100} /> : mine.data.items.length === 0 ? <section className="card"><Empty icon={LifeBuoy} title="No messages yet" action={<button type="button" className="btn sm" onClick={() => setCreating(true)}>Contact support</button>}>Check the answers below first, or send us a message.</Empty></section> : mine.data.items.map((t) => <Thread key={t.id} ticket={t} onChanged={reload} />)}
      </section>
      <section className="card faq"><h2 style={{ marginBottom: 6 }}>Quick answers</h2>{FAQ.slice(0, 5).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
      {creating && <NewTicket onClose={() => setCreating(false)} onSaved={() => { setCreating(false); reload(); }} />}
    </div>
  );
}
