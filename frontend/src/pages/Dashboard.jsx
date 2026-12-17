import { Link } from 'react-router-dom';
import { Dumbbell, Flame, Scale, Salad, CheckCircle2, ArrowRight, Target, Trophy, Play } from 'lucide-react';
import useApi from '../utils/useApi';
import api, { errMsg, localToday } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { showWeight, unitLabels } from '../utils/units';
import { fmtDate, num, cap } from '../utils/format';
import { Empty, ErrorBox, Ring, Skeleton } from '../components/ui';
import Ribbon from '../components/Ribbon';
import { RunnerHero } from '../components/art';
import { celebrate } from '../components/fx';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function Dashboard() {
  const { user, units, setUser } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/dashboard');

  if (loading && !data) return <div className="page"><Skeleton h={250} /><Skeleton h={120} count={2} /></div>;
  if (error && !data) return <div className="page"><ErrorBox message={error} onRetry={reload} /></div>;
  const { stats, weekly, nextWorkout, recentWorkouts, recentMeals, recentProgress, goals } = data;
  const wl = unitLabels(units).weight;
  const maxMin = Math.max(30, ...weekly.map((d) => d.minutes));
  const todayKey = localToday();

  const complete = async () => {
    try { await api.patch(`/workouts/${nextWorkout.id}/complete`); toast.success(`${nextWorkout.name} completed. Nice work!`); celebrate(); window.dispatchEvent(new Event('notifications:changed')); reload(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div><h1>{greet()}, {user.name.split(' ')[0]}</h1><p>Here is where your training stands today.</p></div>
        <Link to="/workouts?new=1" className="btn"><Dumbbell size={18} /> Log a workout</Link>
      </div>

      {user.onboardingDone === false && (
        <section className="card welcome" aria-label="Welcome">
          <div className="stack-sm">
            <h2>New to fitness? Start here.</h2>
            <p className="muted">We will tell you how many calories to eat, which exercises to try and show food calories in plain words. It takes two minutes.</p>
            <div className="cluster">
              <Link to="/guide" className="btn">Open the Starter guide</Link>
              <button type="button" className="btn ghost" onClick={async () => { try { const { data: d } = await api.put('/users/me/settings', { onboardingDone: true }); setUser(d.user); } catch (e) { toast.error(errMsg(e)); } }}>I know my way around</button>
            </div>
          </div>
          <RunnerHero />
        </section>
      )}

      <section className="session" aria-labelledby="session-title">
        <Ribbon />
        {nextWorkout ? (
          <>
            <div className="cluster"><span className="chip">{cap(nextWorkout.category)}</span><span className="chip">{fmtDate(nextWorkout.date) === fmtDate(`${todayKey}T00:00:00Z`) ? 'Today' : fmtDate(nextWorkout.date)}</span>{nextWorkout.durationMin > 0 && <span className="chip">{nextWorkout.durationMin} min</span>}</div>
            <h2 id="session-title">{nextWorkout.name}</h2>
            <p>{nextWorkout.exercises.length ? nextWorkout.exercises.slice(0, 3).map((e) => e.name).join(', ') + (nextWorkout.exercises.length > 3 ? ` and ${nextWorkout.exercises.length - 3} more` : '') : 'Open the workout to add exercises.'}</p>
            <div className="cluster">
              <button type="button" className="btn" onClick={complete}><CheckCircle2 size={18} /> Mark as done</button>
              <Link to="/workouts" className="btn ghost">View workouts</Link>
            </div>
          </>
        ) : (
          <>
            <span className="chip" style={{ width: 'fit-content' }}>Nothing planned</span>
            <h2 id="session-title">Plan your next session</h2>
            <p>Add a workout with exercises, sets and weights, and it shows up here on the day.</p>
            <div className="cluster"><Link to="/workouts?new=1" className="btn"><Play size={18} /> Plan a workout</Link></div>
          </>
        )}
      </section>

      <div className="grid cols-4 keep2">
        <div className="card stat">
          <Dumbbell size={20} color="var(--lime)" aria-hidden="true" />
          <div className="v">{stats.workoutsThisWeek}<small>/ {stats.weeklyTarget}</small></div>
          <div className="l">Workouts this week</div>
          <div className={`progress ${stats.workoutsThisWeek > stats.weeklyTarget ? 'over' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={stats.weeklyTarget} aria-valuenow={stats.workoutsThisWeek} aria-label="Weekly workout target"><i style={{ width: `${Math.min(100, (stats.workoutsThisWeek / stats.weeklyTarget) * 100)}%` }} /></div>
        </div>
        <div className="card stat">
          <Flame size={20} color="var(--lime)" aria-hidden="true" />
          <div className="v">{stats.streak}<small>{stats.streak === 1 ? 'day' : 'days'}</small></div>
          <div className="l">Current streak</div>
        </div>
        <div className="card stat">
          <Salad size={20} color="var(--lime)" aria-hidden="true" />
          <div className="v">{num(stats.caloriesToday)}<small>kcal</small></div>
          <div className="l">of {num(stats.calorieTarget)} today</div>
          <div className={`progress ${stats.caloriesToday > stats.calorieTarget ? 'over' : ''}`} aria-hidden="true"><i style={{ width: `${Math.min(100, (stats.caloriesToday / stats.calorieTarget) * 100)}%` }} /></div>
        </div>
        <div className="card stat">
          <Scale size={20} color="var(--lime)" aria-hidden="true" />
          <div className="v">{stats.weight ? num(showWeight(stats.weight.current, units), 1) : '-'}<small>{wl}</small></div>
          <div className="l">{stats.weight ? (stats.weight.change === 0 ? 'No change recently' : `${stats.weight.change > 0 ? '+' : ''}${num(showWeight(Math.abs(stats.weight.change), units) * Math.sign(stats.weight.change), 1)} ${wl} recently`) : 'Log your weight'}</div>
        </div>
      </div>

      <div className="grid main-side">
        <div className="stack">
          <section className="card">
            <div className="card-head"><div><h2>Last 7 days</h2><p>Training minutes per day</p></div><Link to="/analytics" className="btn ghost sm">Analytics <ArrowRight size={16} /></Link></div>
            <div className="week-bars" role="img" aria-label={`Training minutes over the last 7 days: ${weekly.map((d) => d.minutes).join(', ')}`}>
              {weekly.map((d) => (
                <div key={d.date} className={`${d.minutes ? 'on' : ''} ${d.date === todayKey ? 'today' : ''}`}>
                  <i style={{ height: `${Math.max(6, (d.minutes / maxMin) * 90)}px` }} />
                  <span>{DOW[new Date(`${d.date}T00:00:00Z`).getUTCDay()]}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head"><h2>Recent workouts</h2><Link to="/workouts" className="btn ghost sm">All workouts</Link></div>
            {recentWorkouts.length === 0 ? <Empty icon={Dumbbell} title="No workouts yet" action={<Link to="/workouts?new=1" className="btn sm">Add your first workout</Link>}>Your latest sessions will appear here.</Empty> : (
              <div className="list">
                {recentWorkouts.map((w) => (
                  <div key={w.id} className="list-item">
                    <span className="badge-ico"><Dumbbell size={20} aria-hidden="true" /></span>
                    <div className="grow"><strong>{w.name}</strong><span>{fmtDate(w.date)} &middot; {cap(w.category)}{w.durationMin ? ` · ${w.durationMin} min` : ''}</span></div>
                    <span className={`chip ${w.status === 'completed' ? 'ok' : 'warn'}`}>{w.status === 'completed' ? 'Done' : 'Planned'}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-head"><h2>Active goals</h2><Link to="/goals" className="btn ghost sm">Goals</Link></div>
            {goals.length === 0 ? <Empty icon={Target} title="No active goals" action={<Link to="/goals" className="btn sm">Set a goal</Link>}>Pick something to work towards.</Empty> : (
              <div className="stack-sm">
                {goals.map((g) => (
                  <div key={g.id}>
                    <div className="between"><b>{g.title}</b><span className="muted tiny">{g.percent}%</span></div>
                    <div className="progress" role="progressbar" aria-valuenow={g.percent} aria-valuemin={0} aria-valuemax={100} aria-label={g.title} style={{ marginTop: 8 }}><i style={{ width: `${g.percent}%` }} /></div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-head"><h2>Latest meals</h2><Link to="/nutrition" className="btn ghost sm">Nutrition</Link></div>
            {recentMeals.length === 0 ? <Empty icon={Salad} title="No meals logged" action={<Link to="/nutrition?new=1" className="btn sm">Log a meal</Link>}>Track what you eat to see calories and macros.</Empty> : (
              <div className="list">
                {recentMeals.map((m) => (
                  <div key={m.id} className="list-item">
                    <div className="grow"><strong>{cap(m.mealType)}: {m.items.map((i) => i.name).join(', ')}</strong><span>{fmtDate(m.date)}</span></div>
                    <b className="nowrap">{m.calories} kcal</b>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-head"><h2>Progress log</h2><Link to="/progress" className="btn ghost sm">Progress</Link></div>
            {recentProgress.length === 0 ? <Empty icon={Trophy} title="No entries yet">Record your weight or measurements.</Empty> : (
              <div className="list">
                {recentProgress.slice(0, 4).map((p) => (
                  <div key={p.id} className="list-item">
                    <div className="grow"><strong>{p.weightKg != null ? `${num(showWeight(p.weightKg, units), 1)} ${wl}` : 'Measurements'}</strong><span>{fmtDate(p.date)}</span></div>
                    {p.bodyFat != null && <span className="chip">{p.bodyFat}% fat</span>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
