import { useSearchFilters } from '../hooks/useSearchFilters';

const GENRES = ['fiction', 'non-fiction', 'sci-fi', 'romance', 'self-help', 'academic', 'biography'];
const CONDITIONS = ['new', 'like-new', 'good', 'fair', 'poor'];
const TYPES = [
  { value: 'sell', label: 'Buy' },
  { value: 'exchange', label: 'Exchange' },
];

const FilterSidebar = () => {
  const { filters, updateFilter, clearFilters } = useSearchFilters();

  return (
    <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
      <div>
        <h4 className="font-medium text-sm mb-2">Listing Type</h4>
        <div className="space-y-1.5">
          {TYPES.map((t) => (
            <label key={t.value} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="type"
                checked={filters.type === t.value}
                onChange={() => updateFilter('type', t.value)}
                className="accent-primary"
              />
              {t.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-2">Genre</h4>
        <select
          value={filters.genre || ''}
          onChange={(e) => updateFilter('genre', e.target.value || undefined)}
          className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 dark:bg-neutral-800 dark:border-neutral-700"
        >
          <option value="">All genres</option>
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g.charAt(0).toUpperCase() + g.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-2">Condition</h4>
        <div className="space-y-1.5">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={filters.condition === c}
                onChange={() => updateFilter('condition', filters.condition === c ? undefined : c)}
                className="accent-primary"
              />
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium text-sm mb-2">Price Range</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice ?? ''}
            onChange={(e) => updateFilter('minPrice', e.target.value || undefined)}
            className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 dark:bg-neutral-800 dark:border-neutral-700"
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice ?? ''}
            onChange={(e) => updateFilter('maxPrice', e.target.value || undefined)}
            className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 dark:bg-neutral-800 dark:border-neutral-700"
          />
        </div>
      </div>

      <button onClick={clearFilters} className="text-sm text-primary hover:underline">
        Clear all filters
      </button>
    </aside>
  );
};

export default FilterSidebar;
