import api from '../../../lib/axios';
import { Listing } from '../../listings/types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface WishlistEntry {
  _id: string;
  listing: Listing;
  createdAt: string;
}

export const wishlistApi = {
  getAll: async () => {
    const { data } = await api.get<ApiEnvelope<{ wishlist: WishlistEntry[] }>>('/wishlist');
    return data.data.wishlist;
  },
  add: async (listingId: string) => {
    await api.post(`/wishlist/${listingId}`);
  },
  remove: async (listingId: string) => {
    await api.delete(`/wishlist/${listingId}`);
  },
};
