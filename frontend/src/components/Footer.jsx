import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="mt-12 bg-stone-800 text-stone-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between md:px-8">
        <p>Her Motion © 2026</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            to="/dashboard"
            className="min-h-6 rounded-sm hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blush"
          >
            Dashboard
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/exercises"
            className="min-h-6 rounded-sm hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blush"
          >
            Exercises
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/routines"
            className="min-h-6 rounded-sm hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blush"
          >
            Routines
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/settings"
            className="min-h-6 rounded-sm hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blush"
          >
            Settings
          </Link>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
