import { useCallback, useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../api';

/** GET helper: const { data, loading, error, reload } = useApi('/workouts', { page: 1 }) */
export default function useApi(path, params, { skip = false } = {}) {
  const [state, setState] = useState({ data: null, loading: !skip, error: '' });
  const key = JSON.stringify([path, params]);
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (skip) return;
    const mine = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const res = await api.get(path, { params });
      if (mine === seq.current) setState({ data: res.data, loading: false, error: '' });
    } catch (e) {
      if (mine === seq.current) setState((s) => ({ data: s.data, loading: false, error: errMsg(e) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, skip]);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}
