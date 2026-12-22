import { Home, PlusCircle, Search, User } from 'lucide-react';
import type { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'post', label: 'Post', icon: PlusCircle },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DFE4DF] pb-safe"
    >
      <div className="grid grid-cols-4 items-center h-16 max-w-2xl mx-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          const isPost = id === 'post';

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0D6B3F]"
            >
              <Icon
                className={`w-[22px] h-[22px] transition-colors ${
                  isPost
                    ? isActive
                      ? 'text-[#C84B06]'
                      : 'text-[#C84B06]/90'
                    : isActive
                      ? 'text-[#0D6B3F]'
                      : 'text-[#526057]'
                }`}
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span
                className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${
                  isActive
                    ? isPost
                      ? 'font-bold text-[#C84B06]'
                      : 'font-bold text-[#0D6B3F]'
                    : 'font-medium text-[#526057]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
