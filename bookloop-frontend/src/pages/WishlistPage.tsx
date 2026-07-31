import { Heart } from 'lucide-react';
import { useWishlist } from '../features/wishlist/hooks/useWishlist';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import EmptyState from '../components/common/EmptyState';
import DashboardLayout from '../components/layout/DashboardLayout';

const WishlistPage = () => {
  const { data: wishlist, isLoading, wishlistedIds } = useWishlist();

  return (
    <DashboardLayout title="My Wishlist">
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : !wishlist || wishlist.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Books you save will show up here so you can find them again later."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
          {wishlist.map((entry) => (
            <BookCard
              key={entry._id}
              listing={entry.listing}
              isWishlisted={wishlistedIds.has(entry.listing._id)}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default WishlistPage;
