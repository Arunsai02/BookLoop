import { Link } from 'react-router-dom';
import { CheckCircle2, Heart, MapPin } from 'lucide-react';
import { Listing } from '../../features/listings/types';
import { useToggleWishlist } from '../../features/wishlist/hooks/useToggleWishlist';
import { resolveMediaUrl } from '../../lib/media';

const typeLabel: Record<Listing['type'], string> = {
  sell: 'Buy',
  exchange: 'Exchange',
  rent: 'Rent',
};

const typeColor: Record<Listing['type'], string> = {
  sell: 'bg-primary/10 text-primary',
  exchange: 'bg-blue-100 text-blue-700',
  rent: 'bg-violet-100 text-violet-700',
};

const availabilityLabel: Record<Listing['status'], string> = {
  active: 'Available',
  reserved: 'Reserved',
  completed: 'Completed',
  removed: 'Unavailable',
};

interface BookCardProps {
  listing: Listing;
  isWishlisted?: boolean;
}

const BookCard = ({ listing, isWishlisted = false }: BookCardProps) => {
  const { toggle, isPending } = useToggleWishlist(listing._id, isWishlisted);

  return (
    <div className="card group overflow-hidden">
      <div className="relative aspect-[2/3] overflow-hidden rounded-t-card bg-gray-100 dark:bg-neutral-800">
        <Link to={`/books/${listing._id}`} className="block h-full">
          <img
            src={resolveMediaUrl(listing.book.coverImageUrl) || '/placeholder-book.png'}
            alt={listing.book.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span
            className={`absolute top-2 left-2 text-xs font-medium px-2 py-1 rounded-full ${typeColor[listing.type]}`}
          >
            {typeLabel[listing.type]}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => toggle()}
          disabled={isPending}
          aria-label={`${isWishlisted ? 'Remove' : 'Add'} ${listing.book.title} ${isWishlisted ? 'from' : 'to'} wishlist`}
          aria-pressed={isWishlisted}
          className="absolute top-2 right-2 rounded-full bg-white/90 p-1.5 transition-transform hover:scale-110 dark:bg-black/60"
        >
          <Heart
            aria-hidden="true"
            className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-500'}`}
          />
        </button>
        <span
          className={`absolute bottom-2 left-2 flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
            listing.status === 'active'
              ? 'bg-white/90 text-green-700'
              : 'bg-white/90 text-gray-600'
          }`}
        >
          <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
          {availabilityLabel[listing.status]}
        </span>
      </div>

      <div className="space-y-1.5 p-2.5">
        <Link to={`/books/${listing._id}`} className="block">
          <h3 className="font-serif font-semibold text-sm truncate">{listing.book.title}</h3>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{listing.book.author}</p>
        </Link>

        <div className="flex min-h-8 items-center justify-between gap-2 pt-1">
            {listing.type === 'sell' && listing.price !== undefined ? (
              <span className="font-semibold text-primary">₹{listing.price}</span>
            ) : listing.type === 'rent' ? (
              <span className="text-xs font-semibold text-primary">
                {[
                  listing.rentalPrice?.perDay !== undefined && `₹${listing.rentalPrice.perDay}/day`,
                  listing.rentalPrice?.perWeek !== undefined && `₹${listing.rentalPrice.perWeek}/week`,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Rental terms on details'}
              </span>
            ) : (
              <span className="text-sm font-semibold text-primary">Swap</span>
            )}
            <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-neutral-800 dark:text-gray-300">
              {listing.condition.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')}
            </span>
        </div>

        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <MapPin aria-hidden="true" className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {[listing.location.city, listing.location.state].filter(Boolean).join(', ') || 'Location unavailable'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
