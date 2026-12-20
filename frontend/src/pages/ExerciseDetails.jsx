import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AddToRoutineModal from '../components/AddToRoutineModal.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import ExerciseCard from '../components/ExerciseCard.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useData } from '../hooks/useData.js';
import { useToast } from '../hooks/useToast.js';

function ExerciseDetails() {
  const { id } = useParams();
  const { exercises, routines, loading, error, reload, addExerciseToRoutine } = useData();
  const { showToast } = useToast();
  const [selectedExercise, setSelectedExercise] = useState(null);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Exercise library" title="Loading exercise…" />
        <div role="status" aria-busy="true" className="mt-8">
          <span className="sr-only">Loading exercise details…</span>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Skeleton className="h-80 w-full" />
              <Skeleton className="h-56 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-52 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Exercise library" title="Exercise details" />
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      </div>
    );
  }

  const exercise = exercises.find((item) => item.id === id);

  if (!exercise) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Exercise library" title="Exercise not found" />
        <div className="mt-8">
          <EmptyState
            icon="?"
            title="We could not find that exercise"
            message="It may have been removed, or the link may be incorrect."
            action={<Button to="/exercises">Back to the exercise library</Button>}
          />
        </div>
      </div>
    );
  }

  const relatedByMuscleGroup = exercises.filter(
    (item) => item.id !== exercise.id && item.muscleGroup === exercise.muscleGroup
  );
  const relatedFallback = exercises.filter(
    (item) =>
      item.id !== exercise.id &&
      !relatedByMuscleGroup.some((related) => related.id === item.id)
  );
  const relatedExercises = [...relatedByMuscleGroup, ...relatedFallback].slice(0, 3);

  async function handleAddExercise(routineId, exerciseId, sets, reps) {
    try {
      const routine = await addExerciseToRoutine(routineId, exerciseId, sets, reps);
      const addedExercise = exercises.find((item) => item.id === exerciseId);
      showToast(
        `${addedExercise?.name || 'Exercise'} was added to ${routine?.name || 'your routine'}.`,
        'success'
      );
      setSelectedExercise(null);
    } catch (addError) {
      showToast(addError.message || 'Could not add the exercise. Please try again.', 'error');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <Link
        to="/exercises"
        className="inline-flex min-h-11 items-center text-xs font-medium text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
      >
        ← Back to exercise library
      </Link>

      <div className="mt-4">
        <PageHeader
          eyebrow={`${exercise.muscleGroup} · ${exercise.difficulty}`}
          title={exercise.name}
          description={exercise.description}
        >
          <Button onClick={() => setSelectedExercise(exercise)}>+ Add to routine</Button>
        </PageHeader>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <figure>
            <img
              src={exercise.image}
              alt={`${exercise.name} demonstration`}
              className="aspect-[4/3] w-full rounded-3xl object-cover lg:aspect-[896/490]"
            />
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs app-muted">
              <span>{exercise.mediaCaption}</span>
              <span className="rounded-full bg-sage px-3 py-1 font-medium text-stone-800 dark:bg-stone-700 dark:text-stone-100">
                {exercise.difficulty} friendly
              </span>
            </figcaption>
          </figure>

          <section aria-labelledby="steps-title" className="app-card p-6 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
              Move with confidence
            </p>
            <h2 id="steps-title" className="mt-1 font-heading text-2xl font-medium app-heading">
              Let’s take it step by step.
            </h2>
            <p className="mt-2 text-sm app-muted">
              Slow and steady is a great place to start. Quality matters more than how many you
              do.
            </p>

            <ol className="mt-6 space-y-5">
              {exercise.steps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold app-heading">{step.title}</h3>
                    <p className="text-sm app-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6" aria-label="Exercise summary">
          <section aria-labelledby="about-title" className="app-card p-5">
            <h2 id="about-title" className="font-heading text-lg font-medium app-heading">
              A little about this move
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs app-muted">Difficulty</dt>
                <dd className="font-semibold app-heading">{exercise.difficulty}</dd>
              </div>
              <div>
                <dt className="text-xs app-muted">Equipment</dt>
                <dd className="font-semibold app-heading">{exercise.equipment}</dd>
              </div>
              <div>
                <dt className="text-xs app-muted">Movement</dt>
                <dd className="font-semibold app-heading">{exercise.muscleGroup}</dd>
              </div>
              <div>
                <dt className="text-xs app-muted">Target muscles</dt>
                <dd className="font-semibold app-heading">{exercise.targetMuscles.join(', ')}</dd>
              </div>
              <div>
                <dt className="text-xs app-muted">Time</dt>
                <dd className="font-semibold app-heading">{exercise.duration} minutes</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="room-title" className="rounded-2xl bg-blush/60 p-5 dark:bg-stone-800">
            <h2 id="room-title" className="font-heading text-lg font-medium app-heading">
              Make room for this move.
            </h2>
            <p className="mt-1 text-xs app-muted">
              Add it to a favorite routine or start a new one.
            </p>
            <Button className="mt-3 w-full" onClick={() => setSelectedExercise(exercise)}>
              + Add to routine
            </Button>
          </section>

          <section aria-labelledby="start-title" className="rounded-2xl bg-peach p-5 dark:bg-stone-800">
            <h2 id="start-title" className="font-heading text-lg font-medium app-heading">
              Your starting point
            </h2>
            <dl className="mt-3 flex justify-between gap-2 border-b border-stone-300/60 pb-4 text-center dark:border-stone-600">
              <div className="flex flex-col-reverse">
                <dt className="text-xs app-muted">sets</dt>
                <dd className="font-heading text-2xl app-heading">{exercise.sets}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-xs app-muted">{exercise.repUnit}</dt>
                <dd className="font-heading text-2xl app-heading">{exercise.reps}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-xs app-muted">rest</dt>
                <dd className="font-heading text-2xl app-heading">{exercise.rest}s</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs app-muted">
              Begin with fewer reps if that feels better. Move slowly and keep breathing.
            </p>
          </section>

          <section aria-labelledby="kind-title" className="rounded-2xl bg-sage p-5 dark:bg-stone-700">
            <h2 id="kind-title" className="font-heading text-lg font-medium app-heading">
              Be kind to your body.
            </h2>
            <ul className="mt-3 space-y-2 text-xs app-muted">
              {exercise.safetyTips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span aria-hidden="true" className="text-deep-rose dark:text-blush">
                    ✓
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] app-muted">
              This guidance is educational, not medical advice. Ask a qualified professional if
              you’re unsure what’s right for you.
            </p>
          </section>
        </aside>
      </div>

      <section aria-labelledby="pair-title" className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="pair-title" className="font-heading text-lg font-medium app-heading">
            A few moves to pair it with
          </h2>
          <Link
            to="/exercises"
            className="inline-flex min-h-11 items-center text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
          >
            Explore all →
          </Link>
        </div>

        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {relatedExercises.map((relatedExercise) => (
            <li key={relatedExercise.id} className="contents">
              <ExerciseCard
                exercise={relatedExercise}
                onQuickAdd={setSelectedExercise}
              />
            </li>
          ))}
        </ul>
      </section>

      <AddToRoutineModal
        exercise={selectedExercise}
        routines={routines}
        onClose={() => setSelectedExercise(null)}
        onSubmit={handleAddExercise}
      />
    </div>
  );
}

export default ExerciseDetails;
