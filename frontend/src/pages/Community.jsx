import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Heart, Plus, UserPlus, UserCheck, Users } from 'lucide-react';
import api, { errMsg, fieldErrors } from '../api';
import useApi from '../utils/useApi';
import useDebounce from '../utils/useDebounce';
import { useToast } from '../context/ToastContext';
import { timeAgo, cap } from '../utils/format';
import { Avatar, Empty, ErrorBox, Field, Modal, PageHead, Pager, Skeleton } from '../components/ui';

export const FORUM_CATS = ['general', 'workouts', 'nutrition', 'motivation', 'help'];

export function FollowButton({ user, onChange, small }) {
  const toast = useToast();
  const [on, setOn] = useState(user.isFollowing);
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    setBusy(true);
    try {
      if (on) await api.delete(`/users/${user.id}/follow`); else await api.post(`/users/${user.id}/follow`);
      setOn(!on); onChange?.(!on);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return <button type="button" className={`btn ${small ? 'sm' : ''} ${on ? 'ghost' : ''}`} onClick={toggle} disabled={busy} aria-pressed={on}>{on ? <><UserCheck size={16} /> Following</> : <><UserPlus size={16} /> Follow</>}</button>;
}

function NewPost({ onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ title: '', body: '', category: 'general' });
  const [fe, setFe] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setFe({});
    try { await api.post('/forum', f); toast.success('Post published'); onSaved(); } catch (x) { setError(errMsg(x)); setFe(fieldErrors(x)); } finally { setBusy(false); }
  };
  return (
    <Modal title="New post" onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        {error && <div className="alert error" role="alert">{error}</div>}
        <Field label="Title" error={fe.title}>{(p) => <input {...p} className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={120} />}</Field>
        <Field label="Category">{(p) => <select {...p} className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{FORUM_CATS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select>}</Field>
        <Field label="Message" error={fe.body}>{(p) => <textarea {...p} className="input" rows={6} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} maxLength={3000} />}</Field>
        <div className="modal-foot" style={{ paddingTop: 0 }}><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={busy}>{busy ? 'Publishing...' : 'Publish post'}</button></div>
      </form>
    </Modal>
  );
}

function Forum() {
  const [f, setF] = useState({ q: '', category: '', mine: '' });
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const q = useDebounce(f.q);
  const { data, error, reload } = useApi('/forum', useMemo(() => ({ q, category: f.category, mine: f.mine, page, limit: 8 }), [q, f.category, f.mine, page]));
  return (
    <div className="stack">
      <div className="filters">
        <Field label="Search posts" className="grow2">{(p) => <input {...p} className="input" type="search" value={f.q} onChange={(e) => { setF({ ...f, q: e.target.value }); setPage(1); }} />}</Field>
        <Field label="Category">{(p) => <select {...p} className="input" value={f.category} onChange={(e) => { setF({ ...f, category: e.target.value }); setPage(1); }}><option value="">All</option>{FORUM_CATS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select>}</Field>
        <Field label="Show">{(p) => <select {...p} className="input" value={f.mine} onChange={(e) => { setF({ ...f, mine: e.target.value }); setPage(1); }}><option value="">Everyone</option><option value="true">My posts</option></select>}</Field>
        <button type="button" className="btn" onClick={() => setCreating(true)}><Plus size={18} /> New post</button>
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? <Skeleton h={100} count={3} /> : data.items.length === 0 ? <section className="card"><Empty icon={MessageSquare} title="No posts yet" action={<button type="button" className="btn sm" onClick={() => setCreating(true)}>Start the conversation</button>}>Ask a question or share what is working for you.</Empty></section> : (
        <>
          <div className="stack-sm">
            {data.items.map((p) => (
              <Link key={p.id} to={`/community/posts/${p.id}`} className="card" style={{ textDecoration: 'none', display: 'grid', gap: 10 }}>
                <div className="cluster"><span className="chip lime">{cap(p.category)}</span><span className="muted tiny">{timeAgo(p.createdAt)}</span></div>
                <h3>{p.title}</h3>
                <p className="muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.body}</p>
                <div className="between"><span className="cluster"><Avatar user={p.user} size="sm" /><span>{p.user?.name || 'Deleted user'}</span></span><span className="cluster muted"><span className="cluster"><Heart size={15} /> {p.likesCount}</span><span className="cluster"><MessageSquare size={15} /> {p.repliesCount}</span></span></div>
              </Link>
            ))}
          </div>
          <Pager page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      {creating && <NewPost onClose={() => setCreating(false)} onSaved={() => { setCreating(false); reload(); }} />}
    </div>
  );
}

function People() {
  const [q, setQ] = useState('');
  const [following, setFollowing] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounce(q);
  const { data, error, reload } = useApi('/users', useMemo(() => ({ q: dq, following, page, limit: 12 }), [dq, following, page]));
  return (
    <div className="stack">
      <div className="filters">
        <Field label="Find people" className="grow2">{(p) => <input {...p} className="input" type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Name or username" />}</Field>
        <Field label="Show">{(p) => <select {...p} className="input" value={following} onChange={(e) => { setFollowing(e.target.value); setPage(1); }}><option value="">Everyone</option><option value="true">People I follow</option></select>}</Field>
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? <Skeleton h={80} count={3} /> : data.users.length === 0 ? <section className="card"><Empty icon={Users} title="No one found">Try another name or username.</Empty></section> : (
        <>
          <div className="grid cols-3">
            {data.users.map((u) => (
              <div key={u.id} className="card item-card">
                <Link to={`/community/users/${u.id}`} className="cluster" style={{ textDecoration: 'none', flexWrap: 'nowrap' }}>
                  <Avatar user={u} /><div style={{ minWidth: 0 }}><b>{u.name}</b><div className="muted tiny">@{u.username}</div></div>
                </Link>
                <p className="muted tiny">{u.isPrivate ? 'Private profile' : u.bio || 'No bio yet'}</p>
                <div className="between"><span className="muted tiny">{u.followersCount} followers</span><FollowButton user={u} small /></div>
              </div>
            ))}
          </div>
          <Pager page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function Community() {
  const [tab, setTab] = useState('forum');
  return (
    <div className="page">
      <PageHead title="Community" action={<div className="seg" role="group" aria-label="Community sections"><button type="button" aria-pressed={tab === 'forum'} onClick={() => setTab('forum')}>Forum</button><button type="button" aria-pressed={tab === 'people'} onClick={() => setTab('people')}>People</button></div>}>
        Ask questions, share what works and follow other members.
      </PageHead>
      {tab === 'forum' ? <Forum /> : <People />}
    </div>
  );
}
