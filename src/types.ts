export type HustleCategory = 'Jobs' | 'Services' | 'Selling' | 'Gigs';

export type FilterCategory = 'All' | HustleCategory;

export type PriceUnit = 'fixed' | '/month' | '/day' | '/hour' | 'each';

export type CoverVariant =
  | 'driver'
  | 'maid'
  | 'barber'
  | 'plumber'
  | 'flyers'
  | 'tutor';

export type NavTab =
  | 'home'
  | 'search'
  | 'post'
  | 'profile'
  | 'safety'
  | 'login'
  | 'signup'
  | 'verify';

export type SortOption = 'newest' | 'price-low' | 'price-high';

export type CityFilter =
  | { mode: 'all' }
  | { mode: 'city'; city: string; province: string };

export interface AuthUser {
  uid: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneNormalized: string;
  province: string;
  city: string;
}

export interface ScamReport {
  id: string;
  postId: string;
  postTitle: string;
  posterName: string;
  reason: string;
  note?: string;
  reportedAt: number;
}

export interface BlockedUser {
  key: string;
  name: string;
  phoneDisplay: string;
  blockedAt: number;
}

export interface HustlePost {
  id: string;
  title: string;
  category: HustleCategory;
  price: number;
  priceUnit: PriceUnit;
  province: string;
  city: string;
  area?: string;
  location: string;
  description: string;
  highlights: string[];
  posterName: string;
  whatsapp: string;
  ownerId?: string;
  ownerPhone?: string;
  postedAt: string;
  imageUrl?: string;
  coverVariant?: CoverVariant;
  createdAtMs: number;
  userCreated?: boolean;
  fromFirestore?: boolean;
}

export interface UserProfile {
  name: string;
  province: string;
  city: string;
  town: string;
  whatsapp: string;
}

export const CATEGORIES: FilterCategory[] = [
  'All',
  'Jobs',
  'Services',
  'Selling',
  'Gigs',
];

export const HUSTLE_CATEGORIES: HustleCategory[] = [
  'Jobs',
  'Services',
  'Selling',
  'Gigs',
];

export const PRICE_UNITS: { value: PriceUnit; label: string }[] = [
  { value: 'fixed', label: 'One-off / Total' },
  { value: '/month', label: 'Per month' },
  { value: '/day', label: 'Per day' },
  { value: '/hour', label: 'Per hour' },
  { value: 'each', label: 'Each person' },
];

export const REPORT_REASONS = [
  'Asking for money upfront',
  'Fake item or misleading price',
  'Suspected job or payment scam',
  'Spam or duplicate post',
  'Unsafe or abusive behavior',
];
