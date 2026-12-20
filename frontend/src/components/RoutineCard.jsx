import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/stats.js';

function RoutineCard({
  routine,
  exercises,
  lastUsed,
  isFavorite,
  onToggleFavorite,
  onDelete,
}) {
  const firstRoutineExercise = routine.exercises?.[0];
  const firstExercise = exercises.find(
    (exercise) => exercise.id === firstRoutineExercise?.exerciseId
  );
  const image = firstExercise?.image || '/images/home.jpg';

  return (
    <article className="app-card flex flex-col overflow-hidden">
      <div className="relative">
        <img
          src={image}
          alt={`${routine.name} routine`}
          className="h-40 w-full object-cover"
        />
        <button
          type="button"
          onClick={() => onToggleFavorite(routine.id)}
          aria-label={
            isFavorite
              ? `Remove ${routine.name} from favorites`
              : `Add ${routine.name} to favorites`
          }
          aria-pressed={isFavorite}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-base text-deep-rose shadow-sm hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:bg-stone-800/90 dark:text-blush"
        >
          {isFavorite ? '♥' : '♡'}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-blush/60 px-3 py-1 text-[11px] font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush">
            {routine.category}
          </span>
        </div>

        <h3 className="mt-3 font-heading text-lg font-medium app-heading">{routine.name}</h3>
        <p className="mt-1 text-xs app-muted">{routine.description}</p>

        <p className="mt-3 flex flex-wrap gap-4 text-xs app-muted">
          <span>◷ {routine.duration} min</span>
          <span>{routine.exercises.length} exercises</span>
        </p>
        <p className="mt-2 text-[11px] app-muted">
          {lastUsed ? `Last moved · ${formatDate(lastUsed)}` : 'Not started yet'}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3 dark:border-stone-700">
          <Link
            to={`/routines/${routine.id}/workout`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-deep-rose px-3 py-2 text-xs font-semibold text-white hover:bg-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:bg-rose dark:text-stone-950 dark:hover:bg-blush"
          >
            Start workout
          </Link>
          <div className="flex items-center gap-1">
            <Link
              to={`/routines/${routine.id}/edit`}
              aria-label={`Edit ${routine.name}`}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => onDelete(routine)}
              aria-label={`Delete ${routine.name}`}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-semibold text-red-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:text-red-400"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(RoutineCard);
