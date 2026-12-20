import Spinner from './Spinner.jsx';

function PageLoader() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 py-16"
    >
      <Spinner label="Loading page, please wait…" className="h-8 w-8 text-deep-rose dark:text-blush" />
      <p aria-hidden="true" className="text-sm app-muted">
        Loading…
      </p>
    </div>
  );
}

export default PageLoader;
