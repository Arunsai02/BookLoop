export interface AppNotification {
  _id: string;
  type: 'message' | 'wishlist_update' | 'listing_inquiry';
  message: string;
  relatedListing?: { _id: string; book: { title: string; coverImageUrl: string } };
  isRead: boolean;
  createdAt: string;
}
