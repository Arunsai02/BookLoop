import { useSearchFilters } from '../hooks/useSearchFilters';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'alphabetical', label: 'A–Z' },
];

const SortDropdown = () => {
  const { filters, updateFilter } = useSearchFilters();

  return (
    <select
      aria-label="Sort search results"
      value={filters.sort}
      onChange={(e) => updateFilter('sort', e.target.value)}
      className="text-sm rounded-lg border border-gray-300 px-2 py-1.5 dark:bg-neutral-800 dark:border-neutral-700"
    >
      {SORT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export default SortDropdown;
