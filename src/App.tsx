import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { ChevronDown, MapPin, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { LoginView, SignUpView, VerifyEmailView } from './components/AuthViews';
import { BottomNav } from './components/BottomNav';
import { CityPickerModal } from './components/CityPickerModal';
import { HustleCard } from './components/HustleCard';
import { HustleDetailSheet } from './components/HustleDetailSheet';
import { PostHustleView } from './components/PostHustleView';
import { ProfileView } from './components/ProfileView';
import { SafetyTermsView } from './components/SafetyTermsView';
import { SearchView } from './components/SearchView';
import { TopBar } from './components/TopBar';
import { SEED_HUSTLES } from './data/seedHustles';
import { formatCityProvince } from './data/zambiaLocations';
import { auth, testConnection } from './lib/firebase';
import {
  addBlockedUserDoc,
  createFirestorePost,
  createFirestoreReport,
  deleteFirestorePost,
  fetchBlockedUsers,
  fetchPublicPosts,
  fetchUserProfile,
  fetchUserReports,
  removeBlockedUserDoc,
  updateUserProfileDoc,
} from './services/firestoreService';
import {
  CATEGORIES,
  type AuthUser,
  type BlockedUser,
  type CityFilter,
  type FilterCategory,
  type HustlePost,
  type NavTab,
  type ScamReport,
  type UserProfile,
} from './types';
import {
  getPosterKey,
  isPostOwner,
  loadBlockedUsers,
  loadProfile,
  loadRecentSearches,
  loadReports,
  loadSavedIds,
  loadSelectedCity,
  loadUserPosts,
  sanitizeWhatsAppNumber,
  saveBlockedUsers,
  saveProfile,
  saveRecentSearches,
  saveReports,
  saveSavedIds,
  saveSelectedCity,
  saveUserPosts,
} from './utils/storage';

const QUICK_CITY_CHIPS: { label: string; filter: CityFilter }[] = [
  { label: 'Lusaka', filter: { mode: 'city', city: 'Lusaka', province: 'Lusaka' } },
  { label: 'Kitwe', filter: { mode: 'city', city: 'Kitwe', province: 'Copperbelt' } },
  { label: 'Ndola', filter: { mode: 'city', city: 'Ndola', province: 'Copperbelt' } },
  { label: 'Livingstone', filter: { mode: 'city', city: 'Livingstone', province: 'Southern' } },
  { label: 'Chingola', filter: { mode: 'city', city: 'Chingola', province: 'Copperbelt' } },
  { label: 'Mongu', filter: { mode: 'city', city: 'Mongu', province: 'Western' } },
  { label: 'All Zambia', filter: { mode: 'all' } },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [previousTab, setPreviousTab] = useState<NavTab>('home');
  const [profileInitialSubTab, setProfileInitialSubTab] = useState<'posts' | 'saved' | 'blocked'>('posts');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [cityFilter, setCityFilter] = useState<CityFilter>(() => loadSelectedCity());
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [homeQuery, setHomeQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [pendingPostAfterAuth, setPendingPostAfterAuth] = useState(false);

  const [firestorePosts, setFirestorePosts] = useState<HustlePost[]>([]);
  const [legacyLocalPosts, setLegacyLocalPosts] = useState<HustlePost[]>(() => loadUserPosts());
  const [savedIdList, setSavedIdList] = useState<string[]>(() => loadSavedIds());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [reports, setReports] = useState<ScamReport[]>(() => loadReports());
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>(() => loadBlockedUsers());
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const [selectedPost, setSelectedPost] = useState<HustlePost | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Validate Firestore connection on startup and fetch public posts once
  useEffect(() => {
    void testConnection();
    fetchPublicPosts()
      .then((posts) => setFirestorePosts(posts))
      .catch(() => {
        // Keep seed posts visible if offline or rules still syncing
      });
  }, []);

  // Sync Firebase Auth state and load private user profile, reports, and blocklist
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAuthUser(null);
        setAuthReady(true);
        return;
      }

      let loadedProfile = null;
      try {
        loadedProfile = await fetchUserProfile(fbUser.uid);
      } catch {
        // Fallback to Firebase Auth fields if profile doc is still being written
      }

      const nextAuth: AuthUser = {
        uid: fbUser.uid,
        name: loadedProfile?.fullName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Member',
        email: fbUser.email || loadedProfile?.email || '',
        emailVerified: fbUser.emailVerified,
        phone: loadedProfile?.phone || '',
        phoneNormalized:
          loadedProfile?.phoneNormalized ||
          (loadedProfile?.phone ? sanitizeWhatsAppNumber(loadedProfile.phone) : ''),
        province: loadedProfile?.province || 'Lusaka',
        city: loadedProfile?.city || 'Lusaka',
      };

      setAuthUser(nextAuth);
      setProfile({
        name: nextAuth.name,
        province: nextAuth.province,
        city: nextAuth.city,
        town: formatCityProvince(nextAuth.city, nextAuth.province),
        whatsapp: nextAuth.phone || '+260 97 000 0000',
      });
      setAuthReady(true);

      // Load user's private reports and blocked list
      try {
        const [userReports, userBlocked] = await Promise.all([
          fetchUserReports(fbUser.uid),
          fetchBlockedUsers(fbUser.uid),
        ]);
        setReports(userReports);
        setBlockedUsers(userBlocked);
      } catch {
        // Keep existing local state on transient error
      }
    });

    return unsubscribe;
  }, []);

  const blockedKeys = useMemo(
    () => new Set(blockedUsers.map((u) => u.key)),
    [blockedUsers]
  );

  const reportedPostIds = useMemo(
    () => new Set(reports.map((r) => r.postId)),
    [reports]
  );

  // Merge Firestore posts, legacy local posts, and the 12 seed posts (excluding blocked users)
  const allPosts = useMemo(() => {
    const merged = [...firestorePosts, ...legacyLocalPosts, ...SEED_HUSTLES];
    const seen = new Set<string>();
    return merged.filter((post) => {
      if (seen.has(post.id)) return false;
      seen.add(post.id);
      return !blockedKeys.has(getPosterKey(post));
    });
  }, [firestorePosts, legacyLocalPosts, blockedKeys]);

  const myOwnedPosts = useMemo(
    () =>
      [...firestorePosts, ...legacyLocalPosts].filter((post) =>
        isPostOwner(post, authUser)
      ),
    [firestorePosts, legacyLocalPosts, authUser]
  );

  const postsInSelectedCity = useMemo(() => {
    if (cityFilter.mode === 'all') return allPosts;
    return allPosts.filter(
      (post) =>
        post.city.toLowerCase() === cityFilter.city.toLowerCase() &&
        post.province.toLowerCase() === cityFilter.province.toLowerCase()
    );
  }, [allPosts, cityFilter]);

  const savedIds = useMemo(() => new Set(savedIdList), [savedIdList]);

  const savedPosts = useMemo(
    () => allPosts.filter((p) => savedIds.has(p.id)),
    [allPosts, savedIds]
  );

  const filteredHomePosts = useMemo(() => {
    const q = homeQuery.trim().toLowerCase();
    return postsInSelectedCity.filter((post) => {
      if (activeCategory !== 'All' && post.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.city.toLowerCase().includes(q) ||
        post.province.toLowerCase().includes(q) ||
        (post.area && post.area.toLowerCase().includes(q)) ||
        post.location.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q)
      );
    });
  }, [postsInSelectedCity, activeCategory, homeQuery]);

  const activeLocationLabel =
    cityFilter.mode === 'all'
      ? 'All Zambia'
      : formatCityProvince(cityFilter.city, cityFilter.province);

  const handleCityChange = (nextFilter: CityFilter) => {
    setCityFilter(nextFilter);
    saveSelectedCity(nextFilter);
    setActiveCategory('All');
    notify(
      nextFilter.mode === 'all'
        ? 'Showing all of Zambia'
        : `Showing ${formatCityProvince(nextFilter.city, nextFilter.province)}`
    );
  };

  const handleOpenSafetyTerms = () => {
    if (activeTab !== 'safety') {
      setPreviousTab(activeTab);
    }
    setActiveTab('safety');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab === 'post') {
      if (!authUser) {
        setPendingPostAfterAuth(true);
        setActiveTab('login');
        notify('Please log in to post a hustle');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!authUser.emailVerified) {
        setPendingPostAfterAuth(true);
        setActiveTab('verify');
        notify('Verify your email before posting');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMyPosts = () => {
    setProfileInitialSubTab('posts');
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = () => {
    if (pendingPostAfterAuth) {
      setPendingPostAfterAuth(false);
      setActiveTab('post');
    } else {
      setActiveTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignedUp = (user: AuthUser) => {
    setAuthUser(user);
    setProfile({
      name: user.name,
      province: user.province,
      city: user.city,
      town: formatCityProvince(user.city, user.province),
      whatsapp: user.phone,
    });
    setActiveTab('verify');
    notify('Verification email sent');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEmailVerified = () => {
    setAuthUser((prev) => (prev ? { ...prev, emailVerified: true } : prev));
    if (pendingPostAfterAuth) {
      setPendingPostAfterAuth(false);
      setActiveTab('post');
    } else {
      setActiveTab('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setAuthUser(null);
      setPendingPostAfterAuth(false);
      setActiveTab('home');
      setReports(loadReports());
      setBlockedUsers(loadBlockedUsers());
      notify('Logged out');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      notify('Could not log out right now');
    }
  };

  const handleToggleSave = (id: string) => {
    setSavedIdList((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
      saveSavedIds(next);
      notify(exists ? 'Removed from saved' : 'Saved to your profile');
      return next;
    });
  };

  const handleAddPost = async (newPost: HustlePost) => {
    if (!authUser) {
      setPendingPostAfterAuth(true);
      setActiveTab('login');
      return;
    }
    if (!authUser.emailVerified) {
      setPendingPostAfterAuth(true);
      setActiveTab('verify');
      return;
    }

    const saved = await createFirestorePost(newPost);
    setFirestorePosts((prev) => [saved, ...prev]);

    const nextFilter: CityFilter = {
      mode: 'city',
      city: saved.city,
      province: saved.province,
    };
    setCityFilter(nextFilter);
    saveSelectedCity(nextFilter);

    setActiveCategory('All');
    setHomeQuery('');
    setActiveTab('home');
    setSelectedPost(saved);
    notify(`Posted in ${formatCityProvince(saved.city, saved.province)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePost = async (id: string) => {
    const fsTarget = firestorePosts.find((p) => p.id === id);
    if (fsTarget) {
      if (!isPostOwner(fsTarget, authUser)) {
        notify('Only the owner can delete this post');
        return;
      }
      try {
        await deleteFirestorePost(id);
        setFirestorePosts((prev) => prev.filter((p) => p.id !== id));
      } catch {
        notify('Could not delete post. Please try again.');
        return;
      }
    } else {
      const localTarget = legacyLocalPosts.find((p) => p.id === id);
      if (!localTarget || !isPostOwner(localTarget, authUser)) {
        notify('Only the owner can delete this post');
        return;
      }
      const nextLocal = legacyLocalPosts.filter((p) => p.id !== id);
      setLegacyLocalPosts(nextLocal);
      saveUserPosts(nextLocal);
    }

    if (savedIds.has(id)) {
      const nextSaved = savedIdList.filter((item) => item !== id);
      setSavedIdList(nextSaved);
      saveSavedIds(nextSaved);
    }
    notify('Your post was deleted');
  };

  const handleReportScam = async (post: HustlePost, reason: string, note: string) => {
    const newReport: ScamReport = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      postId: post.id,
      postTitle: post.title,
      posterName: post.posterName,
      reason,
      note: note || undefined,
      reportedAt: Date.now(),
    };
    setReports((prev) => {
      const next = [newReport, ...prev];
      if (!authUser) saveReports(next);
      return next;
    });
    if (authUser) {
      try {
        await createFirestoreReport(authUser.uid, newReport);
      } catch {
        // Still acknowledge local report in UI
      }
    }
    notify('Scam report submitted. Thank you for helping keep Zambia safe.');
  };

  const handleBlockUser = async (post: HustlePost) => {
    const key = getPosterKey(post);
    if (!key) return;
    const entry: BlockedUser = {
      key,
      name: post.posterName,
      phoneDisplay: post.whatsapp,
      blockedAt: Date.now(),
    };
    setBlockedUsers((prev) => {
      if (prev.some((u) => u.key === key)) return prev;
      const next = [entry, ...prev];
      if (!authUser) saveBlockedUsers(next);
      return next;
    });
    if (authUser) {
      try {
        await addBlockedUserDoc(authUser.uid, entry);
      } catch {
        // Keep blocked locally if write fails
      }
    }
    notify(`Blocked ${post.posterName}`);
  };

  const handleUnblockUser = async (key: string) => {
    const target = blockedUsers.find((u) => u.key === key);
    setBlockedUsers((prev) => {
      const next = prev.filter((u) => u.key !== key);
      if (!authUser) saveBlockedUsers(next);
      return next;
    });
    if (authUser) {
      try {
        await removeBlockedUserDoc(authUser.uid, key);
      } catch {
        // Ignore transient sync error
      }
    }
    if (target) notify(`Unblocked ${target.name}`);
  };

  const handleSaveProfile = async (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
    if (authUser) {
      try {
        await updateUserProfileDoc(authUser.uid, {
          fullName: nextProfile.name,
          phone: nextProfile.whatsapp,
          province: nextProfile.province,
          city: nextProfile.city,
        });
        setAuthUser((prev) =>
          prev
            ? {
                ...prev,
                name: nextProfile.name,
                phone: nextProfile.whatsapp,
                phoneNormalized: sanitizeWhatsAppNumber(nextProfile.whatsapp),
                province: nextProfile.province,
                city: nextProfile.city,
              }
            : prev
        );
      } catch {
        notify('Saved locally; could not sync profile right now');
        return;
      }
    }
    notify('Profile updated');
  };

  const handleCommitSearch = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const deduped = [
        cleaned,
        ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, 6);
      saveRecentSearches(deduped);
      return deduped;
    });
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    saveRecentSearches([]);
  };

  const handleHomeSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (homeQuery.trim()) {
      handleCommitSearch(homeQuery.trim());
    }
  };

  const isQuickChipActive = (chip: CityFilter) => {
    if (chip.mode === 'all') return cityFilter.mode === 'all';
    return (
      cityFilter.mode === 'city' &&
      cityFilter.city === chip.city &&
      cityFilter.province === chip.province
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F5] text-[#141A16]">
      <TopBar
        activeTab={activeTab}
        authUser={authUser}
        onSelectTab={handleSelectTab}
        onOpenMyPosts={handleOpenMyPosts}
        onLogout={() => void handleLogout()}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            {/* City-First Header, Search & Category Controls */}
            <section className="bg-white border-b border-[#DFE4DF]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCityPickerOpen(true)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#E6F2EC] hover:bg-[#D7EAE0] text-[#0D6B3F] inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6B3F]"
                        aria-label={`Change city. Currently viewing ${activeLocationLabel}`}
                      >
                        <MapPin className="w-4 h-4 text-[#C84B06] shrink-0" strokeWidth={2.4} />
                        <span className="font-display font-bold text-[15px] sm:text-base whitespace-nowrap">
                          {activeLocationLabel}
                        </span>
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenSafetyTerms}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#526057] hover:text-[#0D6B3F] cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0D6B3F]" />
                        Safety tips
                      </button>
                    </div>

                    <h1
                      className="mt-2.5 font-display font-bold text-[22px] sm:text-[26px] leading-tight tracking-tight text-[#141A16]"
                      style={{ textWrap: 'balance' }}
                    >
                      {cityFilter.mode === 'all'
                        ? 'Hustles across all of Zambia'
                        : `Local hustles in ${cityFilter.city}`}
                    </h1>
                  </div>

                  {/* Search Bar */}
                  <form
                    onSubmit={handleHomeSearchSubmit}
                    className="relative w-full md:max-w-md shrink-0"
                  >
                    <Search className="w-[18px] h-[18px] text-[#526057] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={homeQuery}
                      onChange={(e) => setHomeQuery(e.target.value)}
                      placeholder={
                        cityFilter.mode === 'all'
                          ? 'Search jobs, services, items...'
                          : `Search in ${cityFilter.city}...`
                      }
                      aria-label="Search Hustle Board Zambia"
                      className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#6B7970] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
                    />
                    {homeQuery && (
                      <button
                        type="button"
                        onClick={() => setHomeQuery('')}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#526057] hover:bg-[#E7ECE6] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </form>
                </div>

                {/* Quick City Switcher */}
                <div
                  aria-label="Quick city filter"
                  className="mt-3.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                >
                  {QUICK_CITY_CHIPS.map((chip) => {
                    const active = isQuickChipActive(chip.filter);
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleCityChange(chip.filter)}
                        aria-pressed={active}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FDF0E8] text-[#C84B06] ring-1 ring-[#C84B06]/25'
                            : 'bg-transparent text-[#526057] hover:bg-[#F3F5F2] hover:text-[#141A16]'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setCityPickerOpen(true)}
                    className="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-[#0D6B3F] hover:bg-[#E6F2EC] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    More towns…
                  </button>
                </div>

                {/* Category Buttons */}
                <div
                  role="tablist"
                  aria-label="Hustle categories"
                  className="mt-3.5 pt-3 border-t border-[#ECEFE9] flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                >
                  {CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    const count =
                      category === 'All'
                        ? postsInSelectedCity.length
                        : postsInSelectedCity.filter((p) => p.category === category)
                            .length;

                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(category)}
                        className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6B3F] ${
                          isActive
                            ? 'bg-[#0D6B3F] text-white shadow-sm'
                            : 'bg-[#F3F5F2] text-[#3A463E] hover:bg-[#E7ECE6] hover:text-[#141A16]'
                        }`}
                      >
                        <span>{category}</span>
                        <span
                          className={`text-xs tabular-nums ${
                            isActive ? 'text-white/80' : 'text-[#64736A]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Feed Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-16">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-display font-semibold text-lg text-[#141A16]">
                  {activeCategory === 'All'
                    ? activeLocationLabel
                    : `${activeCategory} · ${activeLocationLabel}`}
                </h2>
                <span className="text-xs sm:text-sm font-medium text-[#526057] tabular-nums whitespace-nowrap">
                  {filteredHomePosts.length}{' '}
                  {filteredHomePosts.length === 1 ? 'post' : 'posts'}
                </span>
              </div>

              {filteredHomePosts.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 sm:p-12 text-center shadow-[0_1px_3px_rgba(20,26,22,0.05)] max-w-2xl mx-auto">
                  <div className="w-12 h-12 rounded-2xl bg-[#E6F2EC] text-[#0D6B3F] flex items-center justify-center mx-auto mb-3">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <p className="font-display font-bold text-xl text-[#141A16]">
                    {homeQuery
                      ? `No hustles match "${homeQuery}"`
                      : activeCategory !== 'All'
                        ? `No ${activeCategory.toLowerCase()} in ${activeLocationLabel} yet`
                        : `No hustles posted in ${activeLocationLabel} yet`}
                  </p>
                  <p className="mt-1.5 text-sm text-[#526057]">
                    {cityFilter.mode === 'city'
                      ? `Only posts from ${activeLocationLabel} appear here so your board stays local. Be the first to post or switch to another town.`
                      : 'Try clearing your search or choosing another category.'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {cityFilter.mode === 'city' && (
                      <button
                        type="button"
                        onClick={() => handleSelectTab('post')}
                        className="min-h-[46px] px-5 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                        <span>Post first in {cityFilter.city}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setHomeQuery('');
                        setActiveCategory('All');
                        handleCityChange({ mode: 'all' });
                      }}
                      className="min-h-[46px] px-5 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Browse All Zambia
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                  {filteredHomePosts.map((post) => (
                    <HustleCard
                      key={post.id}
                      post={post}
                      isSaved={savedIds.has(post.id)}
                      onOpen={setSelectedPost}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'search' && (
          <SearchView
            posts={allPosts}
            savedIds={savedIds}
            cityFilter={cityFilter}
            query={searchQuery}
            recentSearches={recentSearches}
            onQueryChange={setSearchQuery}
            onCommitSearch={handleCommitSearch}
            onClearRecent={handleClearRecent}
            onOpenCityPicker={() => setCityPickerOpen(true)}
            onResetCityFilter={() => handleCityChange({ mode: 'all' })}
            onOpenPost={setSelectedPost}
            onToggleSave={handleToggleSave}
          />
        )}

        {activeTab === 'post' && authReady && authUser && authUser.emailVerified && (
          <PostHustleView
            authUser={authUser}
            profile={profile}
            initialProvince={
              cityFilter.mode === 'city' ? cityFilter.province : authUser.province
            }
            initialCity={
              cityFilter.mode === 'city' ? cityFilter.city : authUser.city
            }
            onAddPost={handleAddPost}
            onCancel={() => handleSelectTab('home')}
          />
        )}

        {activeTab === 'login' && (
          <LoginView
            onSuccess={handleAuthSuccess}
            onGoToSignUp={() => {
              setActiveTab('signup');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToVerify={() => {
              setActiveTab('verify');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackHome={() => {
              setPendingPostAfterAuth(false);
              handleSelectTab('home');
            }}
            onNotify={notify}
          />
        )}

        {activeTab === 'signup' && (
          <SignUpView
            onSignedUp={handleSignedUp}
            onGoToLogin={() => {
              setActiveTab('login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSafetyTerms={handleOpenSafetyTerms}
            onBackHome={() => {
              setPendingPostAfterAuth(false);
              handleSelectTab('home');
            }}
          />
        )}

        {activeTab === 'verify' && (
          <VerifyEmailView
            email={authUser?.email || auth.currentUser?.email || ''}
            onVerified={handleEmailVerified}
            onLogout={() => void handleLogout()}
            onBackHome={() => {
              setPendingPostAfterAuth(false);
              handleSelectTab('home');
            }}
            onNotify={notify}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            authUser={authUser}
            profile={profile}
            myPosts={myOwnedPosts}
            savedPosts={savedPosts}
            savedIds={savedIds}
            blockedUsers={blockedUsers}
            initialSubTab={profileInitialSubTab}
            onSaveProfile={(next) => void handleSaveProfile(next)}
            onOpenLogin={() => {
              setPendingPostAfterAuth(false);
              setActiveTab('login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSignUp={() => {
              setPendingPostAfterAuth(false);
              setActiveTab('signup');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenVerify={() => {
              setActiveTab('verify');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLogout={() => void handleLogout()}
            onOpenPost={setSelectedPost}
            onToggleSave={handleToggleSave}
            onDeletePost={(id) => void handleDeletePost(id)}
            onUnblockUser={(key) => void handleUnblockUser(key)}
            onOpenSafetyTerms={handleOpenSafetyTerms}
            onGoToPost={() => handleSelectTab('post')}
            onBrowseHome={() => handleSelectTab('home')}
          />
        )}

        {activeTab === 'safety' && (
          <SafetyTermsView
            onBack={() =>
              handleSelectTab(previousTab === 'safety' ? 'home' : previousTab)
            }
          />
        )}
      </main>

      {/* Quiet desktop footer */}
      <footer className="hidden lg:block border-t border-[#DFE4DF] bg-white">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between text-sm text-[#526057]">
          <span>Hustle Board Zambia</span>
          <div className="flex items-center gap-6">
            <span>All 10 provinces · Jobs · Services · Selling · Gigs</span>
            <button
              type="button"
              onClick={handleOpenSafetyTerms}
              className="font-semibold text-[#0D6B3F] hover:underline cursor-pointer"
            >
              Terms &amp; Safety Tips
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile bottom tab bar */}
      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      {/* Searchable Zambia City Picker */}
      <CityPickerModal
        isOpen={cityPickerOpen}
        value={cityFilter}
        posts={allPosts}
        onClose={() => setCityPickerOpen(false)}
        onSelect={handleCityChange}
      />

      {/* Listing detail sheet / modal */}
      <HustleDetailSheet
        post={selectedPost}
        authUser={authUser}
        isSaved={selectedPost ? savedIds.has(selectedPost.id) : false}
        isReported={selectedPost ? reportedPostIds.has(selectedPost.id) : false}
        onClose={() => setSelectedPost(null)}
        onToggleSave={handleToggleSave}
        onDelete={(id) => void handleDeletePost(id)}
        onReportScam={(post, reason, note) => void handleReportScam(post, reason, note)}
        onBlockUser={(post) => void handleBlockUser(post)}
        onOpenSafetyTips={handleOpenSafetyTerms}
        onNotify={notify}
      />

      {/* Lightweight transient toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-xl bg-[#141A16] text-white text-sm font-medium shadow-lg whitespace-nowrap animate-toast-in pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
