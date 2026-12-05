function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="min-h-11 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
      >
        Previous
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-label={`Page ${page}`}
          aria-current={currentPage === page ? 'page' : undefined}
          className={[
            'min-h-11 min-w-11 rounded-lg px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
            currentPage === page
              ? 'bg-blush font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush'
              : 'border border-stone-200 bg-white text-stone-700 hover:bg-soft-gray dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700',
          ].join(' ')}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="min-h-11 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
      >
        Next
      </button>
    </nav>
  );
}

export default Pagination;
