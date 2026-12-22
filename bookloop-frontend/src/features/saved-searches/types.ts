export interface SavedSearchCriteria {
  search?: string;
  genre?: string;
  type?: 'sell' | 'exchange';
  condition?: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  minPrice?: number;
  maxPrice?: number;
  city?: string;
}

export interface SavedSearch {
  _id: string;
  name: string;
  criteria: SavedSearchCriteria;
  createdAt: string;
}

export interface CreateSavedSearchPayload {
  name: string;
  criteria: SavedSearchCriteria;
}
