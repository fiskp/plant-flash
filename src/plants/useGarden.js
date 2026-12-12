import { useCallback, useEffect, useState } from 'react';
import { fetchGarden } from './api.js';

/** Loads the signed-in user's plants, schedules and care history, with a reload function. */
export function useGarden() {
  const [state, setState] = useState({ loading: true, error: '', garden: null });

  const reload = useCallback(async () => {
    try {
      const garden = await fetchGarden();
      setState({ loading: false, error: '', garden });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message ?? 'Could not load your garden.' }));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
