import { useEffect, useState } from 'react';
import AddToRoutineModal from '../components/AddToRoutineModal.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import ExerciseCard from '../components/ExerciseCard.jsx';
import InputField from '../components/InputField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import SelectField from '../components/SelectField.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useData } from '../hooks/useData.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useToast } from '../hooks/useToast.js';

const PAGE_SIZE = 6;

function Exercises() {
  const { exercises, routines, loading, error, reload, addExerciseToRoutine } = useData();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [muscleGroup, setMuscleGroup] = useState('All');
  const [equipment, setEquipment] = useState('All equipment');
  const [difficulty, setDifficulty] = useState('All difficulties');
  const [sort, setSort] = useState('Recommended');
  const [page, setPage] = useState(1);
  const [selectedExercise, setSelectedExercise] = useState(null);

  const muscleGroups = ['All', ...new Set(exercises.map((exercise) => exercise.muscleGroup))];
  const equipmentOptions = [
    'All equipment',
    ...new Set(exercises.map((exercise) => exercise.equipment)),
  ];
  const difficultyOptions = [
    'All difficulties',
    ...new Set(exercises.map((exercise) => exercise.difficulty)),
  ];

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, muscleGroup, equipment, difficulty, sort]);

  const filteredExercises = exercises.filter((exercise) => {
    const searchText = `${exercise.name} ${exercise.muscleGroup} ${exercise.equipment}`.toLowerCase();
    const matchesSearch =
      debouncedSearch.trim() === '' ||
      searchText.includes(debouncedSearch.trim().toLowerCase());
    const matchesMuscle = muscleGroup === 'All' || exercise.muscleGroup === muscleGroup;
    const matchesEquipment =
      equipment === 'All equipment' || exercise.equipment === equipment;
    const matchesDifficulty =
      difficulty === 'All difficulties' || exercise.difficulty === difficulty;

    return matchesSearch && matchesMuscle && matchesEquipment && matchesDifficulty;
  });

  const sortedExercises = [...filteredExercises];
  if (sort === 'Alphabetical') {
    sortedExercises.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === 'Duration') {
    sortedExercises.sort((a, b) => a.duration - b.duration || a.name.localeCompare(b.name));
  }

  const totalPages = Math.max(1, Math.ceil(sortedExercises.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageExercises = sortedExercises.slice(startIndex, startIndex + PAGE_SIZE);
  const endIndex = Math.min(startIndex + PAGE_SIZE, sortedExercises.length);

  function resetFilters() {
    setSearch('');
    setMuscleGroup('All');
    setEquipment('All equipment');
    setDifficulty('All difficulties');
    setSort('Recommended');
    setPage(1);
  }

  async function handleAddExercise(routineId, exerciseId, sets, reps) {
    try {
      const routine = await addExerciseToRoutine(routineId, exerciseId, sets, reps);
      const exercise = exercises.find((item) => item.id === exerciseId);
      showToast(
        `${exercise?.name || 'Exercise'} was added to ${routine?.name || 'your routine'}.`,
        'success'
      );
      setSelectedExercise(null);
    } catch (addError) {
      showToast(addError.message || 'Could not add the exercise. Please try again.', 'error');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader
        eyebrow="Explore. Learn. Make it yours."
        title="Find your kind of movement."
        description="Clear guidance for every body, every goal, and wherever you're starting."
      />

      {loading ? (
        <div role="status" aria-busy="true" className="mt-8">
          <span className="sr-only">Loading exercises…</span>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
              <Skeleton key={index} className="h-72 w-full" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      ) : (
        <>
      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-stone-300/60 bg-white p-5 dark:border-stone-700 dark:bg-stone-800">
        <div>
          <h2 className="text-sm font-medium app-heading">
            You don’t have to know it all to begin.
          </h2>
          <p className="mt-1 text-xs app-muted">
            Every exercise includes step-by-step guidance, form tips, and a little room to adapt.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <InputField
            id="exercise-search"
            label="Search exercises"
            hideLabel
            type="search"
            placeholder="Search exercises, muscles, or equipment"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full"
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <SelectField
              id="equipment-filter"
              label="Filter by equipment"
              hideLabel
              value={equipment}
              onChange={(event) => setEquipment(event.target.value)}
              options={equipmentOptions}
              className="min-w-40"
            />
            <SelectField
              id="difficulty-filter"
              label="Filter by difficulty"
              hideLabel
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
              options={difficultyOptions}
              className="min-w-40"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {muscleGroups.map((group) => {
            const isActive = muscleGroup === group;
            const label = group === 'All' ? `All exercises · ${exercises.length}` : group;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMuscleGroup(group)}
                className={[
                  'min-h-11 rounded-full px-4 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                  isActive
                    ? 'bg-blush font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush'
                    : 'bg-white text-stone-600 hover:bg-soft-gray dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700',
                ].join(' ')}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-stone-200 pt-4 text-xs app-muted dark:border-stone-700 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite">
          {sortedExercises.length === 0
            ? 'No exercises match these filters.'
            : `Showing ${startIndex + 1}–${endIndex} of ${sortedExercises.length} exercises`}
        </p>
        <SelectField
          id="exercise-sort"
          label="Sort exercises"
          hideLabel
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          options={['Recommended', 'Alphabetical', 'Duration']}
          className="w-40"
        />
      </div>

      {pageExercises.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pageExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onQuickAdd={setSelectedExercise}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon="⌕"
            title="No exercises found"
            message="Try another search word, or clear the filters to see the whole library."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        </div>
      )}

      <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-6 dark:border-stone-700 sm:flex-row">
        <p className="text-xs app-muted">A little discovery goes a long way.</p>
        <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <div className="mt-12 flex flex-col gap-4 rounded-2xl bg-blush/60 p-6 dark:bg-stone-800 sm:flex-row sm:items-center sm:justify-between md:p-8">
        <div>
          <h2 className="font-heading text-2xl font-medium app-heading">
            Found a few favorites? Give them a home.
          </h2>
          <p className="mt-1 text-xs app-muted">
            Save your go-to movements in a routine, then make a little space for them in your
            week.
          </p>
        </div>
        <Button to="/routines/new">+ Create a routine</Button>
      </div>
        </>
      )}

      <AddToRoutineModal
        exercise={selectedExercise}
        routines={routines}
        onClose={() => setSelectedExercise(null)}
        onSubmit={handleAddExercise}
      />
    </div>
  );
}

export default Exercises;
