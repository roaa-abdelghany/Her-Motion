import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Exercises from './pages/Exercises.jsx';
import ExerciseDetails from './pages/ExerciseDetails.jsx';
import Routines from './pages/Routines.jsx';
import RoutineForm from './pages/RoutineForm.jsx';
import WorkoutLog from './pages/WorkoutLog.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';
import { exercises } from './data/exercises.js';
import { initialFavoriteRoutineIds, initialRoutines } from './data/routines.js';
import { initialHistory } from './data/history.js';
import { initialSettings } from './data/settings.js';
import { useLocalStorage } from './hooks/useLocalStorage.js';

function App() {
  const location = useLocation();
  const [routines, setRoutines] = useLocalStorage('her-motion-routines', initialRoutines);
  const [favoriteRoutineIds, setFavoriteRoutineIds] = useLocalStorage(
    'her-motion-favorite-routines',
    initialFavoriteRoutineIds
  );
  const [history, setHistory] = useLocalStorage('her-motion-history', initialHistory);
  const [settings, setSettings] = useLocalStorage('her-motion-settings', initialSettings);
  const [theme, setTheme] = useLocalStorage('her-motion-theme', 'light');
  const [session, setSession] = useLocalStorage('her-motion-session', null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  function handleSaveRoutine(routine) {
    setRoutines((currentRoutines) => {
      const exists = currentRoutines.some((item) => item.id === routine.id);
      if (exists) {
        return currentRoutines.map((item) => (item.id === routine.id ? routine : item));
      }
      return [...currentRoutines, routine];
    });
  }

  function handleDeleteRoutine(routineId) {
    setRoutines((currentRoutines) => currentRoutines.filter((item) => item.id !== routineId));
    setFavoriteRoutineIds((currentFavorites) =>
      currentFavorites.filter((id) => id !== routineId)
    );
  }

  function handleToggleFavorite(routineId) {
    setFavoriteRoutineIds((currentFavorites) => {
      if (currentFavorites.includes(routineId)) {
        return currentFavorites.filter((id) => id !== routineId);
      }
      return [...currentFavorites, routineId];
    });
  }

  function handleAddExerciseToRoutine(routineId, exerciseId, sets, reps) {
    setRoutines((currentRoutines) =>
      currentRoutines.map((routine) => {
        if (routine.id !== routineId) {
          return routine;
        }

        const existingExercise = routine.exercises.find(
          (item) => item.exerciseId === exerciseId
        );

        if (existingExercise) {
          return {
            ...routine,
            exercises: routine.exercises.map((item) =>
              item.exerciseId === exerciseId ? { ...item, sets, reps } : item
            ),
          };
        }

        return {
          ...routine,
          exercises: [...routine.exercises, { exerciseId, sets, reps }],
        };
      })
    );
  }

  function handleSaveWorkout(entry) {
    setHistory((currentHistory) => [entry, ...currentHistory]);
  }

  function handleLogin(user) {
    setSession(user);
  }

  function handleLogout() {
    setSession(null);
  }

  function handleSaveSettings(nextSettings) {
    setSettings(nextSettings);
    if (session) {
      setSession({
        ...session,
        name: `${nextSettings.firstName} ${nextSettings.lastName}`.trim(),
        email: nextSettings.email,
      });
    }
  }

  function handleThemeChange(nextTheme) {
    setTheme(nextTheme);
  }

  return (
    <Routes>
      <Route element={<Layout session={session} onLogout={handleLogout} />}>
        <Route path="/" element={<Home exercises={exercises} routines={routines} />} />
        <Route
          path="/dashboard"
          element={
            <Dashboard history={history} settings={settings} session={session} />
          }
        />
        <Route
          path="/exercises"
          element={
            <Exercises
              exercises={exercises}
              routines={routines}
              onAddExerciseToRoutine={handleAddExerciseToRoutine}
            />
          }
        />
        <Route
          path="/exercises/:id"
          element={
            <ExerciseDetails
              key={location.pathname}
              exercises={exercises}
              routines={routines}
              onAddExerciseToRoutine={handleAddExerciseToRoutine}
            />
          }
        />
        <Route
          path="/routines"
          element={
            <Routines
              routines={routines}
              exercises={exercises}
              history={history}
              favoriteRoutineIds={favoriteRoutineIds}
              onToggleFavorite={handleToggleFavorite}
              onDeleteRoutine={handleDeleteRoutine}
            />
          }
        />
        <Route
          path="/routines/new"
          element={
            <RoutineForm
              key={location.pathname}
              routines={routines}
              exercises={exercises}
              onSaveRoutine={handleSaveRoutine}
            />
          }
        />
        <Route
          path="/routines/:id/edit"
          element={
            <RoutineForm
              key={location.pathname}
              routines={routines}
              exercises={exercises}
              onSaveRoutine={handleSaveRoutine}
            />
          }
        />
        <Route
          path="/routines/:id/workout"
          element={
            <WorkoutLog
              key={location.pathname}
              routines={routines}
              exercises={exercises}
              history={history}
              onSaveWorkout={handleSaveWorkout}
            />
          }
        />
        <Route path="/login" element={<Login session={session} onLogin={handleLogin} />} />
        <Route path="/register" element={<Register session={session} onLogin={handleLogin} />} />
        <Route
          path="/settings"
          element={
            <Settings
              settings={settings}
              session={session}
              theme={theme}
              onSaveSettings={handleSaveSettings}
              onThemeChange={handleThemeChange}
              onLogout={handleLogout}
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
