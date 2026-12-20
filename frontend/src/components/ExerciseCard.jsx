import { memo } from 'react';
import { Link } from 'react-router-dom';

function ExerciseCard({ exercise, onQuickAdd }) {
  return (
    <article className="app-card flex flex-col overflow-hidden">
      <img
        src={exercise.image}
        alt={`${exercise.name} demonstration`}
        className="h-40 w-full object-cover"
      />
      <div className="flex flex-1 flex-col p-5">
        <p className="flex justify-between gap-3 text-[11px] font-semibold uppercase text-deep-rose dark:text-blush">
          <span>{exercise.muscleGroup}</span>
          <span className="normal-case font-medium text-stone-600 dark:text-stone-300">
            {exercise.difficulty}
          </span>
        </p>
        <h3 className="mt-1 font-heading text-lg font-medium app-heading">{exercise.name}</h3>
        <p className="mt-1 text-xs app-muted">
          {exercise.equipment} · {exercise.sets} × {exercise.reps} {exercise.repUnit} ·{' '}
          {exercise.duration} min
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-stone-200 pt-3 dark:border-stone-700">
          <Link
            to={`/exercises/${exercise.id}`}
            className="inline-flex min-h-11 items-center text-xs font-semibold text-deep-rose hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush"
          >
            View exercise →
          </Link>
          {onQuickAdd && (
            <button
              type="button"
              onClick={() => onQuickAdd(exercise)}
              aria-label={`Add ${exercise.name} to a routine`}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-deep-rose hover:bg-blush/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-blush dark:hover:bg-stone-700"
            >
              +
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(ExerciseCard);
