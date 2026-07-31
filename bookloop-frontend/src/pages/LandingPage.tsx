import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Repeat, Search as SearchIcon, Handshake } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SearchBar from '../features/search/components/SearchBar';
import BookCard from '../components/ui/BookCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import { listingsApi } from '../features/listings/services/listings.api';

const CATEGORIES = ['Fiction', 'Sci-Fi', 'Romance', 'Self-Help', 'Academic', 'Biography'];

const LandingPage = () => {
  const { data: featured, isLoading } = useQuery({
    queryKey: ['listings', { sort: 'newest', limit: 8 }],
    queryFn: () => listingsApi.getAll({ sort: 'newest', limit: 8, page: 1 }),
  });

  return (
    <div className="min-h-screen bg-secondary dark:bg-surface-dark">
      <Navbar />

      <section className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl md:text-5xl font-serif font-bold mb-4">
          Give every book its <span className="text-primary">next reader</span>
        </h1>
        <p className="text-gray-500 mb-8 max-w-xl mx-auto">
          Buy, sell, rent, or exchange books with readers in your community.
        </p>
        <SearchBar variant="hero" />
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-10">
        <h2 className="text-sm font-medium text-gray-500 mb-3">Popular Categories</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/search?genre=${cat.toLowerCase().replace(' ', '-')}`}
              className="px-4 py-2 rounded-full border border-gray-300 dark:border-neutral-700 text-sm hover:border-primary hover:text-primary transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-serif font-semibold">Recently Listed</h2>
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

      <section className="bg-white dark:bg-neutral-900 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-lg font-serif font-semibold text-center mb-10">How BookLoop Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="font-medium mb-1">List a Book</h3>
              <p className="text-sm text-gray-500">Add a book you want to sell, rent, or exchange.</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                <SearchIcon className="h-5 w-5" />
              </div>
              <h3 className="font-medium mb-1">Connect</h3>
              <p className="text-sm text-gray-500">Message readers interested in your listing.</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                <Handshake className="h-5 w-5" />
              </div>
              <h3 className="font-medium mb-1">Exchange</h3>
              <p className="text-sm text-gray-500">Meet up or arrange delivery — book finds its next home.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Repeat className="h-8 w-8 text-primary mx-auto mb-4" />
        <h2 className="text-xl font-serif font-semibold mb-2">Start your first listing today</h2>
        <p className="text-sm text-gray-500 mb-6">Join a community of readers giving books a second life.</p>
        <Link to="/listings/new" className="btn-primary">
          Get Started
        </Link>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
