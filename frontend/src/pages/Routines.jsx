import { useState } from 'react';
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
import { useToast } from '../hooks/useToast.js';
import { getLastUsedForRoutine } from '../utils/stats.js';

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
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort] = useState('Recently used');
  const [filterMode, setFilterMode] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const searchText = search.trim().toLowerCase();

  const filteredRoutines = routines.filter((routine) => {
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

  const sortedRoutines = [...filteredRoutines];
  if (sort === 'Recently used') {
    sortedRoutines.sort((a, b) => {
      const lastUsedA = getLastUsedForRoutine(a.id, history) || '';
      const lastUsedB = getLastUsedForRoutine(b.id, history) || '';
      return lastUsedB.localeCompare(lastUsedA) || a.name.localeCompare(b.name);
    });
  }
  if (sort === 'Alphabetical') {
    sortedRoutines.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === 'Duration') {
    sortedRoutines.sort((a, b) => a.duration - b.duration || a.name.localeCompare(b.name));
  }

  function resetFilters() {
    setSearch('');
    setCategory('All categories');
    setSort('Recently used');
    setFilterMode('all');
  }

  function handleToggleFavorite(routineId) {
    const routine = routines.find((item) => item.id === routineId);
    const wasFavorite = favoriteRoutineIds.includes(routineId);
    toggleFavorite(routineId);
    showToast(
      wasFavorite
        ? `${routine?.name || 'Routine'} was removed from favorites.`
        : `${routine?.name || 'Routine'} was added to favorites.`,
      'success'
    );
  }

  function closeDeleteModal() {
    if (!isDeleting) {
      setDeleteTarget(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setIsDeleting(true);
    try {
      await removeRoutine(deleteTarget.id);
      showToast(`“${deleteTarget.name}” was deleted.`, 'success');
      setDeleteTarget(null);
    } catch (deleteError) {
      showToast(
        deleteError.message || 'Could not delete the routine. Please try again.',
        'error'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const categoryOptions = ['All categories', ...routineCategories];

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
                  onChange={(event) => setCategory(event.target.value)}
                  options={categoryOptions}
                  className="min-w-40"
                />
                <SelectField
                  id="routine-sort"
                  label="Sort routines"
                  hideLabel
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  options={['Recently used', 'Alphabetical', 'Duration']}
                  className="min-w-40"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                aria-pressed={filterMode === 'all'}
                onClick={() => setFilterMode('all')}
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
                onClick={() => setFilterMode('favorites')}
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
                  lastUsed={getLastUsedForRoutine(routine.id, history)}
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
