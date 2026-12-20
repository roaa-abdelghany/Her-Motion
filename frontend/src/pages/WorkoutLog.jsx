import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Spinner from '../components/Spinner.jsx';
import { useData } from '../hooks/useData.js';
import { useToast } from '../hooks/useToast.js';
import { exportHistoryCsv, exportHistoryJson } from '../utils/export.js';
import { formatDate, formatTimer, toDateKey } from '../utils/stats.js';

function WorkoutLog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    routines,
    exercises,
    history,
    loading,
    error: loadError,
    reload,
    saveWorkout,
  } = useData();
  const { showToast } = useToast();
  const routine = routines.find((item) => item.id === id);

  const [completedSets, setCompletedSets] = useState({});
  const [restLength, setRestLength] = useState(45);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => (currentSeconds > 0 ? currentSeconds - 1 : 0));
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
    }
  }, [isRunning, secondsLeft]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Workout log" title="Loading your workout…" />
        <div role="status" aria-busy="true" className="mt-8 grid gap-6 lg:grid-cols-3">
          <span className="sr-only">Loading workout details…</span>
          <div className="space-y-6 lg:col-span-2">
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-56 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-56 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Workout log" title="Workout log" />
        <div className="mt-8">
          <ErrorBox message={loadError} onRetry={reload} />
        </div>
      </div>
    );
  }

  if (!routine) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Workout log" title="Routine not found" />
        <div className="mt-8">
          <EmptyState
            icon="?"
            title="We could not find that routine"
            message="It may have been deleted. Choose another routine to start a workout."
            action={<Button to="/routines">Back to routines</Button>}
          />
        </div>
      </div>
    );
  }

  const routineExercises = routine.exercises
    .map((item) => {
      const exercise = exercises.find((entry) => entry.id === item.exerciseId);
      return exercise ? { ...item, exercise } : null;
    })
    .filter(Boolean);

  const totalSets = routineExercises.reduce(
    (total, item) => total + Number(item.sets || 0),
    0
  );
  const completedCount = Object.values(completedSets).filter(Boolean).length;
  const progressPercent = totalSets === 0 ? 0 : Math.round((completedCount / totalSets) * 100);

  function toggleSet(setKey) {
    setCompletedSets((currentSets) => ({
      ...currentSets,
      [setKey]: !currentSets[setKey],
    }));
    setError('');
  }

  function startRest() {
    const safeRest = Math.min(Math.max(Number(restLength) || 45, 5), 600);
    setRestLength(safeRest);
    setSecondsLeft(safeRest);
    setIsRunning(true);
  }

  function resetRest() {
    setIsRunning(false);
    setSecondsLeft(0);
  }

  async function handleSaveWorkout() {
    if (completedCount === 0) {
      setError('Complete at least one set before saving this workout.');
      return;
    }

    const muscleGroups = [
      ...new Set(routineExercises.map((item) => item.exercise.muscleGroup)),
    ];

    const entry = {
      id: `workout-${Date.now()}`,
      date: toDateKey(new Date()),
      routineId: routine.id,
      routineName: routine.name,
      duration: Number(routine.duration),
      calories: Math.round(Number(routine.duration) * 5),
      muscleGroups,
    };

    setIsSaving(true);
    try {
      await saveWorkout(entry);
      showToast('Workout saved to your history.', 'success');
      navigate('/dashboard');
    } catch (saveError) {
      showToast(
        saveError.message || 'Could not save this workout. Please try again.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader
        eyebrow="Workout log"
        title={routine.name}
        description={`${routine.category} · ${routine.duration} minutes · ${routineExercises.length} exercises`}
      >
        <Button to="/routines" variant="secondary">
          ← Back to routines
        </Button>
      </PageHeader>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-labelledby="session-title" className="app-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="session-title" className="font-heading text-xl font-medium app-heading">
                Today&apos;s session
              </h2>
              <p className="text-xs app-muted">
                {completedCount} of {totalSets} sets complete
              </p>
            </div>

            <div
              role="progressbar"
              aria-label="Workout progress"
              aria-valuemin="0"
              aria-valuemax={totalSets}
              aria-valuenow={completedCount}
              className="mt-4 h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-700"
            >
              <div
                className="h-full rounded-full bg-deep-rose dark:bg-rose"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ul className="mt-6 space-y-4">
              {routineExercises.map((item) => (
                <li
                  key={item.exerciseId}
                  className="rounded-xl border border-stone-200 bg-cream p-4 dark:border-stone-700 dark:bg-stone-900"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold app-heading">{item.exercise.name}</h3>
                    <p className="text-[11px] app-muted">
                      {item.exercise.muscleGroup} · rest {item.exercise.rest}s
                    </p>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {Array.from({ length: Number(item.sets) }, (_, setIndex) => {
                      const setKey = `${item.exerciseId}-${setIndex}`;
                      const checkboxId = `set-${setKey}`;
                      return (
                        <label
                          key={setKey}
                          htmlFor={checkboxId}
                          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs hover:bg-soft-gray dark:border-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700"
                        >
                          <input
                            id={checkboxId}
                            type="checkbox"
                            checked={Boolean(completedSets[setKey])}
                            onChange={() => toggleSet(setKey)}
                            className="h-5 w-5 rounded border-stone-300 text-deep-rose focus:ring-2 focus:ring-deep-rose dark:border-stone-500"
                          />
                          <span className="font-semibold app-heading">Set {setIndex + 1}</span>
                          <span className="ml-auto app-muted">
                            {item.reps} {item.exercise.repUnit}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>

            {error && (
              <p role="alert" className="mt-4 text-xs text-red-700 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 dark:border-stone-700">
              <p className="text-xs app-muted">
                Saving adds this session to your history and dashboard.
              </p>
              <Button onClick={handleSaveWorkout} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Spinner label="" className="h-4 w-4" />
                    Saving…
                  </>
                ) : (
                  'Save to history'
                )}
              </Button>
            </div>
          </section>

          <section aria-labelledby="history-title" className="app-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="history-title" className="font-heading text-xl font-medium app-heading">
                  Export workout history
                </h2>
                <p className="mt-1 text-xs app-muted">
                  Download all {history.length} saved sessions for your own records.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={() => exportHistoryCsv(history)}
                  disabled={history.length === 0}
                >
                  Export CSV
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => exportHistoryJson(history)}
                  disabled={history.length === 0}
                >
                  Export JSON
                </Button>
              </div>
            </div>

            <h3 className="mt-6 text-sm font-semibold app-heading">Recent history</h3>
            {history.length === 0 ? (
              <p className="mt-2 text-xs app-muted">No saved workouts yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-stone-200 dark:divide-stone-700">
                {history.slice(0, 5).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                  >
                    <span className="font-semibold app-heading">{entry.routineName}</span>
                    <span className="app-muted">
                      {formatDate(entry.date)} · {entry.duration} min · {entry.calories} cal
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-6" aria-label="Workout controls">
          <section aria-labelledby="rest-title" className="rounded-2xl bg-blush/60 p-6 dark:bg-stone-800">
            <h2 id="rest-title" className="font-heading text-lg font-medium app-heading">
              Rest timer
            </h2>
            <p className="mt-1 text-xs app-muted">
              Take a breath between sets. The timer cleans itself up when you leave the page.
            </p>

            <p
              role="timer"
              aria-live="off"
              className="mt-4 text-center font-heading text-4xl font-medium app-heading"
            >
              {formatTimer(secondsLeft)}
            </p>

            <InputField
              id="rest-length"
              label="Rest length (seconds)"
              type="number"
              min="5"
              max="600"
              value={restLength}
              onChange={(event) => setRestLength(event.target.value)}
              className="mt-4"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={startRest}>Start rest</Button>
              <Button variant="secondary" onClick={() => setIsRunning(false)} disabled={!isRunning}>
                Pause
              </Button>
              <Button variant="ghost" onClick={resetRest}>
                Reset
              </Button>
            </div>

            <p aria-live="polite" className="mt-3 text-[11px] app-muted">
              {isRunning
                ? 'Resting now. Stand tall and breathe slowly.'
                : secondsLeft === 0
                  ? 'Ready when you are.'
                  : 'Timer paused.'}
            </p>
          </section>

          <section aria-labelledby="summary-title" className="app-card p-6">
            <h2 id="summary-title" className="font-heading text-lg font-medium app-heading">
              Session summary
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="app-muted">Exercises</dt>
                <dd className="font-semibold app-heading">{routineExercises.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="app-muted">Sets complete</dt>
                <dd className="font-semibold app-heading">
                  {completedCount} / {totalSets}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="app-muted">Planned time</dt>
                <dd className="font-semibold app-heading">{routine.duration} min</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="app-muted">Estimated calories</dt>
                <dd className="font-semibold app-heading">
                  {Math.round(Number(routine.duration) * 5)}
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default WorkoutLog;
