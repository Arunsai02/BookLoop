import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import { listingsApi } from '../features/listings/services/listings.api';
import { useDeleteListing } from '../features/listings/hooks/useDeleteListing';
import { useAuth } from '../features/auth/hooks/useAuth';
import DashboardLayout from '../components/layout/DashboardLayout';
import EmptyState from '../components/common/EmptyState';
import { resolveMediaUrl } from '../lib/media';

const MyListingsPage = () => {
  const { user } = useAuth();
  const { data: listings, isLoading } = useQuery({
    queryKey: ['my-listings'],
    queryFn: () => listingsApi.getByUser(user!.id),
    enabled: !!user,
  });
  const { mutate: deleteListing } = useDeleteListing();

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Remove "${title}" from your listings?`)) {
      deleteListing(id);
    }
  };

  return (
    <DashboardLayout
      title="My Listings"
      headerAction={
        <Link to="/listings/new" className="btn-primary flex items-center gap-1.5 text-sm">
          <Plus className="h-4 w-4" /> New Listing
        </Link>
      }
    >
      {isLoading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : !listings || listings.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No listings yet"
          description="Create your first listing to start finding readers for your books."
          action={
            <Link to="/listings/new" className="btn-primary text-sm">
              Create a Listing
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {listings.map((listing) => (
            <div key={listing._id} className="card flex items-center gap-3 p-3">
              <img
                src={resolveMediaUrl(listing.book.coverImageUrl) || '/placeholder-book.png'}
                alt={listing.book.title}
                className="w-12 h-16 object-cover rounded flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{listing.book.title}</p>
                <p className="text-xs text-gray-500">
                  {listing.type} · {listing.condition} ·{' '}
                  <span
                    className={
                      listing.status === 'active' ? 'text-accent' : 'text-gray-400'
                    }
                  >
                    {listing.status}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Link
                  to={`/listings/${listing._id}/edit`}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg"
                  aria-label="Edit listing"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => handleDelete(listing._id, listing.book.title)}
                  className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg"
                  aria-label="Delete listing"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyListingsPage;
