import { Listing } from '../listings/types';

export type TransactionStatus = 'requested' | 'accepted' | 'completed' | 'declined';
export type FulfillmentMethod = 'pickup' | 'delivery' | 'book_exchange';

export interface TransactionUser {
  _id: string;
  name: string;
  avatarUrl: string;
}

export interface TransactionReview {
  _id: string;
  rating: number;
  comment: string;
}

export interface MarketplaceTransaction {
  _id: string;
  listing: Listing;
  requester: TransactionUser;
  seller: TransactionUser;
  status: TransactionStatus;
  fulfillment: {
    method: FulfillmentMethod;
    locationDetails: string;
  };
  completionConfirmations: string[];
  myReview: TransactionReview | null;
  updatedAt: string;
}
