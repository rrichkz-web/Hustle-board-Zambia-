import { LogOut, Plus } from 'lucide-react';
import type { AuthUser, NavTab } from '../types';
import { ZambiaLogo } from './ZambiaLogo';

interface TopBarProps {
  activeTab: NavTab;
  authUser: AuthUser | null;
  onSelectTab: (tab: NavTab) => void;
  onOpenMyPosts: () => void;
  onLogout: () => void;
}

export function TopBar({
  activeTab,
  authUser,
  onSelectTab,
  onOpenMyPosts,
  onLogout,
}: TopBarProps) {
  const firstName = authUser?.name ? authUser.name.split(' ')[0] : '';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DFE4DF]">
      <div className="max-w-7xl mx-auto h-14 lg:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center min-h-[44px] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6B3F] rounded-lg cursor-pointer"
          aria-label="Hustle Board Zambia home"
        >
          <ZambiaLogo compact />
        </button>

        {/* Zone 2: Desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#526057]"
        >
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'home'
                ? 'text-[#0D6B3F] border-[#0D6B3F] font-semibold'
                : 'border-transparent hover:text-[#141A16]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('search')}
            className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'search'
                ? 'text-[#0D6B3F] border-[#0D6B3F] font-semibold'
                : 'border-transparent hover:text-[#141A16]'
            }`}
          >
            Search
          </button>
          {authUser ? (
            <>
              <button
                type="button"
                onClick={onOpenMyPosts}
                className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'profile'
                    ? 'text-[#0D6B3F] border-[#0D6B3F] font-semibold'
                    : 'border-transparent hover:text-[#141A16]'
                }`}
              >
                My Posts
              </button>
              <span
                className="text-[#141A16] font-semibold whitespace-nowrap max-w-[160px] truncate"
                title={authUser.name}
              >
                {authUser.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 text-[#B42318] hover:underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab('login')}
              className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'login' || activeTab === 'signup'
                  ? 'text-[#0D6B3F] border-[#0D6B3F] font-semibold'
                  : 'border-transparent hover:text-[#141A16]'
              }`}
            >
              Log In
            </button>
          )}
        </nav>

        {/* Zone 3: Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          {!authUser && (
            <button
              type="button"
              onClick={() => onSelectTab('login')}
              className="lg:hidden min-h-[38px] px-3 rounded-xl bg-[#F3F5F2] text-[#141A16] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Log In
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('post')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] lg:min-h-[40px] px-3 sm:px-4 py-2 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C84B06]"
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            <span>Post</span>
          </button>
        </div>
      </div>

      {/* Compact mobile signed-in account strip showing user name, My Posts, and Logout */}
      {authUser && (
        <div className="lg:hidden border-t border-[#ECEFE9] bg-[#F6F7F5] px-4 h-9 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#141A16] truncate">
            {firstName || authUser.name}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenMyPosts}
              className="font-semibold text-[#0D6B3F] whitespace-nowrap cursor-pointer"
            >
              My Posts
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="font-semibold text-[#B42318] whitespace-nowrap cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
