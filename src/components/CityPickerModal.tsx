import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Globe, MapPin, Search, X } from 'lucide-react';
import {
  ALL_ZAMBIA_CITIES,
  POPULAR_CITIES,
  ZAMBIA_PROVINCES,
  formatCityProvince,
} from '../data/zambiaLocations';
import type { CityFilter, HustlePost } from '../types';

interface CityPickerModalProps {
  isOpen: boolean;
  value: CityFilter;
  posts: HustlePost[];
  onClose: () => void;
  onSelect: (filter: CityFilter) => void;
}

export function CityPickerModal({
  isOpen,
  value,
  posts,
  onClose,
  onSelect,
}: CityPickerModalProps) {
  const [query, setQuery] = useState('');
  const [expandedProvince, setExpandedProvince] = useState<string>(
    value.mode === 'city' ? value.province : 'Lusaka'
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setExpandedProvince(value.mode === 'city' ? value.province : 'Lusaka');
    }
  }, [isOpen, value]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const countsByCityProvince = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      const key = `${post.city.toLowerCase()}||${post.province.toLowerCase()}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [posts]);

  const countsByProvince = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      const key = post.province.toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [posts]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_ZAMBIA_CITIES.filter(
      (item) =>
        item.city.toLowerCase().includes(q) ||
        item.province.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const isSelectedCity = (city: string, province: string) =>
    value.mode === 'city' &&
    value.city.toLowerCase() === city.toLowerCase() &&
    value.province.toLowerCase() === province.toLowerCase();

  const pickCity = (city: string, province: string) => {
    onSelect({ mode: 'city', city, province });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-picker-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88dvh] bg-white rounded-t-3xl lg:rounded-3xl overflow-hidden flex flex-col shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 pt-4 pb-3 border-b border-[#DFE4DF]">
          <div className="lg:hidden w-10 h-1.5 rounded-full bg-[#D5DDD6] mx-auto mb-3" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="city-picker-title"
                className="font-display font-bold text-xl text-[#141A16]"
              >
                Choose your city
              </h2>
              <p className="text-xs text-[#526057] mt-0.5">
                All 10 provinces &amp; towns across Zambia
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close city picker"
              className="w-10 h-10 rounded-full bg-[#F3F5F2] hover:bg-[#E7ECE6] flex items-center justify-center text-[#141A16] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search input */}
          <div className="mt-3 relative">
            <Search className="w-4 h-4 text-[#526057] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, town, or province (e.g. Mongu)..."
              aria-label="Search city or town in Zambia"
              autoFocus
              className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-sm text-[#141A16] placeholder:text-[#6B7970] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear city search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#526057] hover:bg-[#E7ECE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* All Zambia option */}
          <button
            type="button"
            onClick={() => {
              onSelect({ mode: 'all' });
              onClose();
            }}
            className={`w-full min-h-[50px] px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
              value.mode === 'all'
                ? 'bg-[#E6F2EC] text-[#0D6B3F] ring-1 ring-[#0D6B3F]/30'
                : 'bg-[#F6F7F5] text-[#141A16] hover:bg-[#ECEFE9]'
            }`}
          >
            <span className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-[#0D6B3F] shrink-0" />
              <span>
                <span className="block text-sm font-semibold">All Zambia</span>
                <span className="block text-xs text-[#526057]">
                  See posts from every province
                </span>
              </span>
            </span>
            <span className="flex items-center gap-2 text-xs font-semibold tabular-nums text-[#526057]">
              {posts.length}
              {value.mode === 'all' && (
                <Check className="w-4 h-4 text-[#0D6B3F]" strokeWidth={2.5} />
              )}
            </span>
          </button>

          {/* Search mode */}
          {query.trim() ? (
            <div>
              <p className="text-xs font-semibold text-[#64736A] mb-2 tabular-nums">
                {searchResults.length}{' '}
                {searchResults.length === 1 ? 'match' : 'matches'}
              </p>
              {searchResults.length === 0 ? (
                <p className="text-sm text-[#526057] py-6 text-center">
                  No Zambian city or town matches &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-[#ECEFE9]">
                  {searchResults.map((item) => {
                    const selected = isSelectedCity(item.city, item.province);
                    const count =
                      countsByCityProvince.get(
                        `${item.city.toLowerCase()}||${item.province.toLowerCase()}`
                      ) ?? 0;

                    return (
                      <li key={`${item.province}-${item.city}`}>
                        <button
                          type="button"
                          onClick={() => pickCity(item.city, item.province)}
                          className="w-full min-h-[48px] py-2.5 flex items-center justify-between gap-3 text-left hover:text-[#0D6B3F] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <MapPin
                              className={`w-4 h-4 shrink-0 ${
                                selected ? 'text-[#C84B06]' : 'text-[#64736A]'
                              }`}
                            />
                            <span
                              className={`text-sm truncate ${
                                selected
                                  ? 'font-bold text-[#0D6B3F]'
                                  : 'font-medium text-[#141A16]'
                              }`}
                            >
                              {formatCityProvince(item.city, item.province)}
                            </span>
                          </span>
                          <span className="flex items-center gap-2 text-xs tabular-nums text-[#64736A] shrink-0">
                            {count > 0 ? `${count} posts` : '0 posts'}
                            {selected && (
                              <Check className="w-4 h-4 text-[#0D6B3F]" strokeWidth={2.5} />
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : (
            <>
              {/* Quick city buttons */}
              <div>
                <p className="text-xs font-semibold text-[#64736A] mb-2">
                  Major cities
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_CITIES.map((item) => {
                    const selected = isSelectedCity(item.city, item.province);
                    return (
                      <button
                        key={`${item.province}-${item.city}`}
                        type="button"
                        onClick={() => pickCity(item.city, item.province)}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-[#0D6B3F] text-white'
                            : 'bg-[#F3F5F2] text-[#3A463E] hover:bg-[#E7ECE6]'
                        }`}
                      >
                        {item.city}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Browse by Province */}
              <div>
                <p className="text-xs font-semibold text-[#64736A] mb-2">
                  Browse by province
                </p>
                <div className="divide-y divide-[#ECEFE9] border-t border-b border-[#ECEFE9]">
                  {ZAMBIA_PROVINCES.map((province) => {
                    const isOpenProv = expandedProvince === province.name;
                    const provCount =
                      countsByProvince.get(province.name.toLowerCase()) ?? 0;

                    return (
                      <div key={province.name}>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedProvince(isOpenProv ? '' : province.name)
                          }
                          aria-expanded={isOpenProv}
                          className="w-full min-h-[48px] py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:text-[#0D6B3F] transition-colors"
                        >
                          <span className="font-display font-semibold text-[15px] text-[#141A16]">
                            {province.name}
                          </span>
                          <span className="flex items-center gap-2 text-xs text-[#64736A] tabular-nums shrink-0">
                            <span>
                              {province.cities.length} towns
                              {provCount > 0 ? ` · ${provCount} posts` : ''}
                            </span>
                            {isOpenProv ? (
                              <ChevronUp className="w-4 h-4 text-[#0D6B3F]" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </span>
                        </button>

                        {isOpenProv && (
                          <div className="pb-3.5 pt-1 flex flex-wrap gap-1.5">
                            {province.cities.map((city) => {
                              const selected = isSelectedCity(city, province.name);
                              const count =
                                countsByCityProvince.get(
                                  `${city.toLowerCase()}||${province.name.toLowerCase()}`
                                ) ?? 0;

                              return (
                                <button
                                  key={`${province.name}-${city}`}
                                  type="button"
                                  onClick={() => pickCity(city, province.name)}
                                  className={`min-h-[38px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-[#C84B06] text-white font-semibold'
                                      : 'bg-[#F6F7F5] text-[#141A16] hover:bg-[#E6F2EC] hover:text-[#0D6B3F]'
                                  }`}
                                >
                                  <span>{city}</span>
                                  {count > 0 && (
                                    <span
                                      className={`tabular-nums ${
                                        selected ? 'text-white/85' : 'text-[#0D6B3F]'
                                      }`}
                                    >
                                      ({count})
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
