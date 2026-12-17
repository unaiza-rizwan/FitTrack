import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Dumbbell } from 'lucide-react';
import useApi from '../utils/useApi';
import { useAuth } from '../context/AuthContext';
import { showWeight, unitLabels } from '../utils/units';
import { fmtDate, cap, num } from '../utils/format';
import { Avatar, Empty, ErrorBox, Skeleton } from '../components/ui';
import { FollowButton } from './Community';

export default function UserProfile() {
  const { id } = useParams();
  const { user: me, units } = useAuth();
  const { data, error, reload } = useApi(`/users/${id}`);
  if (error) return <div className="page"><ErrorBox message={error} onRetry={reload} /></div>;
  if (!data) return <div className="page"><Skeleton h={200} /></div>;
  const u = data.user;
  const mine = u.id === me.id;
  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <Link to="/community" className="btn ghost sm" style={{ width: 'fit-content' }}><ArrowLeft size={16} /> Community</Link>
      <section className="card">
        <div className="between" style={{ alignItems: 'flex-start' }}>
          <div className="cluster" style={{ gap: 18, flexWrap: 'nowrap' }}>
            <Avatar user={u} size="lg" />
            <div><h1 style={{ fontSize: '1.9rem' }}>{u.name}</h1><p className="muted">@{u.username}</p>{u.visible && u.fitnessLevel && <span className="chip lime" style={{ marginTop: 8 }}>{cap(u.fitnessLevel)}</span>}</div>
          </div>
          {mine ? <Link to="/settings" className="btn ghost">Edit profile</Link> : <FollowButton user={u} />}
        </div>
        {u.visible && u.bio && <p style={{ marginTop: 16 }}>{u.bio}</p>}
        <div className="kpi-line" style={{ marginTop: 18 }}><div className="stat"><div className="v">{u.followersCount}</div><div className="l">Followers</div></div><div className="stat"><div className="v">{u.followingCount}</div><div className="l">Following</div></div></div>
      </section>
      {!u.visible ? <section className="card"><Empty icon={Lock} title="This profile is private">Only the name and picture are visible.</Empty></section> : (
        <>
          {u.workouts && (
            <section className="card"><div className="card-head"><h2>Recent workouts</h2></div>
              {u.workouts.length === 0 ? <p className="muted">No completed workouts yet.</p> : <div className="list">{u.workouts.map((w) => <div key={w.id} className="list-item"><span className="badge-ico"><Dumbbell size={20} /></span><div className="grow"><strong>{w.name}</strong><span>{fmtDate(w.date)} &middot; {cap(w.category)}</span></div></div>)}</div>}
            </section>
          )}
          {u.progress && u.progress.length > 0 && (
            <section className="card"><div className="card-head"><h2>Weight log</h2></div><div className="list">{u.progress.map((p) => <div key={p.id} className="list-item"><div className="grow"><strong>{num(showWeight(p.weightKg, units), 1)} {unitLabels(units).weight}</strong><span>{fmtDate(p.date)}</span></div></div>)}</div></section>
          )}
          {!u.workouts && !u.progress && <section className="card"><p className="muted">{u.name.split(' ')[0]} has not shared workouts or progress.</p></section>}
        </>
      )}
    </div>
  );
}
