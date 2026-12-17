import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Dumbbell, Salad, TrendingUp, Target, BarChart3, Users, Bell, AlarmClock, FileDown,
  Settings, LifeBuoy, BookOpen, Search, LogOut, MoreHorizontal, Sun, Moon, Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api';
import Brand from './Brand';
import { Avatar, Modal } from './ui';

const GROUPS = [
  { title: 'Train', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/guide', label: 'Starter guide', icon: Sparkles },
    { to: '/workouts', label: 'Workouts', icon: Dumbbell },
    { to: '/nutrition', label: 'Nutrition', icon: Salad },
    { to: '/progress', label: 'Progress', icon: TrendingUp },
    { to: '/goals', label: 'Goals', icon: Target },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ] },
  { title: 'Connect', items: [
    { to: '/community', label: 'Community', icon: Users },
    { to: '/search', label: 'Search', icon: Search },
  ] },
  { title: 'Manage', items: [
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
    { to: '/reminders', label: 'Reminders', icon: AlarmClock },
    { to: '/reports', label: 'Reports', icon: FileDown },
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/support', label: 'Support', icon: LifeBuoy },
    { to: '/help', label: 'Help guide', icon: BookOpen },
  ] },
];
const TABS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Meals', icon: Salad },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
];

export default function Layout() {
  const { user, logout, setUser } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const [unread, setUnread] = useState(0);
  const [more, setMore] = useState(false);
  const [q, setQ] = useState('');
  const last = useRef(null);
  const main = useRef(null);

  // poll unread notifications; new ones surface as a toast (+ system notification when allowed)
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const { data } = await api.get('/notifications', { params: { unread: true, limit: 3 } });
        if (stop) return;
        setUnread(data.unread);
        if (last.current !== null && data.unread > last.current && data.items[0]) {
          const n = data.items[0];
          toast.info(`${n.title}: ${n.message}`);
          if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification(n.title, { body: n.message, icon: '/favicon.svg' });
        }
        last.current = data.unread;
      } catch { /* offline: try again next tick */ }
    };
    tick();
    const t = setInterval(tick, 45000);
    const onRead = () => tick();
    window.addEventListener('notifications:changed', onRead);
    return () => { stop = true; clearInterval(t); window.removeEventListener('notifications:changed', onRead); };
  }, [toast]);

  useEffect(() => { setMore(false); window.scrollTo({ top: 0 }); main.current?.focus({ preventScroll: true }); }, [loc.pathname]);

  const isDark = document.documentElement.dataset.theme !== 'light';
  const toggleTheme = async () => {
    const theme = isDark ? 'light' : 'dark';
    setUser((u) => ({ ...u, preferences: { ...u.preferences, theme } }));
    try { await api.put('/users/me/settings', { preferences: { theme } }); } catch { /* keeps local choice */ }
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const link = (i) => (
    <NavLink key={i.to} to={i.to} end={i.end}>
      <i.icon size={20} aria-hidden="true" />
      {i.label}
      {i.badge && unread > 0 && <span className="dot" aria-label={`${unread} unread`}>{unread > 99 ? '99+' : unread}</span>}
    </NavLink>
  );

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="shell">
        <aside className="sidebar" aria-label="Main navigation">
          <Brand />
          <nav className="nav">
            {GROUPS.map((g) => (
              <div key={g.title} style={{ display: 'contents' }}>
                <div className="nav-title">{g.title}</div>
                {g.items.map(link)}
              </div>
            ))}
          </nav>
          <div className="sidebar-foot">
            <Link to="/settings" className="me-card">
              <Avatar user={user} />
              <div style={{ minWidth: 0 }}><strong>{user.name}</strong><span>@{user.username}</span></div>
            </Link>
          </div>
        </aside>

        <div className="main-col">
          <header className="topbar">
            <div className="mobile-brand"><Brand /></div>
            <form className="search" onSubmit={submitSearch} role="search">
              <Search size={18} aria-hidden="true" />
              <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search workouts, meals, people" aria-label="Search workouts, meals and people" />
            </form>
            <div className="spacer" />
            <button type="button" className="btn ghost icon" onClick={toggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}>
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link to="/notifications" className={`btn ghost icon bell ${unread > 0 ? 'wiggle' : ''}`} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
              <Bell size={19} />
              {unread > 0 && <span className="count" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}
            </Link>
            <button type="button" className="btn ghost icon" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={19} /></button>
          </header>
          <main id="main" ref={main} tabIndex={-1} style={{ outline: 'none' }}>
            <div key={loc.pathname} className="route"><Outlet /></div>
          </main>
        </div>
      </div>

      <nav className="tabbar" aria-label="Quick navigation">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end}><t.icon size={22} aria-hidden="true" />{t.label}</NavLink>
        ))}
        <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog"><MoreHorizontal size={22} aria-hidden="true" />More</button>
      </nav>

      {more && (
        <Modal title="Menu" onClose={() => setMore(false)} narrow>
          <nav className="nav" aria-label="All sections">
            {GROUPS.flatMap((g) => g.items).map(link)}
            <a href="#logout" onClick={(e) => { e.preventDefault(); logout(); }}><LogOut size={20} aria-hidden="true" />Log out</a>
          </nav>
        </Modal>
      )}
    </>
  );
}
