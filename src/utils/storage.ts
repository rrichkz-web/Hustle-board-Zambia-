import {
  DEFAULT_CITY_SELECTION,
  findProvinceForCity,
  formatCityProvince,
} from '../data/zambiaLocations';
import type {
  AuthUser,
  BlockedUser,
  CityFilter,
  HustlePost,
  PriceUnit,
  ScamReport,
  UserProfile,
} from '../types';

const STORAGE_KEYS = {
  userPosts: 'hbz_user_posts_v1',
  savedIds: 'hbz_saved_ids_v1',
  profile: 'hbz_profile_v1',
  recentSearches: 'hbz_recent_searches_v1',
  selectedCity: 'hbz_selected_city_v1',
  reports: 'hbz_reports_v1',
  blockedUsers: 'hbz_blocked_users_v1',
};

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Local Hustler',
  province: DEFAULT_CITY_SELECTION.province,
  city: DEFAULT_CITY_SELECTION.city,
  town: formatCityProvince(
    DEFAULT_CITY_SELECTION.city,
    DEFAULT_CITY_SELECTION.province
  ),
  whatsapp: '+260 97 000 0000',
};

export function sanitizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return '260970000000';
  if (digits.startsWith('0') && digits.length === 10) {
    return `260${digits.slice(1)}`;
  }
  if (digits.length === 9 && (digits.startsWith('9') || digits.startsWith('7'))) {
    return `260${digits}`;
  }
  return digits;
}

export function isValidPhoneNumber(input: string): boolean {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) return true;
  if (digits.startsWith('260') && digits.length === 12) return true;
  if (digits.length >= 9 && digits.length <= 15) return true;
  return false;
}

export function getPosterKey(
  post: Pick<HustlePost, 'whatsapp' | 'ownerPhone' | 'ownerId'>
): string {
  if (post.ownerId && post.ownerId.trim()) {
    return post.ownerId.replace(/[^a-zA-Z0-9_-]/g, '');
  }
  if (post.ownerPhone && post.ownerPhone.trim()) {
    return post.ownerPhone.replace(/\D/g, '');
  }
  return sanitizeWhatsAppNumber(post.whatsapp);
}

export function isPostOwner(
  post: Pick<HustlePost, 'userCreated' | 'ownerId' | 'ownerPhone' | 'whatsapp' | 'fromFirestore'>,
  authUser: AuthUser | null
): boolean {
  if (!authUser) return false;
  if (post.fromFirestore || post.ownerId) {
    return Boolean(post.ownerId) && post.ownerId === authUser.uid;
  }
  if (!post.userCreated) return false;
  const ownerPhone = (post.ownerPhone || sanitizeWhatsAppNumber(post.whatsapp)).replace(/\D/g, '');
  return Boolean(ownerPhone) && ownerPhone === authUser.phoneNormalized;
}

export function loadReports(): ScamReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reports);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReports(reports: ScamReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
  } catch {
    // Ignore storage errors
  }
}

export function loadBlockedUsers(): BlockedUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.blockedUsers);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBlockedUsers(users: BlockedUser[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.blockedUsers, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

export function loadSelectedCity(): CityFilter {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.selectedCity);
    if (!raw) {
      return {
        mode: 'city',
        city: DEFAULT_CITY_SELECTION.city,
        province: DEFAULT_CITY_SELECTION.province,
      };
    }
    const parsed = JSON.parse(raw);
    if (parsed?.mode === 'all') {
      return { mode: 'all' };
    }
    if (
      parsed?.mode === 'city' &&
      typeof parsed.city === 'string' &&
      typeof parsed.province === 'string' &&
      parsed.city.trim() &&
      parsed.province.trim()
    ) {
      return {
        mode: 'city',
        city: parsed.city,
        province: parsed.province,
      };
    }
  } catch {
    // Fallback to Lusaka default
  }
  return {
    mode: 'city',
    city: DEFAULT_CITY_SELECTION.city,
    province: DEFAULT_CITY_SELECTION.province,
  };
}

export function saveSelectedCity(filter: CityFilter): void {
  try {
    localStorage.setItem(STORAGE_KEYS.selectedCity, JSON.stringify(filter));
  } catch {
    // Ignore storage errors
  }
}

function normalizeLegacyPost(raw: unknown): HustlePost | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<HustlePost>;
  if (!item.id || !item.title || !item.category) return null;

  const rawCity =
    typeof item.city === 'string' && item.city.trim()
      ? item.city.trim()
      : typeof item.location === 'string' && item.location.trim()
        ? item.location.split(',')[0].trim()
        : DEFAULT_CITY_SELECTION.city;

  const rawProvince =
    typeof item.province === 'string' && item.province.trim()
      ? item.province.trim()
      : findProvinceForCity(rawCity);

  const ownerPhone =
    typeof item.ownerPhone === 'string' && item.ownerPhone.trim()
      ? item.ownerPhone.replace(/\D/g, '')
      : item.whatsapp
        ? sanitizeWhatsAppNumber(item.whatsapp)
        : undefined;

  return {
    ...(item as HustlePost),
    city: rawCity,
    province: rawProvince,
    ownerPhone,
    location: formatCityProvince(rawCity, rawProvince),
  };
}

export function loadUserPosts(): HustlePost[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.userPosts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeLegacyPost)
      .filter((p): p is HustlePost => p !== null);
  } catch {
    return [];
  }
}

export function saveUserPosts(posts: HustlePost[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.userPosts, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.savedIds);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.savedIds, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PROFILE;

    const city =
      typeof parsed.city === 'string' && parsed.city.trim()
        ? parsed.city.trim()
        : typeof parsed.town === 'string' && parsed.town.trim()
          ? parsed.town.split(',')[0].trim()
          : DEFAULT_CITY_SELECTION.city;
    const province =
      typeof parsed.province === 'string' && parsed.province.trim()
        ? parsed.province.trim()
        : findProvinceForCity(city);

    return {
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name
          : DEFAULT_PROFILE.name,
      city,
      province,
      town: formatCityProvince(city, province),
      whatsapp:
        typeof parsed.whatsapp === 'string' && parsed.whatsapp.trim()
          ? parsed.whatsapp
          : DEFAULT_PROFILE.whatsapp,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

export function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.recentSearches);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearches(searches: string[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEYS.recentSearches,
      JSON.stringify(searches.slice(0, 6))
    );
  } catch {
    // Ignore storage errors
  }
}

export function formatPostLocation(post: Pick<HustlePost, 'city' | 'province'>): string {
  return formatCityProvince(post.city, post.province);
}

export function formatKwachaPrice(price: number, unit: PriceUnit): string {
  const formatted = new Intl.NumberFormat('en-ZM', {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(price) ? price : 0);

  if (unit === 'fixed') return `K${formatted}`;
  if (unit === 'each') return `K${formatted} each`;
  return `K${formatted}${unit}`;
}

export function buildWhatsAppUrl(post: HustlePost): string {
  const phone = sanitizeWhatsAppNumber(post.whatsapp);
  const priceLabel = formatKwachaPrice(post.price, post.priceUnit);
  const locationLabel = formatPostLocation(post);
  const message = `Hi ${post.posterName}, I saw "${post.title}" (${priceLabel}, ${locationLabel}) on Hustle Board Zambia. Is it still available?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatRelativeTime(createdAtMs: number, fallback: string): string {
  const diffMin = Math.floor((Date.now() - createdAtMs) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return fallback;
}
