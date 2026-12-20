function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-2xl bg-stone-200 motion-reduce:animate-none dark:bg-stone-700 ${className}`}
    />
  );
}

export default Skeleton;
