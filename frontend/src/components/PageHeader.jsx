function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose dark:text-blush">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-heading text-3xl font-medium app-heading md:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm app-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

export default PageHeader;
