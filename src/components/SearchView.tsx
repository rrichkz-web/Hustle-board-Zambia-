import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, Clock, MapPin, Search, X } from 'lucide-react';
import { formatCityProvince } from '../data/zambiaLocations';
import {
  CATEGORIES,
  type CityFilter,
  type FilterCategory,
  type HustlePost,
  type SortOption,
} from '../types';
import { HustleCard } from './HustleCard';

interface SearchViewProps {
  posts: HustlePost[];
  savedIds: Set<string>;
  cityFilter: CityFilter;
  query: string;
  recentSearches: string[];
  onQueryChange: (q: string) => void;
  onCommitSearch: (q: string) => void;
  onClearRecent: () => void;
  onOpenCityPicker: () => void;
  onResetCityFilter: () => void;
  onOpenPost: (post: HustlePost) => void;
  onToggleSave: (id: string) => void;
}

export function SearchView({
  posts,
  savedIds,
  cityFilter,
  query,
  recentSearches,
  onQueryChange,
  onCommitSearch,
  onClearRecent,
  onOpenCityPicker,
  onResetCityFilter,
  onOpenPost,
  onToggleSave,
}: SearchViewProps) {
  const [category, setCategory] = useState<FilterCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const activeLocationLabel =
    cityFilter.mode === 'all'
      ? 'All Zambia'
      : formatCityProvince(cityFilter.city, cityFilter.province);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = posts.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (cityFilter.mode === 'city') {
        if (
          post.city.toLowerCase() !== cityFilter.city.toLowerCase() ||
          post.province.toLowerCase() !== cityFilter.province.toLowerCase()
        ) {
          return false;
        }
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.city.toLowerCase().includes(q) ||
        post.province.toLowerCase().includes(q) ||
        (post.area && post.area.toLowerCase().includes(q)) ||
        post.location.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.posterName.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return b.createdAtMs - a.createdAtMs;
    });
  }, [posts, query, category, cityFilter, sortBy]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onCommitSearch(query.trim());
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-16">
      <div className="max-w-2xl">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#141A16] tracking-tight">
          Search Hustles
        </h1>
        <p className="mt-1 text-sm text-[#526057]">
          Find jobs, services, items, and gigs in any Zambian city or town.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 relative">
          <Search className="w-5 h-5 text-[#526057] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search driver, braiding, iPhone, Mongu..."
            aria-label="Search listings"
            autoFocus
            className="w-full min-h-[50px] pl-12 pr-12 rounded-2xl bg-white border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] shadow-[0_1px_2px_rgba(20,26,22,0.04)] focus:outline-none focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-[#526057] hover:bg-[#F3F5F2] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      {/* Filter toolbar */}
      <div className="mt-5 space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D6B3F] text-white'
                    : 'bg-white border border-[#DFE4DF] text-[#3A463E] hover:border-[#0D6B3F]/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#DFE4DF] hover:border-[#0D6B3F] text-sm font-semibold text-[#141A16] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#C84B06] shrink-0" />
            <span className="truncate max-w-[200px] sm:max-w-none">
              {activeLocationLabel}
            </span>
            <ChevronDown className="w-4 h-4 text-[#526057] shrink-0" />
          </button>

          <label className="inline-flex items-center gap-2 text-sm text-[#526057] shrink-0">
            <ArrowUpDown className="w-4 h-4" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort results"
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DFE4DF] text-sm font-medium text-[#141A16] focus:outline-none focus:border-[#0D6B3F]"
            >
              <option value="newest">Newest</option>
              <option value="price-low">Lowest price</option>
              <option value="price-high">Highest price</option>
            </select>
          </label>
        </div>
      </div>

      {/* Recent searches */}
      {!query && recentSearches.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64736A]">
            <Clock className="w-3.5 h-3.5" />
            Recent:
          </span>
          {recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onQueryChange(term)}
              className="px-3 py-1 rounded-lg bg-white border border-[#DFE4DF] text-xs font-medium text-[#3A463E] hover:border-[#0D6B3F] cursor-pointer"
            >
              {term}
            </button>
          ))}
          <button
            type="button"
            onClick={onClearRecent}
            className="text-xs font-medium text-[#C84B06] hover:underline ml-1 cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Results count */}
      <div className="mt-6 mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-[#526057] tabular-nums">
          {results.length} {results.length === 1 ? 'listing' : 'listings'} in{' '}
          {activeLocationLabel}
        </p>
        {(category !== 'All' || cityFilter.mode !== 'all' || query) && (
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              onResetCityFilter();
              onQueryChange('');
            }}
            className="text-sm font-semibold text-[#C84B06] hover:underline cursor-pointer"
          >
            Show All Zambia
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(20,26,22,0.05)]">
          <p className="font-display font-semibold text-lg text-[#141A16]">
            No matching hustles in {activeLocationLabel}
          </p>
          <p className="mt-1 text-sm text-[#526057]">
            Try another keyword or switch city to explore listings across Zambia.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenCityPicker}
              className="min-h-[44px] px-5 rounded-xl bg-[#0D6B3F] text-white text-sm font-semibold cursor-pointer"
            >
              Change city
            </button>
            <button
              type="button"
              onClick={onResetCityFilter}
              className="min-h-[44px] px-5 rounded-xl bg-[#F3F5F2] text-[#141A16] text-sm font-semibold cursor-pointer"
            >
              Search All Zambia
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
          {results.map((post) => (
            <HustleCard
              key={post.id}
              post={post}
              isSaved={savedIds.has(post.id)}
              onOpen={onOpenPost}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </section>
  );
}
