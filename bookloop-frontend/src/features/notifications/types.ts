export interface AppNotification {
  _id: string;
  type:
    | 'message'
    | 'wishlist_update'
    | 'listing_inquiry'
    | 'saved_search_match'
    | 'transaction_update';
  message: string;
  relatedListing?: { _id: string; book: { title: string; coverImageUrl: string } };
  relatedTransaction?: { _id: string; status: string };
  isRead: boolean;
  createdAt: string;
}
