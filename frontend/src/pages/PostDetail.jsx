import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Trash2 } from 'lucide-react';
import api, { errMsg } from '../api';
import useApi from '../utils/useApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { timeAgo, cap } from '../utils/format';
import { Avatar, Confirm, ErrorBox, Field, Skeleton } from '../components/ui';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const { data, error, reload } = useApi(`/forum/${id}`);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(null);
  const [fe, setFe] = useState('');

  if (error) return <div className="page"><ErrorBox message={error} onRetry={reload} /><Link to="/community" className="btn ghost" style={{ width: 'fit-content' }}>Back to community</Link></div>;
  if (!data) return <div className="page"><Skeleton h={160} count={2} /></div>;
  const p = data.item;
  const mine = p.user?.id === user.id || p.user?._id === user.id;
  const owns = (u) => u?.id === user.id || u?._id === user.id;

  const reply = async (e) => {
    e.preventDefault();
    if (!body.trim()) return setFe('Write a reply first');
    setBusy(true); setFe('');
    try { await api.post(`/forum/${id}/replies`, { body }); setBody(''); reload(); } catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); }
    return undefined;
  };
  const like = async () => { try { await api.post(`/forum/${id}/like`); reload(); } catch (x) { toast.error(errMsg(x)); } };
  const remove = async () => {
    try {
      if (del.type === 'post') { await api.delete(`/forum/${id}`); toast.success('Post deleted'); nav('/community'); } else { await api.delete(`/forum/${id}/replies/${del.id}`); toast.success('Reply deleted'); setDel(null); reload(); }
    } catch (x) { toast.error(errMsg(x)); setDel(null); }
  };
  const Person = ({ u, when }) => (
    <div className="cluster">
      <Avatar user={u} />
      {u?.id ? <Link to={`/community/users/${u.id}`}><b>{u.name}</b></Link> : <b>Deleted user</b>}
      <span className="muted tiny">{timeAgo(when)}</span>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <Link to="/community" className="btn ghost sm" style={{ width: 'fit-content' }}><ArrowLeft size={16} /> Community</Link>
      <article className="card stack-sm">
        <div className="cluster"><span className="chip lime">{cap(p.category)}</span></div>
        <h1 style={{ fontSize: 'clamp(1.6rem,3.4vw,2.2rem)' }}>{p.title}</h1>
        <Person u={p.user} when={p.createdAt} />
        <p className="post-body" style={{ marginTop: 6 }}>{p.body}</p>
        <div className="cluster" style={{ marginTop: 8 }}>
          <button type="button" className={`btn sm ${p.liked ? '' : 'ghost'}`} onClick={like} aria-pressed={p.liked}><Heart size={16} fill={p.liked ? 'currentColor' : 'none'} /> {p.likesCount}</button>
          {(mine || user.role === 'admin') && <button type="button" className="btn sm danger" onClick={() => setDel({ type: 'post' })}><Trash2 size={16} /> Delete post</button>}
        </div>
      </article>

      <section className="card stack-sm">
        <h2>{p.repliesCount} {p.repliesCount === 1 ? 'reply' : 'replies'}</h2>
        {p.replies.length === 0 && <p className="muted">No replies yet. Be the first to respond.</p>}
        <div className="list">
          {p.replies.map((r) => (
            <div key={r.id || r._id} className="list-item" style={{ alignItems: 'flex-start' }}>
              <div className="grow" style={{ whiteSpace: 'normal' }}>
                <Person u={r.user} when={r.createdAt} />
                <p className="post-body" style={{ marginTop: 6 }}>{r.body}</p>
              </div>
              {(owns(r.user) || user.role === 'admin') && <button type="button" className="btn danger icon sm" onClick={() => setDel({ type: 'reply', id: r.id || r._id })} aria-label="Delete reply"><Trash2 size={15} /></button>}
            </div>
          ))}
        </div>
        <form onSubmit={reply} className="stack-sm" noValidate>
          <Field label="Your reply" error={fe}>{(pr) => <textarea {...pr} className="input" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} />}</Field>
          <button className="btn" style={{ width: 'fit-content' }} disabled={busy}>{busy ? 'Posting...' : 'Post reply'}</button>
        </form>
      </section>
      {del && <Confirm title={del.type === 'post' ? 'Delete post?' : 'Delete reply?'} message="This cannot be undone." onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}
