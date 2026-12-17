function StatCard({ label, value, hint, icon }) {
  return (
    <div className="app-card flex flex-col justify-between gap-3 p-5">
      <div className="flex items-center justify-between gap-3 text-xs app-muted">
        <span>{label}</span>
        {icon && (
          <span aria-hidden="true" className="text-deep-rose dark:text-blush">
            {icon}
          </span>
        )}
      </div>
      <div>
        <p className="font-heading text-3xl font-medium app-heading">{value}</p>
        {hint && <p className="mt-1 text-[11px] app-muted">{hint}</p>}
      </div>
    </div>
  );
}

export default StatCard;
