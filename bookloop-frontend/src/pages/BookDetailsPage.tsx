import { useParams, Link } from 'react-router-dom';
import { FormEvent, useState } from 'react';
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
import { useTransactionActions } from '../features/transactions/hooks/useTransactions';
import { FulfillmentMethod } from '../features/transactions/types';
import { resolveMediaUrl } from '../lib/media';

const fulfillmentOptions: { value: FulfillmentMethod; label: string }[] = [
  { value: 'pickup', label: 'Public pickup' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'book_exchange', label: 'Book exchange' },
];

const BookDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { wishlistedIds } = useWishlist();
  const transactionActions = useTransactionActions();
  const [requestOpen, setRequestOpen] = useState(false);
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>('pickup');
  const [locationDetails, setLocationDetails] = useState('');

  const { data: listing, isLoading, isError, refetch } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id!),
    enabled: !!id,
    meta: { errorHandled: true },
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

  const handleRequest = (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    transactionActions.request.mutate(
      { listingId: listing!._id, method: fulfillmentMethod, locationDetails },
      { onSuccess: () => navigate('/transactions') }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-secondary dark:bg-surface-dark">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-4 py-8">
          <SkeletonCard />
        </main>
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="min-h-screen bg-secondary dark:bg-surface-dark">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-12 text-center">
          <div role="alert">
            <h1 className="text-xl font-semibold">Couldn’t load this listing</h1>
            <p className="mt-2 text-sm text-gray-500">Check your connection and try again.</p>
            <button type="button" onClick={() => void refetch()} className="btn-primary mt-4">
              Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="aspect-[3/4] rounded-card overflow-hidden bg-gray-100 dark:bg-neutral-800">
            <img
              src={resolveMediaUrl(listing.book.coverImageUrl) || '/placeholder-book.png'}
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
              {listing.type === 'sell' && listing.price !== undefined ? `₹${listing.price}` : ''}
              {listing.type === 'exchange' ? 'Available for exchange' : ''}
              {listing.type === 'rent' &&
                ([
                  listing.rentalPrice?.perDay !== undefined && `₹${listing.rentalPrice.perDay}/day`,
                  listing.rentalPrice?.perWeek !== undefined && `₹${listing.rentalPrice.perWeek}/week`,
                ]
                  .filter((term): term is string => term !== false)
                  .join(' · ') || 'Rental terms available from the owner')}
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

            {listing.status === 'active' && listing.owner._id !== user?.id && (
              <div className="mb-6">
                {!requestOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        navigate('/login');
                        return;
                      }
                      setRequestOpen(true);
                    }}
                    className="btn-primary"
                  >
                    Request this book
                  </button>
                ) : (
                  <form onSubmit={handleRequest} className="card space-y-3 p-4">
                    <h2 className="font-medium">Arrange a safe exchange</h2>
                    <label className="block text-sm">
                      <span className="mb-1 block">Fulfillment method</span>
                      <select
                        value={fulfillmentMethod}
                        onChange={(event) => {
                          const value = event.target.value;
                          if (value === 'pickup' || value === 'delivery' || value === 'book_exchange') {
                            setFulfillmentMethod(value);
                          }
                        }}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-800"
                      >
                        {fulfillmentOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-sm">
                      <span className="mb-1 block">Location or delivery instructions</span>
                      <textarea
                        value={locationDetails}
                        onChange={(event) => setLocationDetails(event.target.value)}
                        maxLength={400}
                        rows={2}
                        placeholder="Suggest a public place or share delivery instructions"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-800"
                      />
                    </label>
                    <p className="text-xs text-gray-500">
                      Only transaction participants can see these details. Don’t share your home address.
                    </p>
                    <div className="flex gap-2">
                      <button type="submit" disabled={transactionActions.request.isPending} className="btn-primary text-sm">
                        {transactionActions.request.isPending ? 'Sending…' : 'Send request'}
                      </button>
                      <button type="button" onClick={() => setRequestOpen(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-neutral-700">
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            <div className="card p-4 flex items-center gap-3">
              <img
                src={listing.owner.avatarUrl || '/placeholder-avatar.png'}
                alt={listing.owner.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <Link to={`/users/${listing.owner._id}`} className="text-sm font-medium hover:text-primary">
                  {listing.owner.name}
                </Link>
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
      </main>
      <Footer />
    </div>
  );
};

export default BookDetailsPage;
