import { useCallback, useMemo } from 'react';
import { SearchX } from 'lucide-react';
import { useListings } from '../features/listings/hooks/useListings';
import { useSearchFilters } from '../features/search/hooks/useSearchFilters';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import FilterSidebar from '../features/search/components/FilterSidebar';
import SortDropdown from '../features/search/components/SortDropdown';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import EmptyState from '../components/common/EmptyState';
import Navbar from '../components/layout/Navbar';

const SearchResultsPage = () => {
  const { filters } = useSearchFilters();
  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useListings(filters);

  const handleIntersect = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const sentinelRef = useInfiniteScroll({ onIntersect: handleIntersect, enabled: !!hasNextPage });

  const listings = useMemo(() => data?.pages.flatMap((p) => p.listings) ?? [], [data]);
  const total = data?.pages[0]?.pagination.total ?? 0;

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <div className="hidden lg:block">
          <FilterSidebar />
        </div>

        <main className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {isLoading ? 'Searching...' : `${total} result${total !== 1 ? 's' : ''}`}
              {filters.search && (
                <span className="text-gray-700 dark:text-gray-300"> for "{filters.search}"</span>
              )}
            </p>
            <SortDropdown />
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No books found"
              description="Try adjusting your filters or search for something else."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {listings.map((listing) => (
                  <BookCard key={listing._id} listing={listing} />
                ))}
              </div>

              <div ref={sentinelRef} className="h-10" />

              {isFetchingNextPage && (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <SkeletonCard key={`loading-${i}`} />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default SearchResultsPage;
