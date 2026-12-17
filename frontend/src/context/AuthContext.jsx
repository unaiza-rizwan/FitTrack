import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { TOKEN_KEY } from '../api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

const THEME_KEY = 'fittrack_theme';
const safe = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

function applyTheme(pref) {
  const dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0d1511' : '#eef1e4');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!safe.get(TOKEN_KEY));

  const logout = useCallback(() => { safe.del(TOKEN_KEY); setUser(null); }, []);

  useEffect(() => {
    if (!safe.get(TOKEN_KEY)) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => safe.del(TOKEN_KEY)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const themePref = user?.preferences?.theme || safe.get(THEME_KEY) || 'dark';
  useEffect(() => {
    applyTheme(themePref);
    safe.set(THEME_KEY, themePref);
    if (themePref !== 'system') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const fn = () => applyTheme('system');
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [themePref]);

  const value = useMemo(() => ({
    user, loading, setUser, logout,
    units: user?.preferences?.units || 'metric',
    async login(login, password) {
      const { data } = await api.post('/auth/login', { login, password });
      safe.set(TOKEN_KEY, data.token);
      setUser(data.user);
      return data.user;
    },
    async register(formData) {
      const { data } = await api.post('/auth/register', formData);
      // With email verification on, no token is issued until the code is confirmed
      if (data.needsVerification) return data;
      safe.set(TOKEN_KEY, data.token);
      setUser(data.user);
      return data;
    },
    async verifyEmail(email, code) {
      const { data } = await api.post('/auth/verify-email', { email, code });
      if (data.token) { safe.set(TOKEN_KEY, data.token); setUser(data.user); }
      return data;
    },
  }), [user, loading, logout]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
