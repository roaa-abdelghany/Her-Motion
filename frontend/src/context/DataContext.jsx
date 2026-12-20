import { createContext, useEffect, useState } from 'react';
import { initialFavoriteRoutineIds } from '../data/routines.js';
import { initialSettings } from '../data/settings.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import {
  createHistoryEntry,
  createRoutine,
  deleteRoutine,
  getExercises,
  getHistory,
  getRoutines,
  getSettings,
  updateRoutine,
  updateSettings,
} from '../services/api.js';

export const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [exercises, setExercises] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [history, setHistory] = useState([]);
  const [settings, setSettings] = useState(initialSettings);
  const [favoriteRoutineIds, setFavoriteRoutineIds] = useLocalStorage(
    'her-motion-favorite-routines',
    initialFavoriteRoutineIds
  );
  const [theme, setTheme] = useLocalStorage('her-motion-theme', 'light');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [nextExercises, nextRoutines, nextHistory, nextSettings] = await Promise.all([
        getExercises(),
        getRoutines(),
        getHistory(),
        getSettings(),
      ]);

      setExercises(nextExercises);
      setRoutines(nextRoutines);
      setHistory(nextHistory);
      setSettings({ ...initialSettings, ...nextSettings });
    } catch (loadError) {
      setError(loadError.message || 'Could not load your data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Dark mode is a class on the <html> element.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  async function saveRoutine(routine) {
    const exists = routines.some((item) => item.id === routine.id);
    const saved = exists
      ? await updateRoutine(routine.id, routine)
      : await createRoutine(routine);

    setRoutines((current) =>
      exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved]
    );

    return saved;
  }

  async function removeRoutine(routineId) {
    await deleteRoutine(routineId);
    setRoutines((current) => current.filter((item) => item.id !== routineId));
    setFavoriteRoutineIds((current) => current.filter((id) => id !== routineId));
  }

  function toggleFavorite(routineId) {
    setFavoriteRoutineIds((current) =>
      current.includes(routineId)
        ? current.filter((id) => id !== routineId)
        : [...current, routineId]
    );
  }

  async function addExerciseToRoutine(routineId, exerciseId, sets, reps) {
    const routine = routines.find((item) => item.id === routineId);
    if (!routine) {
      throw new Error('That routine could not be found.');
    }

    const existingExercise = routine.exercises.find(
      (item) => item.exerciseId === exerciseId
    );
    const nextExercises = existingExercise
      ? routine.exercises.map((item) =>
          item.exerciseId === exerciseId ? { ...item, sets, reps } : item
        )
      : [...routine.exercises, { exerciseId, sets, reps }];

    const saved = await updateRoutine(routine.id, { ...routine, exercises: nextExercises });
    setRoutines((current) =>
      current.map((item) => (item.id === saved.id ? saved : item))
    );

    return saved;
  }

  async function saveWorkout(entry) {
    const saved = await createHistoryEntry(entry);
    setHistory((current) => [saved, ...current]);
    return saved;
  }

  async function saveSettings(nextSettings) {
    const saved = await updateSettings(nextSettings);
    const merged = { ...initialSettings, ...saved };
    setSettings(merged);
    return merged;
  }

  return (
    <DataContext.Provider
      value={{
        exercises,
        routines,
        history,
        settings,
        favoriteRoutineIds,
        theme,
        setTheme,
        loading,
        error,
        reload: loadData,
        saveRoutine,
        removeRoutine,
        toggleFavorite,
        addExerciseToRoutine,
        saveWorkout,
        saveSettings,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
