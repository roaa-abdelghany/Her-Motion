import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useToast } from '../hooks/useToast.js';

const PAGE_SIZE = 6;
const SORT_OPTIONS = ['Recommended', 'Alphabetical', 'Duration'];
const DEFAULT_FILTERS = {
  q: '',
  muscle: 'All',
  equipment: 'All equipment',
  difficulty: 'All difficulties',
  sort: 'Recommended',
  page: 1,
};

function Exercises() {
  const { exercises, routines, loading, error, reload, addExerciseToRoutine } = useData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedExercise, setSelectedExercise] = useState(null);
  useDocumentTitle('Exercises');

  // Filter option lists only change when the exercise data changes.
  const { muscleGroups, equipmentOptions, difficultyOptions } = useMemo(
    () => ({
      muscleGroups: ['All', ...new Set(exercises.map((exercise) => exercise.muscleGroup))],
      equipmentOptions: [
        'All equipment',
        ...new Set(exercises.map((exercise) => exercise.equipment)),
      ],
      difficultyOptions: [
        'All difficulties',
        ...new Set(exercises.map((exercise) => exercise.difficulty)),
      ],
    }),
    [exercises]
  );

  // Filters live in the URL, so the view survives a refresh and can be bookmarked.
  // Missing or invalid values fall back to the defaults.
  const urlSearch = searchParams.get('q') || '';
  const rawMuscle = searchParams.get('muscle');
  const muscleGroup = muscleGroups.includes(rawMuscle) ? rawMuscle : DEFAULT_FILTERS.muscle;
  const rawEquipment = searchParams.get('equipment');
  const equipment = equipmentOptions.includes(rawEquipment)
    ? rawEquipment
    : DEFAULT_FILTERS.equipment;
  const rawDifficulty = searchParams.get('difficulty');
  const difficulty = difficultyOptions.includes(rawDifficulty)
    ? rawDifficulty
    : DEFAULT_FILTERS.difficulty;
  const rawSort = searchParams.get('sort');
  const sort = SORT_OPTIONS.includes(rawSort) ? rawSort : DEFAULT_FILTERS.sort;
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : DEFAULT_FILTERS.page;

  // The input updates while typing; its debounced copy is what gets saved in the URL.
  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = useDebounce(search, 300);

  function updateParams(changes, options = {}) {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      const isDefault =
        value === undefined ||
        value === null ||
        value === '' ||
        value === DEFAULT_FILTERS[key];
      if (isDefault) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(value));
      }
    });
    setSearchParams(nextParams, options);
  }

  // Keep the input in sync when the URL changes from Back/Forward or Clear filters.
  useEffect(() => {
    if (urlSearch !== debouncedSearch) {
      setSearch(urlSearch);
    }
  }, [urlSearch]);

  // Write the debounced search text to the URL. replace: true keeps Back useful while typing.
  useEffect(() => {
    if (debouncedSearch !== search || debouncedSearch === urlSearch) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    if (debouncedSearch.trim() === '') {
      nextParams.delete('q');
    } else {
      nextParams.set('q', debouncedSearch);
    }
    nextParams.delete('page');
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, search, urlSearch, searchParams, setSearchParams]);

  // Filtering is memoized so typing or opening the modal does not redo the work.
  const filteredExercises = useMemo(() => {
    const searchTerm = urlSearch.trim().toLowerCase();

    return exercises.filter((exercise) => {
      const searchText = `${exercise.name} ${exercise.muscleGroup} ${exercise.equipment}`.toLowerCase();
      const matchesSearch = searchTerm === '' || searchText.includes(searchTerm);
      const matchesMuscle = muscleGroup === 'All' || exercise.muscleGroup === muscleGroup;
      const matchesEquipment =
        equipment === 'All equipment' || exercise.equipment === equipment;
      const matchesDifficulty =
        difficulty === 'All difficulties' || exercise.difficulty === difficulty;

      return matchesSearch && matchesMuscle && matchesEquipment && matchesDifficulty;
    });
  }, [exercises, urlSearch, muscleGroup, equipment, difficulty]);

  // Sorting is memoized separately so it only re-runs when the filtered list or sort changes.
  const sortedExercises = useMemo(() => {
    const nextExercises = [...filteredExercises];
    if (sort === 'Alphabetical') {
      nextExercises.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === 'Duration') {
      nextExercises.sort((a, b) => a.duration - b.duration || a.name.localeCompare(b.name));
    }
    return nextExercises;
  }, [filteredExercises, sort]);

  // Pagination maths only runs when the sorted list or page number changes.
  const { totalPages, safePage, startIndex, endIndex, pageExercises } = useMemo(() => {
    const pages = Math.max(1, Math.ceil(sortedExercises.length / PAGE_SIZE));
    const currentPage = Math.min(page, pages);
    const start = (currentPage - 1) * PAGE_SIZE;

    return {
      totalPages: pages,
      safePage: currentPage,
      startIndex: start,
      endIndex: Math.min(start + PAGE_SIZE, sortedExercises.length),
      pageExercises: sortedExercises.slice(start, start + PAGE_SIZE),
    };
  }, [sortedExercises, page]);

  // Stable callbacks keep memoized cards from re-rendering for no reason.
  const closeAddModal = useCallback(() => setSelectedExercise(null), []);

  const resetFilters = useCallback(() => {
    setSearch('');
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const handleAddExercise = useCallback(
    async (routineId, exerciseId, sets, reps) => {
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
    },
    [addExerciseToRoutine, exercises, showToast]
  );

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
              onChange={(event) => updateParams({ equipment: event.target.value, page: 1 })}
              options={equipmentOptions}
              className="min-w-40"
            />
            <SelectField
              id="difficulty-filter"
              label="Filter by difficulty"
              hideLabel
              value={difficulty}
              onChange={(event) => updateParams({ difficulty: event.target.value, page: 1 })}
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
                onClick={() => updateParams({ muscle: group, page: 1 })}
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
          onChange={(event) => updateParams({ sort: event.target.value, page: 1 })}
          options={SORT_OPTIONS}
          className="w-40"
        />
      </div>

      {pageExercises.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pageExercises.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} onQuickAdd={setSelectedExercise} />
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
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={(nextPage) => updateParams({ page: nextPage })}
        />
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
        onClose={closeAddModal}
        onSubmit={handleAddExercise}
      />
    </div>
  );
}

export default Exercises;
