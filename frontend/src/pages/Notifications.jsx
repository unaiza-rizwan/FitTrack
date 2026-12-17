import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, Dumbbell, Target, UserPlus, MessageSquare, AlarmClock, LifeBuoy, Sparkles } from 'lucide-react';
import api, { errMsg } from '../api';
import useApi from '../utils/useApi';
import { useToast } from '../context/ToastContext';
import { timeAgo } from '../utils/format';
import { Empty, ErrorBox, PageHead, Pager, Skeleton } from '../components/ui';

const ICON = { workout: Dumbbell, goal: Target, follower: UserPlus, forum: MessageSquare, reminder: AlarmClock, support: LifeBuoy, system: Sparkles };
const FILTERS = [['', 'All'], ['workout', 'Workouts'], ['goal', 'Goals'], ['follower', 'Followers'], ['forum', 'Forum'], ['reminder', 'Reminders']];

export default function Notifications() {
  const toast = useToast();
  const [type, setType] = useState('');
  const [unread, setUnread] = useState(false);
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi('/notifications', { type, unread: unread || undefined, page, limit: 15 });
  const changed = () => { window.dispatchEvent(new Event('notifications:changed')); reload(); };
  const act = async (fn, msg) => { try { await fn(); if (msg) toast.success(msg); changed(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="page" style={{ maxWidth: 860 }}>
      <PageHead title="Notifications" action={<div className="cluster"><button type="button" className="btn ghost sm" onClick={() => act(() => api.patch('/notifications/read-all'), 'All marked as read')}><CheckCheck size={16} /> Mark all read</button><button type="button" className="btn danger sm" onClick={() => act(() => api.delete('/notifications', { params: { read: true } }), 'Read notifications cleared')}><Trash2 size={16} /> Clear read</button></div>}>
        Workout completions, goals, new followers, forum replies and reminders.
      </PageHead>
      <div className="cluster">
        <div className="seg" role="group" aria-label="Filter by type">{FILTERS.map(([v, l]) => <button key={v} type="button" aria-pressed={type === v} onClick={() => { setType(v); setPage(1); }}>{l}</button>)}</div>
        <label className="check"><input type="checkbox" checked={unread} onChange={(e) => { setUnread(e.target.checked); setPage(1); }} /><span>Unread only</span></label>
      </div>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? <Skeleton h={70} count={4} /> : data.items.length === 0 ? <section className="card"><Empty icon={Bell} title="You are all caught up">New activity shows up here.</Empty></section> : (
        <section className="card">
          <div className="list">
            {data.items.map((n) => { const I = ICON[n.type] || Bell; return (
              <div key={n.id} className={`list-item notif ${n.read ? '' : 'unread'}`}>
                <span className="badge-ico"><I size={20} aria-hidden="true" /></span>
                <div className="grow" style={{ whiteSpace: 'normal' }}>
                  <strong style={{ whiteSpace: 'normal' }}>{n.link ? <Link to={n.link} onClick={() => !n.read && api.patch(`/notifications/${n.id}/read`).then(changed)}>{n.title}</Link> : n.title}</strong>
                  <span>{n.message}</span> <span className="muted tiny">&middot; {timeAgo(n.createdAt)}</span>
                </div>
                {!n.read && <button type="button" className="btn ghost sm icon" onClick={() => act(() => api.patch(`/notifications/${n.id}/read`))} aria-label="Mark as read"><CheckCheck size={16} /></button>}
                <button type="button" className="btn danger sm icon" onClick={() => act(() => api.delete(`/notifications/${n.id}`))} aria-label="Delete notification"><Trash2 size={16} /></button>
              </div>
            ); })}
          </div>
          <Pager page={data.page} pages={data.pages} onChange={setPage} />
        </section>
      )}
    </div>
  );
}
