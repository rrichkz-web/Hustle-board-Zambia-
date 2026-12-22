import { useEffect, useState } from 'react';
import {
  Ban,
  Bookmark,
  Check,
  Flag,
  MapPin,
  MessageCircle,
  Share2,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { AuthUser, HustlePost } from '../types';
import {
  buildWhatsAppUrl,
  formatKwachaPrice,
  formatPostLocation,
  formatRelativeTime,
  isPostOwner,
} from '../utils/storage';
import { ListingCover } from './ListingCover';
import { ReportScamModal, WhatsAppSafetyModal } from './SecurityModals';

interface HustleDetailSheetProps {
  post: HustlePost | null;
  authUser: AuthUser | null;
  isSaved: boolean;
  isReported: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onDelete: (id: string) => void;
  onReportScam: (post: HustlePost, reason: string, note: string) => void;
  onBlockUser: (post: HustlePost) => void;
  onOpenSafetyTips: () => void;
  onNotify: (msg: string) => void;
}

export function HustleDetailSheet({
  post,
  authUser,
  isSaved,
  isReported,
  onClose,
  onToggleSave,
  onDelete,
  onReportScam,
  onBlockUser,
  onOpenSafetyTips,
  onNotify,
}: HustleDetailSheetProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [showSafetyWarning, setShowSafetyWarning] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setConfirmBlock(false);
    setShowSafetyWarning(false);
    setShowReportModal(false);
    setCopied(false);
  }, [post?.id]);

  useEffect(() => {
    if (!post) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showSafetyWarning && !showReportModal) {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [post, showSafetyWarning, showReportModal, onClose]);

  if (!post) return null;

  const priceLabel = formatKwachaPrice(post.price, post.priceUnit);
  const whatsappUrl = buildWhatsAppUrl(post);
  const relativeTime = formatRelativeTime(post.createdAtMs, post.postedAt);
  const locationLabel = formatPostLocation(post);
  const ownerCanDelete = isPostOwner(post, authUser);

  const handleShare = async () => {
    const summary = `${post.title} — ${priceLabel} (${locationLabel}) on Hustle Board Zambia`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary);
      }
      setCopied(true);
      onNotify('Listing details copied');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Copy unavailable on this device');
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/50 backdrop-blur-[2px] animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-sheet-title"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-4xl max-h-[92dvh] lg:max-h-[86vh] bg-white rounded-t-3xl lg:rounded-3xl overflow-hidden flex flex-col lg:grid lg:grid-cols-[1.08fr_1fr] shadow-2xl animate-sheet-up"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile grab handle */}
          <div className="lg:hidden absolute top-2 left-1/2 -translate-x-1/2 z-20 w-10 h-1.5 rounded-full bg-white/80 shadow-sm pointer-events-none" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close listing details"
            className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#141A16] shadow-md flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6B3F]"
          >
            <X className="w-5 h-5" strokeWidth={2.2} />
          </button>

          {/* Left media column */}
          <div className="relative shrink-0 lg:h-full bg-[#EAECE8] overflow-hidden">
            <ListingCover
              imageUrl={post.imageUrl}
              coverVariant={post.coverVariant}
              category={post.category}
              title={post.title}
              location={locationLabel}
              aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto"
            />
          </div>

          {/* Right scrollable content + sticky action footer */}
          <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* Unboxed metadata row */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
                <span
                  className={
                    post.category === 'Selling' || post.category === 'Gigs'
                      ? 'text-[#C84B06]'
                      : 'text-[#0D6B3F]'
                  }
                >
                  {post.category}
                </span>
                <span className="text-[#8A978E]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#526057] font-medium">{relativeTime}</span>
                {ownerCanDelete && (
                  <>
                    <span className="text-[#8A978E]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#0D6B3F]">Your post</span>
                  </>
                )}
              </div>

              <h2
                id="detail-sheet-title"
                className="mt-2 font-display font-bold text-2xl leading-tight text-[#141A16] pr-8"
                style={{ textWrap: 'balance' }}
              >
                {post.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 border-b border-[#DFE4DF]">
                <span className="font-display font-bold text-2xl text-[#0D6B3F] tabular-nums tracking-tight">
                  {priceLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm text-[#526057] font-medium">
                  <MapPin className="w-4 h-4 text-[#C84B06] shrink-0" />
                  {locationLabel}
                  {post.area ? ` · ${post.area}` : ''}
                </span>
              </div>

              {/* Description */}
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-[#141A16]">Details</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#3A463E]">
                  {post.description}
                </p>
              </div>

              {/* Key points */}
              {post.highlights.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {post.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#3A463E]"
                    >
                      <span
                        className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C84B06] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Poster info */}
              <div className="mt-5 pt-4 border-t border-[#ECEFE9] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#E6F2EC] text-[#0D6B3F] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141A16] truncate">
                      {post.posterName}
                    </p>
                    <p className="text-xs text-[#526057] tabular-nums">
                      WhatsApp: {post.whatsapp}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleSave(post.id)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Save listing'}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#FDF0E8] text-[#C84B06]'
                        : 'bg-[#F3F5F2] text-[#526057] hover:text-[#141A16]'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share listing"
                    className="w-10 h-10 rounded-xl bg-[#F3F5F2] text-[#526057] hover:text-[#141A16] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-[#0D6B3F]" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Safety Actions: Report Scam & Block User */}
              <div className="mt-4 pt-4 border-t border-[#ECEFE9] space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(true)}
                    disabled={isReported}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      isReported
                        ? 'bg-[#F3F5F2] text-[#64736A] cursor-default'
                        : 'bg-[#FEF3F2] hover:bg-[#FEE4E2] text-[#B42318] cursor-pointer'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{isReported ? 'Scam Reported' : 'Report Scam'}</span>
                  </button>

                  {!ownerCanDelete && !confirmBlock && (
                    <button
                      type="button"
                      onClick={() => setConfirmBlock(true)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#3A463E] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Block User</span>
                    </button>
                  )}
                </div>

                {!ownerCanDelete && confirmBlock && (
                  <div className="p-3 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#141A16]">
                      Block <span className="font-semibold">{post.posterName}</span> and hide all their posts?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmBlock(false)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#DFE4DF] text-xs font-semibold text-[#141A16] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onBlockUser(post);
                          setConfirmBlock(false);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#141A16] text-white text-xs font-semibold cursor-pointer"
                      >
                        Block
                      </button>
                    </div>
                  </div>
                )}

                {/* Owner-only Delete Post */}
                {ownerCanDelete && (
                  <div className="pt-2">
                    {confirmDelete ? (
                      <div className="p-3 rounded-xl bg-[#FEF3F2] flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#B42318]">
                          Delete your post permanently?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white text-[#141A16] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(post.id);
                              onClose();
                            }}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B42318] text-white cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B42318] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete my post
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sticky WhatsApp CTA bar (triggers safety warning popup first) */}
            <div className="shrink-0 p-4 sm:px-6 bg-white border-t border-[#DFE4DF] pb-safe">
              <button
                type="button"
                onClick={() => setShowSafetyWarning(true)}
                className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] active:scale-[0.99] text-white font-semibold text-[15px] flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D6B3F]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                <span>Chat on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Safety warning popup before opening WhatsApp */}
      <WhatsAppSafetyModal
        isOpen={showSafetyWarning}
        posterName={post.posterName}
        whatsappUrl={whatsappUrl}
        onClose={() => setShowSafetyWarning(false)}
        onOpenSafetyTips={() => {
          setShowSafetyWarning(false);
          onClose();
          onOpenSafetyTips();
        }}
      />

      {/* Report Scam modal */}
      <ReportScamModal
        isOpen={showReportModal}
        postTitle={post.title}
        onClose={() => setShowReportModal(false)}
        onSubmitReport={(reason, note) => onReportScam(post, reason, note)}
      />
    </>
  );
}
