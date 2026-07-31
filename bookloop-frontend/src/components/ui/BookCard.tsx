import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { Listing } from '../../features/listings/types';
import { useToggleWishlist } from '../../features/wishlist/hooks/useToggleWishlist';

const typeLabel: Record<string, string> = {
  sell: 'Buy',
  exchange: 'Exchange',
};

const typeColor: Record<string, string> = {
  sell: 'bg-primary/10 text-primary',
  exchange: 'bg-blue-100 text-blue-700',
};

interface BookCardProps {
  listing: Listing;
  isWishlisted?: boolean;
}

const BookCard = ({ listing, isWishlisted = false }: BookCardProps) => {
  const { toggle, isPending } = useToggleWishlist(listing._id, isWishlisted);

  return (
    <div className="card group overflow-hidden">
      <Link to={`/books/${listing._id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-card bg-gray-100 dark:bg-neutral-800">
          <img
            src={listing.book.coverImageUrl || '/placeholder-book.png'}
            alt={listing.book.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span
            className={`absolute top-2 left-2 text-xs font-medium px-2 py-1 rounded-full ${typeColor[listing.type]}`}
          >
            {typeLabel[listing.type]}
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              toggle();
            }}
            disabled={isPending}
            aria-label="Toggle wishlist"
            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 dark:bg-black/60 hover:scale-110 transition-transform"
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-500'}`}
            />
          </button>
        </div>

        <div className="p-3 space-y-1">
          <h3 className="font-serif font-semibold text-sm truncate">{listing.book.title}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{listing.book.author}</p>

          <div className="flex items-center justify-between pt-1">
            <span className="font-semibold text-primary">
              {listing.type === 'sell' && listing.price ? `₹${listing.price}` : ''}
              {listing.type === 'exchange' ? 'Swap' : ''}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              {listing.location.city}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default BookCard;
