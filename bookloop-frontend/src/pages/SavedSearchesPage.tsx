import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import EmptyState from '../components/common/EmptyState';
import { savedSearchesApi } from '../features/saved-searches/services/savedSearches.api';
import { SavedSearch } from '../features/saved-searches/types';

const searchUrl = (search: SavedSearch) => {
  const params = new URLSearchParams();
  Object.entries(search.criteria).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value));
  });
  return `/search?${params.toString()}`;
};

const SavedSearchesPage = () => {
  const queryClient = useQueryClient();
  const { data: searches, isLoading, isError } = useQuery({
    queryKey: ['saved-searches'],
    queryFn: savedSearchesApi.getAll,
  });

  const removeSearch = useMutation({
    mutationFn: savedSearchesApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-searches'] });
      toast.success('Saved search removed');
    },
    onError: () => toast.error('Could not remove saved search. Please try again.'),
  });

  return (
    <DashboardLayout title="Saved Searches">
      {isLoading ? (
        <p className="text-sm text-gray-500">Loading saved searches...</p>
      ) : isError ? (
        <p role="alert" className="text-sm text-red-500">Saved searches couldn’t be loaded. Please try again.</p>
      ) : !searches?.length ? (
        <EmptyState
          icon={Bookmark}
          title="No saved searches yet"
          description="Save filters from search results and we’ll notify you when a matching book is listed."
          action={<Link to="/search" className="btn-primary text-sm">Browse books</Link>}
        />
      ) : (
        <ul className="space-y-3">
          {searches.map((search) => (
            <li key={search._id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="font-medium">{search.name}</h2>
                <p className="mt-1 break-words text-sm text-gray-500">
                  {Object.entries(search.criteria)
                    .filter(([, value]) => value !== undefined && value !== '')
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(' · ')}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link to={searchUrl(search)} className="btn-primary text-sm">View matches</Link>
                <button
                  type="button"
                  onClick={() => removeSearch.mutate(search._id)}
                  disabled={removeSearch.isPending}
                  aria-label={`Remove ${search.name}`}
                  className="rounded-lg border border-gray-300 p-2 text-gray-500 hover:border-red-400 hover:text-red-500 dark:border-neutral-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
};

export default SavedSearchesPage;
