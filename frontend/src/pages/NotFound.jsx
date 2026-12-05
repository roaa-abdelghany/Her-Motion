import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
        404
      </p>
      <h1 className="mt-3 font-heading text-3xl font-medium app-heading md:text-4xl">
        This page took a rest day.
      </h1>
      <p className="mt-3 text-sm app-muted">
        The page you asked for does not exist. Let&apos;s get you back to a familiar place.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-deep-rose px-5 py-3 text-xs font-semibold text-white hover:bg-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2"
        >
          Go home
        </Link>
        <Link
          to="/exercises"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-3 text-xs font-semibold text-stone-800 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
        >
          Browse exercises
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
