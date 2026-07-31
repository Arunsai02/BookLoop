const SkeletonCard = () => (
  <div className="card overflow-hidden animate-pulse">
    <div className="aspect-[3/4] bg-gray-200 dark:bg-neutral-800 rounded-t-card" />
    <div className="p-3 space-y-2">
      <div className="h-4 bg-gray-200 dark:bg-neutral-800 rounded w-3/4" />
      <div className="h-3 bg-gray-200 dark:bg-neutral-800 rounded w-1/2" />
      <div className="h-4 bg-gray-200 dark:bg-neutral-800 rounded w-1/3 mt-2" />
    </div>
  </div>
);

export default SkeletonCard;
