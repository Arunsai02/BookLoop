import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { SearchX } from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useListings } from '../features/listings/hooks/useListings';
import { useSearchFilters } from '../features/search/hooks/useSearchFilters';
import { savedSearchesApi } from '../features/saved-searches/services/savedSearches.api';
import { SavedSearchCriteria } from '../features/saved-searches/types';
import FilterSidebar from '../features/search/components/FilterSidebar';
import SortDropdown from '../features/search/components/SortDropdown';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import EmptyState from '../components/common/EmptyState';
import Navbar from '../components/layout/Navbar';

const SearchResultsPage = () => {
  const { filters, clearFilters, updateFilter } = useSearchFilters();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data, isLoading, isFetching, isError, refetch } = useListings(filters);
  const criteria: SavedSearchCriteria = {
    search: filters.search || '',
    genre: filters.genre || '',
    type: filters.type === 'sell' || filters.type === 'exchange'
      ? filters.type
      : undefined,
    condition: filters.condition === 'new' || filters.condition === 'like-new' ||
      filters.condition === 'good' || filters.condition === 'fair' || filters.condition === 'poor'
      ? filters.condition
      : undefined,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    city: filters.city || '',
  };
  const hasSearchCriteria = Object.entries(criteria).some(([key, value]) =>
    key === 'minPrice' || key === 'maxPrice' ? value !== undefined : Boolean(value)
  );
  const saveSearch = useMutation({
    mutationFn: () => {
      const name = filters.search || filters.genre || filters.city ||
        (filters.type === 'sell' ? 'Books to buy' : filters.type === 'exchange' ? 'Books to exchange' : 'Filtered books');
      return savedSearchesApi.create({ name, criteria });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-searches'] });
      toast.success('Search saved. We’ll notify you when a match is listed.');
    },
    onError: (error: unknown) => {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || 'Could not save this search. Please try again.');
    },
  });

  const listings = data?.listings ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;
  const page = pagination?.page ?? filters.page;
  const activeFilters = [
    filters.search ? `Search: ${filters.search}` : null,
    filters.genre ? `Genre: ${filters.genre}` : null,
    filters.type ? `Type: ${filters.type === 'sell' ? 'Buy' : 'Exchange'}` : null,
    filters.condition ? `Condition: ${filters.condition}` : null,
    filters.minPrice !== undefined ? `Min: ₹${filters.minPrice}` : null,
    filters.maxPrice !== undefined ? `Max: ₹${filters.maxPrice}` : null,
    filters.city ? `City: ${filters.city}` : null,
  ].filter((filter): filter is string => Boolean(filter));

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <div className="hidden lg:block">
          <FilterSidebar />
        </div>

        <main id="main-content" tabIndex={-1} aria-busy={isFetching} className="flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200" aria-live="polite">
                {isLoading
                  ? 'Searching books...'
                  : `${total} ${total === 1 ? 'book' : 'books'} found`}
              </p>
              {activeFilters.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeFilters.map((filter) => (
                    <span
                      key={filter}
                      className="rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary"
                    >
                      {filter}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              {user && hasSearchCriteria && (
                <button
                  type="button"
                  onClick={() => saveSearch.mutate()}
                  disabled={saveSearch.isPending}
                  className="text-sm font-medium text-primary hover:underline disabled:opacity-60"
                >
                  {saveSearch.isPending ? 'Saving…' : 'Save search'}
                </button>
              )}
              {!user && hasSearchCriteria && (
                <Link to="/login" className="text-sm font-medium text-primary hover:underline">
                  Log in to save
                </Link>
              )}
              <SortDropdown />
            </div>
          </div>

          {isError && !data ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30">
              <h2 className="font-semibold text-red-800 dark:text-red-200">Couldn’t load books</h2>
              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                Check your connection and try again.
              </p>
              <button type="button" onClick={() => void refetch()} className="btn-primary mt-4">
                Retry
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No books found"
              description="Try removing a filter, correcting the spelling, or exploring a popular category."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {activeFilters.length > 0 && (
                    <button onClick={clearFilters} className="btn-primary text-sm">
                      Clear search
                    </button>
                  )}
                  <Link to="/search?genre=fiction" className="btn-primary text-sm">
                    Browse fiction
                  </Link>
                </div>
              }
            />
          ) : (
            <>
              {isError && (
                <div role="alert" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                  Couldn’t load the requested page. Showing the previous results.
                  <button type="button" onClick={() => void refetch()} className="ml-2 font-semibold underline">
                    Retry
                  </button>
                </div>
              )}
              {isFetching && (
                <p role="status" className="mb-3 text-sm text-gray-500">Updating results…</p>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {listings.map((listing) => (
                  <BookCard key={listing._id} listing={listing} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <nav aria-label="Search result pages" className="mt-8 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => updateFilter('page', String(Math.max(1, page - 1)))}
                    disabled={page <= 1 || isFetching}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700"
                  >
                    Previous
                  </button>
                  <span aria-live="polite" className="text-sm text-gray-600 dark:text-gray-300">
                    Page {page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateFilter('page', String(Math.min(pagination.totalPages, page + 1)))}
                    disabled={page >= pagination.totalPages || isFetching}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default SearchResultsPage;
