import { useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import type { HustlePost } from '../types';
import { formatKwachaPrice, formatPostLocation } from '../utils/storage';
import { ListingCover } from './ListingCover';

interface HustleCardProps {
  post: HustlePost;
  isSaved: boolean;
  canDelete?: boolean;
  onOpen: (post: HustlePost) => void;
  onToggleSave: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function HustleCard({
  post,
  isSaved,
  canDelete = false,
  onOpen,
  onToggleSave,
  onDelete,
}: HustleCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const priceLabel = formatKwachaPrice(post.price, post.priceUnit);
  const locationLabel = formatPostLocation(post);

  return (
    <article className="group relative flex flex-col h-full bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-[#E5EAE6] hover:border-[#CFD8D0] hover:shadow-[0_6px_18px_rgba(20,26,22,0.08)] transition-all duration-200 ease-out">
      {/* Main clickable card surface */}
      <button
        type="button"
        onClick={() => onOpen(post)}
        className="flex flex-col flex-1 w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0D6B3F]"
      >
        {/* 1. Photo on top */}
        <ListingCover
          imageUrl={post.imageUrl}
          coverVariant={post.coverVariant}
          category={post.category}
          title={post.title}
          location={locationLabel}
          aspectClass="aspect-[4/3]"
        />

        {/* 2. Title -> 3. Bold green price -> 4. Location */}
        <div className="flex flex-col flex-1 p-2.5 sm:p-3.5 gap-1">
          <h3 className="font-display font-semibold text-[13.5px] sm:text-[15px] leading-snug text-[#141A16] line-clamp-2">
            {post.title}
          </h3>

          <span className="font-display font-bold text-[15px] sm:text-[17px] leading-tight text-[#0D6B3F] tabular-nums tracking-tight whitespace-nowrap">
            {priceLabel}
          </span>

          <div className="mt-auto pt-1 flex items-center gap-1 text-[11.5px] sm:text-xs text-[#526057] min-w-0">
            <span className="truncate">{locationLabel}</span>
          </div>
        </div>
      </button>

      {/* Owner-only delete action bar on My Posts */}
      {canDelete && onDelete && (
        <div className="px-2.5 pb-2.5 sm:px-3.5 sm:pb-3 pt-1.5 border-t border-[#ECEFE9]">
          {confirmingDelete ? (
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmingDelete(false);
                }}
                className="flex-1 min-h-[34px] rounded-lg bg-[#F3F5F2] text-[#141A16] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(post.id);
                }}
                className="flex-1 min-h-[34px] rounded-lg bg-[#B42318] hover:bg-[#912018] text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmingDelete(true);
              }}
              className="w-full min-h-[34px] rounded-lg bg-[#FEF3F2] hover:bg-[#FEE4E2] text-[#B42318] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Post</span>
            </button>
          )}
        </div>
      )}

      {/* Compact bookmark toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleSave(post.id);
        }}
        aria-label={isSaved ? `Remove ${post.title} from saved` : `Save ${post.title}`}
        aria-pressed={isSaved}
        className={`absolute top-2 right-2 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6B3F] ${
          isSaved
            ? 'bg-[#C84B06] text-white shadow-sm'
            : 'bg-black/35 text-white hover:bg-black/55'
        }`}
      >
        <Bookmark
          className="w-4 h-4"
          fill={isSaved ? 'currentColor' : 'none'}
          strokeWidth={2}
        />
      </button>
    </article>
  );
}
