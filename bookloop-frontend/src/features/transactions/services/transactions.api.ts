import api from '../../../lib/axios';
import { FulfillmentMethod, MarketplaceTransaction, TransactionReview } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

interface FulfillmentPayload {
  method: FulfillmentMethod;
  locationDetails: string;
}

export const transactionsApi = {
  getMine: async () => {
    const { data } = await api.get<ApiEnvelope<{ transactions: MarketplaceTransaction[] }>>(
      '/transactions'
    );
    return data.data.transactions;
  },
  request: async (listingId: string, fulfillment: FulfillmentPayload) => {
    const { data } = await api.post<ApiEnvelope<{ transaction: MarketplaceTransaction }>>(
      '/transactions',
      { listingId, fulfillment }
    );
    return data.data.transaction;
  },
  accept: async (id: string) => {
    const { data } = await api.patch<ApiEnvelope<{ transaction: MarketplaceTransaction }>>(
      `/transactions/${id}/accept`
    );
    return data.data.transaction;
  },
  updateFulfillment: async (id: string, fulfillment: FulfillmentPayload) => {
    const { data } = await api.patch<ApiEnvelope<{ transaction: MarketplaceTransaction }>>(
      `/transactions/${id}/fulfillment`,
      fulfillment
    );
    return data.data.transaction;
  },
  confirmCompletion: async (id: string) => {
    const { data } = await api.patch<ApiEnvelope<{ transaction: MarketplaceTransaction }>>(
      `/transactions/${id}/complete`
    );
    return data.data.transaction;
  },
  review: async (id: string, rating: number, comment: string) => {
    const { data } = await api.post<ApiEnvelope<{ review: TransactionReview }>>(
      `/transactions/${id}/reviews`,
      { rating, comment }
    );
    return data.data.review;
  },
};
