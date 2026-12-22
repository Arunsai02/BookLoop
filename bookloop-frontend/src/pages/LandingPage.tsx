import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SearchBar from '../features/search/components/SearchBar';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import { listingsApi } from '../features/listings/services/listings.api';

const CATEGORIES = ['Fiction', 'Sci-Fi', 'Romance', 'Self-Help', 'Academic', 'Biography'];

const LandingPage = () => {
  const { data: featured, isLoading, isError, refetch } = useQuery({
    queryKey: ['listings', { sort: 'newest', limit: 8 }],
    queryFn: () => listingsApi.getAll({ sort: 'newest', limit: 8, page: 1 }),
    meta: { errorHandled: true },
  });

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />

      <main id="main-content" tabIndex={-1}>
      <section className="max-w-5xl mx-auto px-4 py-12 text-center md:py-14">
        <h1 className="text-3xl md:text-5xl font-serif font-bold mb-4">
          Give every book its <span className="text-primary">next reader</span>
        </h1>
        <p className="text-gray-500 mb-8 max-w-xl mx-auto">
          Buy, sell, or exchange books with readers in your community.
        </p>
        <SearchBar variant="hero" />
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-serif font-semibold">Recently Listed</h2>
            <p className="text-sm text-gray-500">Real books listed by readers in the community.</p>
          </div>
          <Link to="/search" className="text-sm text-primary hover:underline">
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : isError ? (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-center dark:border-red-900 dark:bg-red-950/30">
            <p className="text-sm text-red-800 dark:text-red-200">Recently listed books couldn’t be loaded.</p>
            <button type="button" onClick={() => void refetch()} className="btn-primary mt-3 text-sm">
              Retry
            </button>
          </div>
        ) : featured && featured.listings.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.listings.map((listing) => (
              <BookCard key={listing._id} listing={listing} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No listings yet — be the first to{' '}
            <Link to="/listings/new" className="text-primary hover:underline">
              list a book
            </Link>
            .
          </p>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-medium text-gray-500">Browse popular categories</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/search?genre=${cat.toLowerCase().replace(' ', '-')}`}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm transition-colors hover:border-primary hover:text-primary dark:border-neutral-700"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
