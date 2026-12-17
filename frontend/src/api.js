import axios from 'axios';

export const TOKEN_KEY = 'fittrack_token';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 20000 });

export const localToday = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

api.interceptors.request.use((cfg) => {
  let token = null;
  try { token = localStorage.getItem(TOKEN_KEY); } catch { /* storage blocked */ }
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  cfg.headers['x-today'] = localToday();
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !String(err.config?.url).startsWith('/auth/login')) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) =>
  e?.response?.data?.message || (e?.request ? 'Cannot reach the server. Check your connection and try again.' : e?.message || 'Something went wrong');

/** { fieldName: message } from a 422 response */
export const fieldErrors = (e) => {
  const out = {};
  (e?.response?.data?.details || []).forEach((d) => { if (d.field && !out[d.field]) out[d.field] = d.message; });
  return out;
};

export const assetUrl = (p) => (!p ? '' : p.startsWith('http') ? p : `${import.meta.env.VITE_ASSET_URL || ''}${p}`);

/** Download a file endpoint (CSV / PDF / JSON) with the auth header */
export async function download(path, params, fallbackName) {
  const res = await api.get(path, { params, responseType: 'blob' });
  const cd = res.headers['content-disposition'] || '';
  const name = (cd.match(/filename="?([^"]+)"?/) || [])[1] || fallbackName;
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default api;
