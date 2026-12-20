import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import InputField from './InputField.jsx';

// One exercise row in the routine builder. The drag handle works with a mouse
// and with the keyboard (Space to pick up, arrow keys to move, Space to drop).
function SortableRoutineExercise({
  item,
  index,
  total,
  exercise,
  rowErrors,
  onMove,
  onRemove,
  onChange,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.exerciseId,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const name = exercise?.name || item.exerciseId;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="rounded-xl border border-stone-200 bg-cream p-4 dark:border-stone-700 dark:bg-stone-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag ${name} to reorder`}
            className="flex h-11 w-11 shrink-0 touch-none items-center justify-center rounded-lg border border-stone-200 bg-white text-lg text-stone-600 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
          >
            <span aria-hidden="true">⠿</span>
          </button>

          <div>
            <p className="text-sm font-semibold app-heading">
              {index + 1}. {name}
            </p>
            <p className="text-[11px] app-muted">
              {exercise?.muscleGroup} · {exercise?.difficulty}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            aria-label={`Move ${name} up`}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            aria-label={`Move ${name} down`}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => onRemove(item.exerciseId)}
            aria-label={`Remove ${name} from routine`}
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
          onChange={(event) => onChange(item.exerciseId, 'sets', event.target.value)}
          error={rowErrors?.sets}
        />
        <InputField
          id={`reps-${item.exerciseId}`}
          label="Reps"
          type="number"
          min="1"
          max="99"
          value={item.reps}
          onChange={(event) => onChange(item.exerciseId, 'reps', event.target.value)}
          error={rowErrors?.reps}
        />
      </div>
    </li>
  );
}

export default SortableRoutineExercise;
