import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Heart, MapPin, MessageCircle } from 'lucide-react';
import { listingsApi } from '../features/listings/services/listings.api';
import { useWishlist } from '../features/wishlist/hooks/useWishlist';
import { useToggleWishlist } from '../features/wishlist/hooks/useToggleWishlist';
import { useAuth } from '../features/auth/hooks/useAuth';
import { chatApi } from '../features/chat/services/chat.api';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';

const BookDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlistedIds } = useWishlist();

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id!),
    enabled: !!id,
  });

  const { data: related } = useQuery({
    queryKey: ['listing-related', id],
    queryFn: () => listingsApi.getRelated(id!),
    enabled: !!id,
  });

  const { toggle, isPending } = useToggleWishlist(id!, wishlistedIds.has(id!));

  const handleMessageOwner = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!listing) return;
    const conversation = await chatApi.startConversation(listing.owner._id, listing._id);
    navigate(`/messages/${conversation._id}`);
  };

  if (isLoading || !listing) {
    return (
      <div className="min-h-screen bg-secondary dark:bg-surface-dark">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="aspect-[3/4] rounded-card overflow-hidden bg-gray-100 dark:bg-neutral-800">
            <img
              src={listing.book.coverImageUrl || '/placeholder-book.png'}
              alt={listing.book.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h1 className="text-2xl font-serif font-bold">{listing.book.title}</h1>
            <p className="text-gray-500 mb-3">by {listing.book.author}</p>
            <p className="text-sm text-gray-400 mb-4">
              {listing.condition} condition · {listing.book.genre}
            </p>

            <p className="text-2xl font-semibold text-primary mb-4">
              {listing.type === 'sell' && listing.price ? `₹${listing.price}` : ''}
              {listing.type === 'exchange' ? 'Available for exchange' : ''}
            </p>

            <div className="flex gap-3 mb-6">
              <button
                onClick={toggle}
                disabled={isPending}
                className="flex items-center gap-2 border border-gray-300 dark:border-neutral-700 rounded-lg px-4 py-2 text-sm hover:border-primary"
              >
                <Heart
                  className={`h-4 w-4 ${
                    wishlistedIds.has(id!) ? 'fill-red-500 text-red-500' : ''
                  }`}
                />
                Wishlist
              </button>
              {listing.owner._id !== user?.id && (
                <button
                  onClick={handleMessageOwner}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message Owner
                </button>
              )}
            </div>

            <div className="card p-4 flex items-center gap-3">
              <img
                src={listing.owner.avatarUrl || '/placeholder-avatar.png'}
                alt={listing.owner.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-medium">{listing.owner.name}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {listing.location.city}
                </p>
              </div>
            </div>
          </div>
        </div>

        {listing.book.description && (
          <div className="mb-10">
            <h2 className="font-semibold mb-2">Description</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">{listing.book.description}</p>
          </div>
        )}

        {related && related.length > 0 && (
          <div>
            <h2 className="font-semibold mb-4">Related Books</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {related.map((r) => (
                <BookCard key={r._id} listing={r} />
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default BookDetailsPage;
