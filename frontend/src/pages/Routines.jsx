import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import InputField from '../components/InputField.jsx';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RoutineCard from '../components/RoutineCard.jsx';
import SelectField from '../components/SelectField.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Spinner from '../components/Spinner.jsx';
import { routineCategories } from '../data/routines.js';
import { useData } from '../hooks/useData.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useToast } from '../hooks/useToast.js';
import { getLastUsedForRoutine } from '../utils/stats.js';

const categoryOptions = ['All categories', ...routineCategories];
const SORT_OPTIONS = ['Recently used', 'Alphabetical', 'Duration'];
const DEFAULT_FILTERS = {
  q: '',
  category: 'All categories',
  sort: 'Recently used',
  filter: 'all',
};

function Routines() {
  const {
    routines,
    exercises,
    history,
    favoriteRoutineIds,
    loading,
    error,
    reload,
    toggleFavorite,
    removeRoutine,
  } = useData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  useDocumentTitle('My routines');

  // Filters live in the URL, so the view survives a refresh and can be bookmarked.
  // Missing or invalid values fall back to the defaults.
  const urlSearch = searchParams.get('q') || '';
  const rawCategory = searchParams.get('category');
  const category = categoryOptions.includes(rawCategory)
    ? rawCategory
    : DEFAULT_FILTERS.category;
  const rawSort = searchParams.get('sort');
  const sort = SORT_OPTIONS.includes(rawSort) ? rawSort : DEFAULT_FILTERS.sort;
  const rawFilter = searchParams.get('filter');
  const filterMode = ['all', 'favorites'].includes(rawFilter)
    ? rawFilter
    : DEFAULT_FILTERS.filter;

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
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, search, urlSearch, searchParams, setSearchParams]);

  // The last-used date per routine is computed once per history change, not once per render.
  const lastUsedByRoutine = useMemo(() => {
    const lookup = {};
    routines.forEach((routine) => {
      lookup[routine.id] = getLastUsedForRoutine(routine.id, history);
    });
    return lookup;
  }, [routines, history]);

  // Filtering is memoized so toggling a modal or favorite does not refilter the whole list.
  const filteredRoutines = useMemo(() => {
    const searchText = urlSearch.trim().toLowerCase();

    return routines.filter((routine) => {
      const matchesSearch =
        searchText === '' ||
        `${routine.name} ${routine.description} ${routine.category}`
          .toLowerCase()
          .includes(searchText);
      const matchesCategory =
        category === 'All categories' || routine.category === category;
      const matchesFavorite =
        filterMode === 'all' || favoriteRoutineIds.includes(routine.id);

      return matchesSearch && matchesCategory && matchesFavorite;
    });
  }, [routines, urlSearch, category, filterMode, favoriteRoutineIds]);

  // Sorting only re-runs when the filtered list, sort option, or last-used dates change.
  const sortedRoutines = useMemo(() => {
    const nextRoutines = [...filteredRoutines];

    if (sort === 'Recently used') {
      nextRoutines.sort((a, b) => {
        const lastUsedA = lastUsedByRoutine[a.id] || '';
        const lastUsedB = lastUsedByRoutine[b.id] || '';
        return lastUsedB.localeCompare(lastUsedA) || a.name.localeCompare(b.name);
      });
    }
    if (sort === 'Alphabetical') {
      nextRoutines.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === 'Duration') {
      nextRoutines.sort((a, b) => a.duration - b.duration || a.name.localeCompare(b.name));
    }

    return nextRoutines;
  }, [filteredRoutines, sort, lastUsedByRoutine]);

  const resetFilters = useCallback(() => {
    setSearch('');
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  // Stable callbacks keep memoized RoutineCard items from re-rendering.
  const handleToggleFavorite = useCallback(
    (routineId) => {
      const routine = routines.find((item) => item.id === routineId);
      const wasFavorite = favoriteRoutineIds.includes(routineId);
      toggleFavorite(routineId);
      showToast(
        wasFavorite
          ? `${routine?.name || 'Routine'} was removed from favorites.`
          : `${routine?.name || 'Routine'} was added to favorites.`,
        'success'
      );
    },
    [routines, favoriteRoutineIds, toggleFavorite, showToast]
  );

  const closeDeleteModal = useCallback(() => {
    if (!isDeleting) {
      setDeleteTarget(null);
    }
  }, [isDeleting]);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);
    try {
      await removeRoutine(deleteTarget.id);
      showToast(`“${deleteTarget.name}” was deleted.`, 'success');
      setDeleteTarget(null);
    } catch {
      // DataContext already restored the routine and showed an error toast.
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, removeRoutine, showToast]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <PageHeader
        eyebrow="A home for your favorite movements"
        title="Your routines. Your rhythm."
        description="Keep what feels good close by. A familiar routine is a lovely place to begin."
      >
        <Button to="/routines/new">+ Create a routine</Button>
      </PageHeader>

      {loading ? (
        <div role="status" aria-busy="true" className="mt-8">
          <span className="sr-only">Loading your routines…</span>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-80 w-full" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <InputField
                id="routine-search"
                label="Search your routines"
                hideLabel
                type="search"
                placeholder="Search your routines"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full"
              />

              <div className="flex flex-col gap-3 sm:flex-row">
                <SelectField
                  id="routine-category"
                  label="Filter by category"
                  hideLabel
                  value={category}
                  onChange={(event) => updateParams({ category: event.target.value })}
                  options={categoryOptions}
                  className="min-w-40"
                />
                <SelectField
                  id="routine-sort"
                  label="Sort routines"
                  hideLabel
                  value={sort}
                  onChange={(event) => updateParams({ sort: event.target.value })}
                  options={SORT_OPTIONS}
                  className="min-w-40"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                aria-pressed={filterMode === 'all'}
                onClick={() => updateParams({ filter: 'all' })}
                className={[
                  'min-h-11 rounded-full px-4 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                  filterMode === 'all'
                    ? 'bg-blush font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush'
                    : 'bg-white text-stone-600 hover:bg-soft-gray dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700',
                ].join(' ')}
              >
                All routines · {routines.length}
              </button>
              <button
                type="button"
                aria-pressed={filterMode === 'favorites'}
                onClick={() => updateParams({ filter: 'favorites' })}
                className={[
                  'min-h-11 rounded-full px-4 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                  filterMode === 'favorites'
                    ? 'bg-blush font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush'
                    : 'bg-white text-stone-600 hover:bg-soft-gray dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700',
                ].join(' ')}
              >
                Favorites · {favoriteRoutineIds.length}
              </button>
            </div>
          </div>

          <p aria-live="polite" className="mt-6 text-xs app-muted">
            Showing {sortedRoutines.length} of {routines.length} routines
          </p>

          {sortedRoutines.length > 0 ? (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sortedRoutines.map((routine) => (
                <RoutineCard
                  key={routine.id}
                  routine={routine}
                  exercises={exercises}
                  lastUsed={lastUsedByRoutine[routine.id] || null}
                  isFavorite={favoriteRoutineIds.includes(routine.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          ) : (
            <div className="mt-4">
              {routines.length === 0 ? (
                <EmptyState
                  icon="♡"
                  title="No routines yet"
                  message="Create your first routine, add a few exercises, and make it your own."
                  action={<Button to="/routines/new">+ Create a routine</Button>}
                />
              ) : (
                <EmptyState
                  icon="⌕"
                  title="No routines match these filters"
                  message="Try a different search word or clear the filters to see all your routines."
                  action={
                    <Button variant="secondary" onClick={resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              )}
            </div>
          )}

          <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-stone-200/60 bg-blush/60 p-6 dark:border-stone-700 dark:bg-stone-800 sm:flex-row sm:items-center sm:justify-between md:p-8">
            <div>
              <h2 className="font-heading text-lg font-medium app-heading">
                Make something that feels like you.
              </h2>
              <p className="mt-1 text-xs app-muted">
                Choose a few exercises, give your routine a name, and make it your own. Start
                small — you can always add more.
              </p>
            </div>
            <Button to="/routines/new" variant="secondary">
              + Build a new routine
            </Button>
          </div>
        </>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        title={deleteTarget ? `Delete “${deleteTarget.name}”?` : 'Delete routine'}
        footer={
          <>
            <Button variant="secondary" onClick={closeDeleteModal} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? (
                <>
                  <Spinner label="" className="h-4 w-4" />
                  Deleting…
                </>
              ) : (
                'Delete routine'
              )}
            </Button>
          </>
        }
      >
        <p className="text-sm app-muted">
          This routine will be removed from your list. Your workout history will stay as it is.
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

export default Routines;
