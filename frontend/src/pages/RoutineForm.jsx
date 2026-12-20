import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SelectField from '../components/SelectField.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Spinner from '../components/Spinner.jsx';
import { routineCategories } from '../data/routines.js';
import { useData } from '../hooks/useData.js';
import { useToast } from '../hooks/useToast.js';
import { isWholeNumber } from '../utils/validation.js';

function RoutineForm() {
  const { id } = useParams();
  const { routines, exercises, loading, error, reload } = useData();
  const isEditing = Boolean(id);
  const pageTitle = isEditing ? 'Edit routine' : 'Create a routine';

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Routine builder" title={pageTitle} />
        <div role="status" aria-busy="true" className="mt-8 space-y-8">
          <span className="sr-only">Loading routine form…</span>
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Routine builder" title={pageTitle} />
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      </div>
    );
  }

  const existingRoutine = isEditing
    ? routines.find((routine) => routine.id === id)
    : null;

  if (isEditing && !existingRoutine) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHeader eyebrow="Routine builder" title="Routine not found" />
        <div className="mt-8">
          <EmptyState
            icon="?"
            title="We could not find that routine"
            message="It may have been deleted. You can go back and choose another routine."
            action={<Button to="/routines">Back to routines</Button>}
          />
        </div>
      </div>
    );
  }

  // The fields start once the routine data has arrived, so edit forms are pre-filled.
  return (
    <RoutineFormFields
      key={existingRoutine?.id || 'new'}
      existingRoutine={existingRoutine}
      exercises={exercises}
    />
  );
}

function RoutineFormFields({ existingRoutine, exercises }) {
  const isEditing = Boolean(existingRoutine);
  const navigate = useNavigate();
  const { saveRoutine } = useData();
  const { showToast } = useToast();

  const [form, setForm] = useState(() => ({
    name: existingRoutine?.name || '',
    category: existingRoutine?.category || 'Full body',
    duration: existingRoutine?.duration || 30,
    exercises: existingRoutine?.exercises
      ? existingRoutine.exercises.map((item) => ({ ...item }))
      : [],
  }));
  const [selectedExerciseId, setSelectedExerciseId] = useState(
    exercises[0]?.id || ''
  );
  const [errors, setErrors] = useState({});
  const [addError, setAddError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
  }

  function handleAddExercise() {
    const exercise = exercises.find((item) => item.id === selectedExerciseId);
    if (!exercise) {
      return;
    }

    if (form.exercises.some((item) => item.exerciseId === exercise.id)) {
      setAddError('That exercise is already in this routine.');
      return;
    }

    setForm((currentForm) => ({
      ...currentForm,
      exercises: [
        ...currentForm.exercises,
        { exerciseId: exercise.id, sets: exercise.sets, reps: exercise.reps },
      ],
    }));
    setAddError('');
    setErrors((currentErrors) => ({ ...currentErrors, exercises: undefined }));
  }

  function updateRoutineExercise(exerciseId, field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      exercises: currentForm.exercises.map((item) =>
        item.exerciseId === exerciseId ? { ...item, [field]: value } : item
      ),
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      rows: {
        ...(currentErrors.rows || {}),
        [exerciseId]: { ...(currentErrors.rows?.[exerciseId] || {}), [field]: undefined },
      },
    }));
  }

  function moveExercise(index, direction) {
    const targetIndex = index + direction;
    setForm((currentForm) => {
      if (targetIndex < 0 || targetIndex >= currentForm.exercises.length) {
        return currentForm;
      }

      const nextExercises = [...currentForm.exercises];
      const temporary = nextExercises[index];
      nextExercises[index] = nextExercises[targetIndex];
      nextExercises[targetIndex] = temporary;

      return { ...currentForm, exercises: nextExercises };
    });
  }

  function removeExercise(exerciseId) {
    setForm((currentForm) => ({
      ...currentForm,
      exercises: currentForm.exercises.filter(
        (item) => item.exerciseId !== exerciseId
      ),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const durationNumber = Number(form.duration);

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter a routine name with at least 2 characters.';
    }
    if (!form.category) {
      nextErrors.category = 'Please choose a category.';
    }
    if (!Number.isInteger(durationNumber) || durationNumber < 1 || durationNumber > 180) {
      nextErrors.duration = 'Enter a whole number of minutes from 1 to 180.';
    }
    if (form.exercises.length === 0) {
      nextErrors.exercises = 'Add at least one exercise to this routine.';
    }

    const rowErrors = {};
    form.exercises.forEach((item) => {
      const row = {};
      if (!isWholeNumber(item.sets, 1, 99)) {
        row.sets = 'Enter a whole number from 1 to 99.';
      }
      if (!isWholeNumber(item.reps, 1, 99)) {
        row.reps = 'Enter a whole number from 1 to 99.';
      }
      if (Object.keys(row).length > 0) {
        rowErrors[item.exerciseId] = row;
      }
    });

    if (Object.keys(rowErrors).length > 0) {
      nextErrors.rows = rowErrors;
      nextErrors.exercises = 'Check the sets and reps for the exercises below.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const savedRoutine = {
      id: existingRoutine?.id || `routine-${Date.now()}`,
      name: form.name.trim(),
      category: form.category,
      duration: durationNumber,
      description: existingRoutine?.description || 'A routine made by you.',
      exercises: form.exercises.map((item) => ({
        exerciseId: item.exerciseId,
        sets: Number(item.sets),
        reps: Number(item.reps),
      })),
    };

    setIsSubmitting(true);
    try {
      await saveRoutine(savedRoutine);
      showToast(isEditing ? 'Routine updated.' : 'Routine created.', 'success');
      navigate('/routines');
    } catch (saveError) {
      showToast(
        saveError.message || 'Could not save the routine. Please try again.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const exerciseOptions = exercises.map((exercise) => ({
    value: exercise.id,
    label: `${exercise.name} (${exercise.muscleGroup})`,
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader
        eyebrow="Routine builder"
        title={isEditing ? 'Edit routine' : 'Create a routine'}
        description={
          isEditing
            ? 'Update the name, time, or exercise order. Your changes are saved when you choose Save changes.'
            : 'Give your routine a name, choose a focus, and add the exercises that feel right.'
        }
      >
        <Button to="/routines" variant="secondary">
          ← Back to routines
        </Button>
      </PageHeader>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
        <section aria-labelledby="routine-details-title" className="app-card p-6 md:p-8">
          <h2 id="routine-details-title" className="font-heading text-xl font-medium app-heading">
            Routine details
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <InputField
              id="routine-name"
              label="Routine name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              error={errors.name}
              placeholder="For example, Gentle full body"
              className="sm:col-span-2"
            />
            <SelectField
              id="routine-form-category"
              label="Category"
              value={form.category}
              onChange={(event) => updateField('category', event.target.value)}
              options={routineCategories}
              error={errors.category}
            />
            <InputField
              id="routine-duration"
              label="Duration (minutes)"
              type="number"
              min="1"
              max="180"
              value={form.duration}
              onChange={(event) => updateField('duration', event.target.value)}
              error={errors.duration}
            />
          </div>
        </section>

        <section aria-labelledby="routine-exercises-title" className="app-card p-6 md:p-8">
          <div>
            <h2 id="routine-exercises-title" className="font-heading text-xl font-medium app-heading">
              Exercises in this routine
            </h2>
            <p className="mt-1 text-xs app-muted">
              Add an exercise, then set the number of sets and reps. Use the arrows to reorder.
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <SelectField
              id="routine-add-exercise"
              label="Choose an exercise"
              value={selectedExerciseId}
              onChange={(event) => {
                setSelectedExerciseId(event.target.value);
                setAddError('');
              }}
              options={exerciseOptions}
              className="w-full sm:flex-1"
            />
            <Button variant="secondary" onClick={handleAddExercise}>
              Add exercise
            </Button>
          </div>

          {addError && (
            <p role="status" className="mt-2 text-xs text-red-700 dark:text-red-400">
              {addError}
            </p>
          )}
          {errors.exercises && (
            <p role="alert" className="mt-2 text-xs text-red-700 dark:text-red-400">
              {errors.exercises}
            </p>
          )}

          {form.exercises.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-sm app-muted dark:border-stone-600">
              No exercises yet. Choose one above to begin.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {form.exercises.map((item, index) => {
                const exercise = exercises.find(
                  (entry) => entry.id === item.exerciseId
                );
                const rowErrors = errors.rows?.[item.exerciseId];

                return (
                  <li
                    key={item.exerciseId}
                    className="rounded-xl border border-stone-200 bg-cream p-4 dark:border-stone-700 dark:bg-stone-900"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold app-heading">
                          {index + 1}. {exercise?.name || item.exerciseId}
                        </p>
                        <p className="text-[11px] app-muted">
                          {exercise?.muscleGroup} · {exercise?.difficulty}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => moveExercise(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${exercise?.name || 'exercise'} up`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExercise(index, 1)}
                          disabled={index === form.exercises.length - 1}
                          aria-label={`Move ${exercise?.name || 'exercise'} down`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExercise(item.exerciseId)}
                          aria-label={`Remove ${exercise?.name || 'exercise'} from routine`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg text-lg text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:text-red-400 dark:hover:bg-stone-800"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-xs">
                      <InputField
                        id={`sets-${item.exerciseId}`}
                        label="Sets"
                        type="number"
                        min="1"
                        max="99"
                        value={item.sets}
                        onChange={(event) =>
                          updateRoutineExercise(item.exerciseId, 'sets', event.target.value)
                        }
                        error={rowErrors?.sets}
                      />
                      <InputField
                        id={`reps-${item.exerciseId}`}
                        label="Reps"
                        type="number"
                        min="1"
                        max="99"
                        value={item.reps}
                        onChange={(event) =>
                          updateRoutineExercise(item.exerciseId, 'reps', event.target.value)
                        }
                        error={rowErrors?.reps}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="flex flex-wrap justify-end gap-3">
          <Button to="/routines" variant="secondary">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner label="" className="h-4 w-4" />
                Saving…
              </>
            ) : isEditing ? (
              'Save changes'
            ) : (
              'Create routine'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default RoutineForm;
