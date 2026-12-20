import { useId, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../hooks/useData.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';

function QuickSearch({ open, onClose }) {
  const { exercises, routines } = useData();
  const navigate = useNavigate();
  const titleId = useId();
  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  // Focus stays inside the dialog, Esc closes it, and focus returns to the opener.
  useFocusTrap({
    active: open,
    containerRef: dialogRef,
    initialFocusRef: inputRef,
    onEscape: handleClose,
  });

  // Search exercises and routines at the same time, up to 5 of each.
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();

    const exerciseResults = exercises
      .filter(
        (exercise) =>
          term === '' ||
          `${exercise.name} ${exercise.muscleGroup} ${exercise.equipment}`
            .toLowerCase()
            .includes(term)
      )
      .slice(0, 5)
      .map((exercise) => ({
        key: `exercise-${exercise.id}`,
        type: 'Exercise',
        title: exercise.name,
        meta: `${exercise.muscleGroup} · ${exercise.difficulty}`,
        to: `/exercises/${exercise.id}`,
      }));

    const routineResults = routines
      .filter(
        (routine) =>
          term === '' ||
          `${routine.name} ${routine.category} ${routine.description}`
            .toLowerCase()
            .includes(term)
      )
      .slice(0, 5)
      .map((routine) => ({
        key: `routine-${routine.id}`,
        type: 'Routine',
        title: routine.name,
        meta: `${routine.category} · ${routine.duration} min`,
        to: `/routines/${routine.id}/workout`,
      }));

    return [...exerciseResults, ...routineResults];
  }, [query, exercises, routines]);

  function handleClose() {
    setQuery('');
    setActiveIndex(0);
    onClose();
  }

  function goTo(path) {
    handleClose();
    navigate(path);
  }

  function handleInputChange(event) {
    setQuery(event.target.value);
    setActiveIndex(0);
  }

  // Arrow keys move through the results and Enter opens the highlighted one.
  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) =>
        results.length === 0 ? 0 : (current + 1) % results.length
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) =>
        results.length === 0 ? 0 : (current - 1 + results.length) % results.length
      );
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      goTo(results[activeIndex].to);
    }
  }

  if (!open) {
    return null;
  }

  const activeResult = results[activeIndex];

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
      <button
        type="button"
        aria-label="Close quick search"
        onClick={handleClose}
        className="absolute inset-0 h-full w-full bg-stone-900/50 motion-safe:animate-fade-in"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl motion-safe:animate-modal-in dark:bg-stone-800"
      >
        <h2 id={titleId} className="sr-only">
          Quick search
        </h2>

        <div className="flex items-center gap-3">
          <label htmlFor="quick-search-input" className="sr-only">
            Search exercises and routines
          </label>
          <input
            ref={inputRef}
            id="quick-search-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="quick-search-results"
            aria-activedescendant={activeResult ? `quick-result-${activeResult.key}` : undefined}
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Search exercises and routines…"
            autoComplete="off"
            className="app-input"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close quick search"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-stone-200 dark:hover:bg-stone-700"
          >
            ✕
          </button>
        </div>

        <p className="mt-2 text-[11px] app-muted">
          Press Ctrl/Cmd + K on any page. Use ↑ and ↓ to move, Enter to open, Esc to close.
        </p>

        {results.length > 0 ? (
          <ul
            id="quick-search-results"
            role="listbox"
            aria-label="Search results"
            className="mt-3 max-h-80 space-y-1 overflow-y-auto"
          >
            {results.map((result, index) => (
              <li
                key={result.key}
                id={`quick-result-${result.key}`}
                role="option"
                aria-selected={index === activeIndex}
              >
                <Link
                  to={result.to}
                  onClick={handleClose}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={[
                    'flex min-h-11 flex-col justify-center rounded-xl px-3 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
                    index === activeIndex
                      ? 'bg-blush/70 text-deep-rose dark:bg-stone-700 dark:text-blush'
                      : 'text-stone-800 hover:bg-soft-gray dark:text-stone-100 dark:hover:bg-stone-700',
                  ].join(' ')}
                >
                  <span className="font-semibold">{result.title}</span>
                  <span className="text-[11px] app-muted">
                    {result.type} · {result.meta}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-cream px-4 py-6 text-center text-sm app-muted dark:bg-stone-900">
            No exercises or routines match “{query}”.
          </p>
        )}
      </div>
    </div>
  );
}

export default QuickSearch;
