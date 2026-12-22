import { useQuery } from '@tanstack/react-query';
import { BookOpen, Heart, MessageCircle } from 'lucide-react';
import api from '../lib/axios';
import { useAuth } from '../features/auth/hooks/useAuth';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import { listingsApi } from '../features/listings/services/listings.api';
import { resolveMediaUrl } from '../lib/media';

interface DashboardStats {
  activeListings: number;
  wishlistCount: number;
}

const useDashboardStats = () =>
  useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const { data } = await api.get<{ data: { stats: DashboardStats } }>('/users/dashboard/stats');
      return data.data.stats;
    },
  });

const DashboardPage = () => {
  const { user } = useAuth();
  const { data: stats, isLoading } = useDashboardStats();

  const { data: recentListings } = useQuery({
    queryKey: ['my-listings-recent'],
    queryFn: () => listingsApi.getByUser(user!.id),
    enabled: !!user,
    select: (listings) => listings.slice(0, 3),
  });

  return (
    <DashboardLayout title={`Welcome back, ${user?.name.split(' ')[0]} 👋`}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={BookOpen} label="Active Listings" value={stats?.activeListings ?? 0} isLoading={isLoading} />
        <StatCard icon={Heart} label="Wishlist Items" value={stats?.wishlistCount ?? 0} isLoading={isLoading} />
        <StatCard icon={MessageCircle} label="Unread Messages" value="—" isLoading={isLoading} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-medium">My Recent Listings</h2>
          <a href="/my-listings" className="text-sm text-primary hover:underline">
            View all
          </a>
        </div>

        {recentListings && recentListings.length > 0 ? (
          <div className="space-y-2">
            {recentListings.map((listing) => (
              <div key={listing._id} className="card flex items-center gap-3 p-3">
                <img
                  src={resolveMediaUrl(listing.book.coverImageUrl) || '/placeholder-book.png'}
                  alt={listing.book.title}
                  className="w-10 h-14 object-cover rounded"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{listing.book.title}</p>
                  <p className="text-xs text-gray-500">{listing.status}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">You haven't listed any books yet.</p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
