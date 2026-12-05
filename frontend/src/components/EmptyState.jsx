function EmptyState({ icon = '♡', title, message, action }) {
  return (
    <div className="app-card px-6 py-10 text-center">
      <p aria-hidden="true" className="text-2xl text-deep-rose dark:text-blush">
        {icon}
      </p>
      <h2 className="mt-3 font-heading text-lg font-medium app-heading">{title}</h2>
      {message && <p className="mx-auto mt-2 max-w-md text-sm app-muted">{message}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export default EmptyState;
