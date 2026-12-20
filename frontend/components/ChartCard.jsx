function ChartCard({ title, subtitle, badge, children, footer, className = '' }) {
  return (
    <section className={`app-panel p-6 ${className}`.trim()}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-medium app-heading">{title}</h2>
          {subtitle && <p className="mt-1 text-xs app-muted">{subtitle}</p>}
        </div>
        {badge && (
          <span className="rounded-full border border-stone-200 bg-cream px-3 py-1 text-[11px] app-muted dark:border-stone-600 dark:bg-stone-900">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-4">{children}</div>
      {footer && <div className="mt-4 border-t border-stone-100 pt-3 dark:border-stone-700">{footer}</div>}
    </section>
  );
}

export default ChartCard;
