import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Star } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import { listingsApi } from '../features/listings/services/listings.api';
import { profileApi } from '../features/profile/services/profile.api';

const PublicProfilePage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['public-profile', id],
    queryFn: () => profileApi.getPublic(id!),
    enabled: !!id,
  });
  const { data: listings, isLoading: listingsLoading, isError: listingsError } = useQuery({
    queryKey: ['user-listings', id],
    queryFn: () => listingsApi.getByUser(id!, true),
    enabled: !!id,
  });

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-8">
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading profile...</p>
        ) : isError || !profile ? (
          <p role="alert" className="text-sm text-red-500">This profile couldn’t be loaded.</p>
        ) : (
          <>
            <section className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-start">
              <img
                src={profile.user.avatarUrl || '/placeholder-avatar.png'}
                alt=""
                className="h-20 w-20 rounded-full object-cover"
              />
              <div className="min-w-0 flex-1">
                <h1 className="font-serif text-2xl font-semibold">{profile.user.name}</h1>
                {profile.user.bio && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{profile.user.bio}</p>}
                {(profile.user.location.city || profile.user.location.state) && (
                  <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                    <MapPin className="h-4 w-4" />
                    {[profile.user.location.city, profile.user.location.state].filter(Boolean).join(', ')}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-5 text-sm">
                  <span className="flex items-center gap-1 font-medium">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {profile.ratingAverage === null
                      ? 'No reviews yet'
                      : `${profile.ratingAverage} / 5 (${profile.reviewCount} ${profile.reviewCount === 1 ? 'review' : 'reviews'})`}
                  </span>
                  <span>{profile.completedTransactions} completed transactions</span>
                  <span>{profile.listingCount} active listings</span>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h2 className="mb-4 font-serif text-lg font-semibold">Active listings</h2>
              {listingsLoading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => <SkeletonCard key={index} />)}
                </div>
              ) : listingsError ? (
                <p role="alert" className="text-sm text-red-500">Active listings couldn’t be loaded.</p>
              ) : listings?.length ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {listings.map((listing) => <BookCard key={listing._id} listing={listing} />)}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No active listings right now.</p>
              )}
            </section>

            <section className="mt-8">
              <h2 className="mb-4 font-serif text-lg font-semibold">Recent reviews</h2>
              {profile.reviews.length ? (
                <div className="space-y-3">
                  {profile.reviews.map((review) => (
                    <article key={review._id} className="card p-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={review.reviewer.avatarUrl || '/placeholder-avatar.png'}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <Link to={`/users/${review.reviewer._id}`} className="text-sm font-medium hover:text-primary">
                          {review.reviewer.name}
                        </Link>
                        <span className="ml-auto flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {review.rating}
                        </span>
                      </div>
                      {review.comment && <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{review.comment}</p>}
                      <p className="mt-2 text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Completed transactions can be reviewed by both participants.</p>
              )}
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PublicProfilePage;
