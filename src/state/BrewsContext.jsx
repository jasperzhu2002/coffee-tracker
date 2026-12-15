import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createBrew, fetchBrews, patchNotes, putBrew, removeBrew } from '../api/brews';

const BrewsContext = createContext(null);

export function BrewsProvider({ children }) {
  const [brews, setBrews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setBrews(await fetchBrews());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Saves a new brew; resolves with the saved brew, rejects if the server refuses it. */
  const addBrew = useCallback(async (brew) => {
    const saved = await createBrew(brew);
    setBrews((prev) => [saved, ...prev]);
    return saved;
  }, []);

  /** Saves edited settings; resolves with the saved brew, rejects if the server refuses them. */
  const updateBrew = useCallback(async (id, brew) => {
    const saved = await putBrew(id, brew);
    setBrews((prev) => prev.map((b) => (b.id === id ? saved : b)));
    return saved;
  }, []);

  /** Optimistic: shows the new notes at once, puts the old ones back if saving fails. */
  const updateNotes = useCallback(async (id, notes) => {
    let previous;
    setBrews((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        previous = b.notes;
        return { ...b, notes };
      }),
    );
    try {
      await patchNotes(id, notes);
    } catch (err) {
      setBrews((prev) => prev.map((b) => (b.id === id ? { ...b, notes: previous } : b)));
      setError(`Couldn't save notes: ${err.message}`);
    }
  }, []);

  /** Optimistic: removes the brew at once, restores it in place if deleting fails. */
  const deleteBrew = useCallback(async (id) => {
    let removed;
    let index = -1;
    setBrews((prev) => {
      index = prev.findIndex((b) => b.id === id);
      if (index === -1) return prev;
      removed = prev[index];
      return prev.filter((b) => b.id !== id);
    });
    try {
      await removeBrew(id);
    } catch (err) {
      if (removed) {
        setBrews((prev) => [...prev.slice(0, index), removed, ...prev.slice(index)]);
      }
      setError(`Couldn't delete brew: ${err.message}`);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ brews, loading, error, clearError, reload, addBrew, updateBrew, updateNotes, deleteBrew }),
    [brews, loading, error, clearError, reload, addBrew, updateBrew, updateNotes, deleteBrew],
  );

  return <BrewsContext.Provider value={value}>{children}</BrewsContext.Provider>;
}

export function useBrews() {
  const ctx = useContext(BrewsContext);
  if (!ctx) throw new Error('useBrews must be used inside <BrewsProvider>');
  return ctx;
}
