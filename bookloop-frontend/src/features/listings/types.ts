export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  description: string;
  coverImageUrl: string;
  images: string[];
}

export interface Owner {
  _id: string;
  name: string;
  avatarUrl: string;
  location?: { city: string; state: string };
}

export type ListingType = 'sell' | 'exchange';
export type Condition = 'new' | 'like-new' | 'good' | 'fair' | 'poor';

export interface Listing {
  _id: string;
  book: Book;
  owner: Owner;
  type: ListingType | 'rent';
  condition: Condition;
  price?: number;
  rentalPrice?: { perDay?: number; perWeek?: number };
  exchangePreference?: string;
  location: { city: string; state: string };
  status: 'active' | 'reserved' | 'completed' | 'removed';
  viewCount: number;
  createdAt: string;
}

export interface ListingsResponse {
  listings: Listing[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface CreateListingPayload {
  book: Omit<Book, '_id'>;
  listing: {
    type: ListingType;
    condition: Condition;
    price?: number;
    exchangePreference?: string;
    location: { city: string; state: string };
  };
}
