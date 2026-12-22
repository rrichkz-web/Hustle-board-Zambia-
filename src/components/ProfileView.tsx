import { useEffect, useState } from 'react';
import {
  Ban,
  Bookmark,
  Check,
  ChevronRight,
  LogIn,
  LogOut,
  MailCheck,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  ZAMBIA_PROVINCES,
  formatCityProvince,
  getCitiesByProvince,
} from '../data/zambiaLocations';
import type { AuthUser, BlockedUser, HustlePost, UserProfile } from '../types';
import { isPostOwner } from '../utils/storage';
import { HustleCard } from './HustleCard';

interface ProfileViewProps {
  authUser: AuthUser | null;
  profile: UserProfile;
  myPosts: HustlePost[];
  savedPosts: HustlePost[];
  savedIds: Set<string>;
  blockedUsers: BlockedUser[];
  initialSubTab?: 'posts' | 'saved' | 'blocked';
  onSaveProfile: (profile: UserProfile) => void;
  onOpenLogin: () => void;
  onOpenSignUp: () => void;
  onOpenVerify: () => void;
  onLogout: () => void;
  onOpenPost: (post: HustlePost) => void;
  onToggleSave: (id: string) => void;
  onDeletePost: (id: string) => void;
  onUnblockUser: (key: string) => void;
  onOpenSafetyTerms: () => void;
  onGoToPost: () => void;
  onBrowseHome: () => void;
}

export function ProfileView({
  authUser,
  profile,
  myPosts,
  savedPosts,
  savedIds,
  blockedUsers,
  initialSubTab = 'posts',
  onSaveProfile,
  onOpenLogin,
  onOpenSignUp,
  onOpenVerify,
  onLogout,
  onOpenPost,
  onToggleSave,
  onDeletePost,
  onUnblockUser,
  onOpenSafetyTerms,
  onGoToPost,
  onBrowseHome,
}: ProfileViewProps) {
  const [subTab, setSubTab] = useState<'posts' | 'saved' | 'blocked'>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(authUser?.name || profile.name);
  const [province, setProvince] = useState(authUser?.province || profile.province);
  const [city, setCity] = useState(authUser?.city || profile.city);
  const [whatsapp, setWhatsapp] = useState(authUser?.phone || profile.whatsapp);

  const provinceCities = getCitiesByProvince(province);
  const displayName = authUser ? authUser.name : 'Guest Browser';
  const displaySub = authUser ? authUser.email : 'Not signed in';
  const displayLocation = authUser
    ? formatCityProvince(authUser.city, authUser.province)
    : formatCityProvince(profile.city, profile.province);

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    const cities = getCitiesByProvince(nextProvince);
    setCity(cities[0] ?? '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeProvince = province || 'Lusaka';
    const safeCity = city || getCitiesByProvince(safeProvince)[0] || 'Lusaka';
    onSaveProfile({
      name: name.trim() || authUser?.name || 'Local Hustler',
      province: safeProvince,
      city: safeCity,
      town: formatCityProvince(safeCity, safeProvince),
      whatsapp: whatsapp.trim() || authUser?.phone || '+260 97 000 0000',
    });
    setEditing(false);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-16">
      {/* Unverified email notice */}
      {authUser && !authUser.emailVerified && (
        <div className="mb-4 rounded-2xl bg-[#FDF0E8] border border-[#F3C8A9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <MailCheck className="w-5 h-5 text-[#C84B06] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-[#9E3804]">
                Verify your email to unlock posting
              </p>
              <p className="text-xs text-[#6E2D09] mt-0.5">
                Check {authUser.email} to confirm your account.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenVerify}
            className="min-h-[40px] px-4 rounded-xl bg-[#C84B06] text-white text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            Verify Email
          </button>
        </div>
      )}

      {/* Profile summary card */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(20,26,22,0.06)]">
        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-4 max-w-xl">
            <h1 className="font-display font-bold text-xl text-[#141A16]">
              Edit Profile
            </h1>
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-[#526057] mb-1"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-sm focus:outline-none focus:border-[#0D6B3F]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="profile-province"
                  className="block text-xs font-semibold text-[#526057] mb-1"
                >
                  Province
                </label>
                <select
                  id="profile-province"
                  value={province}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-sm focus:outline-none focus:border-[#0D6B3F]"
                >
                  {ZAMBIA_PROVINCES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="profile-city"
                  className="block text-xs font-semibold text-[#526057] mb-1"
                >
                  City / Town
                </label>
                <select
                  id="profile-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-sm focus:outline-none focus:border-[#0D6B3F]"
                >
                  {provinceCities.map((c) => (
                    <option key={`${province}-${c}`} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-wa"
                className="block text-xs font-semibold text-[#526057] mb-1"
              >
                WhatsApp Number
              </label>
              <input
                id="profile-wa"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-sm tabular-nums focus:outline-none focus:border-[#0D6B3F]"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-[#0D6B3F] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setName(authUser?.name || profile.name);
                  setProvince(authUser?.province || profile.province);
                  setCity(authUser?.city || profile.city);
                  setWhatsapp(authUser?.phone || profile.whatsapp);
                  setEditing(false);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-[#F3F5F2] text-[#141A16] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div
                className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center shrink-0 ${
                  authUser ? 'bg-[#0D6B3F]' : 'bg-[#64736A]'
                }`}
              >
                <User className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-bold text-xl sm:text-2xl text-[#141A16] truncate">
                  {displayName}
                </h1>
                <p className="text-xs sm:text-sm text-[#526057] truncate">
                  {displaySub}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#526057]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C84B06]" />
                    {displayLocation}
                  </span>
                  {authUser && (
                    <>
                      <span className="text-[#8A978E]" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={
                          authUser.emailVerified
                            ? 'text-[#0D6B3F] font-semibold'
                            : 'text-[#C84B06] font-semibold'
                        }
                      >
                        {authUser.emailVerified ? 'Verified email' : 'Unverified'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {authUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setName(authUser.name);
                      setProvince(authUser.province);
                      setCity(authUser.city);
                      setWhatsapp(authUser.phone);
                      setEditing(true);
                    }}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#141A16] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#FEF3F2] hover:bg-[#FEE4E2] text-[#B42318] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="min-h-[42px] px-4 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-4 h-4" />
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSignUp}
                    className="min-h-[42px] px-4 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Quick stats row */}
        <div className="mt-5 pt-4 border-t border-[#ECEFE9] grid grid-cols-3 gap-4 max-w-md">
          <div>
            <p className="text-xs font-medium text-[#64736A]">My Posts</p>
            <p className="mt-0.5 font-display font-bold text-2xl text-[#141A16] tabular-nums">
              {myPosts.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#64736A]">Saved</p>
            <p className="mt-0.5 font-display font-bold text-2xl text-[#C84B06] tabular-nums">
              {savedPosts.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#64736A]">Blocked</p>
            <p className="mt-0.5 font-display font-bold text-2xl text-[#526057] tabular-nums">
              {blockedUsers.length}
            </p>
          </div>
        </div>
      </div>

      {/* Terms & Safety Tips row */}
      <button
        type="button"
        onClick={onOpenSafetyTerms}
        className="mt-4 w-full bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(20,26,22,0.05)] hover:shadow-[0_4px_12px_rgba(20,26,22,0.07)] flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
      >
        <span className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[#E6F2EC] text-[#0D6B3F] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-display font-semibold text-[15px] text-[#141A16]">
              Terms &amp; Safety Tips
            </span>
            <span className="block text-xs text-[#526057] truncate">
              Never send money before meeting · Learn how to trade safely
            </span>
          </span>
        </span>
        <ChevronRight className="w-5 h-5 text-[#64736A] shrink-0" />
      </button>

      {/* Sub tabs */}
      <div className="mt-6 flex items-center gap-2 border-b border-[#DFE4DF] overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setSubTab('posts')}
          className={`min-h-[44px] px-4 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'posts'
              ? 'border-[#0D6B3F] text-[#0D6B3F]'
              : 'border-transparent text-[#526057] hover:text-[#141A16]'
          }`}
        >
          My Posts ({myPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('saved')}
          className={`min-h-[44px] px-4 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'saved'
              ? 'border-[#C84B06] text-[#C84B06]'
              : 'border-transparent text-[#526057] hover:text-[#141A16]'
          }`}
        >
          Saved ({savedPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('blocked')}
          className={`min-h-[44px] px-4 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            subTab === 'blocked'
              ? 'border-[#141A16] text-[#141A16]'
              : 'border-transparent text-[#526057] hover:text-[#141A16]'
          }`}
        >
          Blocked ({blockedUsers.length})
        </button>
      </div>

      {/* Tab content */}
      <div className="mt-5">
        {subTab === 'posts' && (
          !authUser ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(20,26,22,0.05)]">
              <p className="font-display font-semibold text-lg text-[#141A16]">
                Log in to manage your posts
              </p>
              <p className="mt-1 text-sm text-[#526057]">
                Browsing is free. Log in or sign up to post and delete your own listings.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="min-h-[46px] px-5 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] text-white text-sm font-semibold cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={onOpenSignUp}
                  className="min-h-[46px] px-5 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] text-white text-sm font-semibold cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            </div>
          ) : myPosts.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(20,26,22,0.05)]">
              <p className="font-display font-semibold text-lg text-[#141A16]">
                You haven&apos;t posted a hustle yet
              </p>
              <p className="mt-1 text-sm text-[#526057]">
                Share a job, service, item for sale, or part-time gig across Zambia.
              </p>
              <button
                type="button"
                onClick={onGoToPost}
                className="mt-5 min-h-[46px] px-5 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                Post a Hustle
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
              {myPosts.map((post) => (
                <HustleCard
                  key={post.id}
                  post={post}
                  isSaved={savedIds.has(post.id)}
                  canDelete={isPostOwner(post, authUser)}
                  onOpen={onOpenPost}
                  onToggleSave={onToggleSave}
                  onDelete={onDeletePost}
                />
              ))}
            </div>
          )
        )}

        {subTab === 'saved' && (
          savedPosts.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(20,26,22,0.05)]">
              <Bookmark className="w-8 h-8 text-[#C84B06] mx-auto mb-2" strokeWidth={1.75} />
              <p className="font-display font-semibold text-lg text-[#141A16]">
                No saved hustles yet
              </p>
              <p className="mt-1 text-sm text-[#526057]">
                Tap the bookmark icon on any listing to keep it handy here.
              </p>
              <button
                type="button"
                onClick={onBrowseHome}
                className="mt-5 min-h-[46px] px-5 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Browse Hustles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
              {savedPosts.map((post) => (
                <HustleCard
                  key={post.id}
                  post={post}
                  isSaved={savedIds.has(post.id)}
                  onOpen={onOpenPost}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>
          )
        )}

        {subTab === 'blocked' && (
          blockedUsers.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-[0_1px_3px_rgba(20,26,22,0.05)]">
              <Ban className="w-8 h-8 text-[#64736A] mx-auto mb-2" strokeWidth={1.75} />
              <p className="font-display font-semibold text-lg text-[#141A16]">
                No blocked users
              </p>
              <p className="mt-1 text-sm text-[#526057]">
                Anyone you block from a listing will appear here so you can manage or unblock them.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl divide-y divide-[#ECEFE9] shadow-[0_1px_3px_rgba(20,26,22,0.05)] overflow-hidden">
              {blockedUsers.map((user) => (
                <div
                  key={user.key}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141A16] truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-[#526057] tabular-nums">
                      {user.phoneDisplay}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnblockUser(user.key)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#141A16] text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </section>
  );
}
