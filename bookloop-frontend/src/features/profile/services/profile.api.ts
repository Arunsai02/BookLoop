import api from '../../../lib/axios';

export interface PublicReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { _id: string; name: string; avatarUrl: string };
}

export interface PublicProfile {
  user: {
    _id: string;
    name: string;
    avatarUrl: string;
    bio: string;
    location: { city: string; state: string; country: string };
    favoriteGenres: string[];
    createdAt: string;
  };
  listingCount: number;
  completedTransactions: number;
  ratingAverage: number | null;
  reviewCount: number;
  reviews: PublicReview[];
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const profileApi = {
  getPublic: async (userId: string) => {
    const { data } = await api.get<ApiEnvelope<PublicProfile>>(`/users/${userId}`);
    return data.data;
  },
};
