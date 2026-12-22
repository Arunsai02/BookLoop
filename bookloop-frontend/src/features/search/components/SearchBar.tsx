import { useEffect, useId, useRef, useState, FormEvent } from 'react';
import { Clock3, Search, TrendingUp, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { listingsApi } from '../../listings/services/listings.api';
import { Listing } from '../../listings/types';

interface SearchBarProps {
  variant?: 'hero' | 'compact';
}

const SearchBar = ({ variant = 'compact' }: SearchBarProps) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const suggestionsId = useId();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [focused, setFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<Listing[]>([]);
  const [suggestionQuery, setSuggestionQuery] = useState('');
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [suggestionError, setSuggestionError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const popularSearches = [
    'Fiction',
    'Self-help',
    'Science fiction',
    'Romance',
    'Academic',
  ];

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bookloop-recent-searches') || '[]');
      if (Array.isArray(saved)) setRecentSearches(saved.slice(0, 5));
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) {
      setSuggestionQuery('');
      return;
    }

    const timeout = window.setTimeout(() => setSuggestionQuery(value), 250);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    if (!suggestionQuery) {
      setSuggestions([]);
      setSuggestionError(false);
      setIsLoadingSuggestions(false);
      return;
    }

    let active = true;
    setIsLoadingSuggestions(true);
    setSuggestionError(false);
    listingsApi
      .getAll({ search: suggestionQuery, limit: 5, page: 1 })
      .then((result) => {
        if (active) setSuggestions(result.listings);
      })
      .catch(() => {
        if (active) setSuggestionError(true);
      })
      .finally(() => {
        if (active) setIsLoadingSuggestions(false);
      });

    return () => {
      active = false;
    };
  }, [suggestionQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const submitSearch = (value: string) => {
    const search = value.trim();
    if (!search) return;

    const updated = [search, ...recentSearches.filter((item) => item !== search)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('bookloop-recent-searches', JSON.stringify(updated));
    setFocused(false);
    navigate(`/search?search=${encodeURIComponent(search)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitSearch(query);
  };

  const isHero = variant === 'hero';
  const showSuggestions = focused;
  const normalizedQuery = query.trim();
  const suggestionResultsReady = suggestionQuery === normalizedQuery && normalizedQuery.length >= 2;
  const waitingForSuggestions =
    normalizedQuery.length >= 2 && (!suggestionResultsReady || isLoadingSuggestions);
  const uniqueSuggestions = suggestions.filter(
    (listing, index) =>
      suggestions.findIndex((candidate) => candidate.book._id === listing.book._id) === index
  );

  return (
    <div ref={containerRef} className={`relative ${isHero ? 'w-full max-w-xl mx-auto' : 'w-full max-w-md'}`}>
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-full shadow-card px-4 py-2 ${
          isHero ? 'py-3' : ''
        }`}
      >
        <Search className="h-4 w-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          placeholder="Search by title, author, or genre..."
          className="flex-1 bg-transparent text-sm placeholder:text-gray-400"
          aria-label="Search books"
          aria-expanded={showSuggestions}
          aria-controls={suggestionsId}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button type="submit" className="btn-primary text-sm px-4 py-1.5 rounded-full">
          Search
        </button>
      </form>

      {showSuggestions && (
        <div
          id={suggestionsId}
          role="region"
          aria-label="Search suggestions"
          className="absolute z-50 mt-2 w-full rounded-xl border border-gray-100 bg-white p-2 text-left shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
        >
          {waitingForSuggestions && (
            <p className="px-2 py-2 text-sm text-gray-500">Searching books...</p>
          )}

          {suggestionResultsReady && suggestionError && (
            <p className="px-2 py-2 text-sm text-red-500">Suggestions couldn’t be loaded. Try searching instead.</p>
          )}

          {suggestionResultsReady && !isLoadingSuggestions && !suggestionError && uniqueSuggestions.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-xs font-medium text-gray-400">Suggestions</p>
              {uniqueSuggestions.map((listing) => (
                <button
                  key={listing._id}
                  type="button"
                  onClick={() => submitSearch(listing.book.title)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Search className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                    <span className="truncate">{listing.book.title}</span>
                  </span>
                  <span className="truncate text-xs text-gray-400">{listing.book.author}</span>
                </button>
              ))}
            </div>
          )}

          {suggestionResultsReady && !isLoadingSuggestions && !suggestionError && uniqueSuggestions.length === 0 && (
            <p className="px-2 py-2 text-sm text-gray-500">No matching books yet. Press Search to see results.</p>
          )}

          {normalizedQuery.length === 1 && (
            <p className="px-2 py-2 text-sm text-gray-500">Keep typing to see book suggestions.</p>
          )}

          {!normalizedQuery && recentSearches.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-xs font-medium text-gray-400">Recent searches</p>
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => submitSearch(item)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  <Clock3 className="h-3.5 w-3.5 text-gray-400" />
                  {item}
                </button>
              ))}
            </div>
          )}

          {!normalizedQuery && (
            <div>
              <p className="px-2 py-1 text-xs font-medium text-gray-400">Popular searches</p>
              {popularSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => submitSearch(item)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  <TrendingUp className="h-3.5 w-3.5 text-gray-400" />
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
