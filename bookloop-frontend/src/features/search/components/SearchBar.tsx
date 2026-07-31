import { useState, FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface SearchBarProps {
  variant?: 'hero' | 'compact';
}

const SearchBar = ({ variant = 'compact' }: SearchBarProps) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?search=${encodeURIComponent(query.trim())}`);
  };

  const isHero = variant === 'hero';

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-full shadow-card px-4 py-2 ${
        isHero ? 'w-full max-w-xl mx-auto py-3' : 'w-full max-w-md'
      }`}
    >
      <Search className="h-4 w-4 text-gray-400 flex-shrink-0" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by title, author, or genre..."
        className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400"
      />
      <button type="submit" className="btn-primary text-sm px-4 py-1.5 rounded-full">
        Search
      </button>
    </form>
  );
};

export default SearchBar;
