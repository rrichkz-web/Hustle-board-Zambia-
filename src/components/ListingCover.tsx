import { useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  Home,
  Megaphone,
  Scissors,
  ShoppingBag,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import type { CoverVariant, HustleCategory } from '../types';

interface ListingCoverProps {
  imageUrl?: string;
  coverVariant?: CoverVariant;
  category: HustleCategory;
  title: string;
  location: string;
  className?: string;
  aspectClass?: string;
}

interface CoverConfig {
  bg: string;
  iconBg: string;
  iconColor: string;
  label: string;
}

const COVER_STYLES: Record<CoverVariant, CoverConfig> = {
  driver: {
    bg: 'bg-[#EBF3EE]',
    iconBg: 'bg-white',
    iconColor: 'text-[#0D6B3F]',
    label: 'Copperbelt Route',
  },
  maid: {
    bg: 'bg-[#F5EFEA]',
    iconBg: 'bg-white',
    iconColor: 'text-[#C84B06]',
    label: 'Home Care',
  },
  barber: {
    bg: 'bg-[#EDF0EE]',
    iconBg: 'bg-white',
    iconColor: 'text-[#1E3529]',
    label: 'Mobile Grooming',
  },
  plumber: {
    bg: 'bg-[#EBF3EE]',
    iconBg: 'bg-white',
    iconColor: 'text-[#0D6B3F]',
    label: 'Home Repair',
  },
  flyers: {
    bg: 'bg-[#F5EFEA]',
    iconBg: 'bg-white',
    iconColor: 'text-[#C84B06]',
    label: 'Campus Promo',
  },
  tutor: {
    bg: 'bg-[#EBF3EE]',
    iconBg: 'bg-white',
    iconColor: 'text-[#0D6B3F]',
    label: 'ECZ Grade 12',
  },
};

function CategoryFallbackIcon({ category }: { category: HustleCategory }) {
  switch (category) {
    case 'Jobs':
      return <Briefcase className="w-6 h-6 text-[#0D6B3F]" strokeWidth={1.9} />;
    case 'Services':
      return <Wrench className="w-6 h-6 text-[#0D6B3F]" strokeWidth={1.9} />;
    case 'Selling':
      return <ShoppingBag className="w-6 h-6 text-[#C84B06]" strokeWidth={1.9} />;
    case 'Gigs':
      return <Zap className="w-6 h-6 text-[#C84B06]" strokeWidth={1.9} />;
  }
}

function VariantGlyph({
  variant,
  colorClass,
}: {
  variant: CoverVariant;
  colorClass: string;
}) {
  switch (variant) {
    case 'driver':
      return <Truck className={`w-6 h-6 ${colorClass}`} strokeWidth={1.9} />;
    case 'maid':
      return <Home className={`w-6 h-6 ${colorClass}`} strokeWidth={1.9} />;
    case 'barber':
      return <Scissors className={`w-6 h-6 ${colorClass}`} strokeWidth={1.9} />;
    case 'plumber':
      return <Wrench className={`w-6 h-6 ${colorClass}`} strokeWidth={1.9} />;
    case 'flyers':
      return <Megaphone className={`w-6 h-6 ${colorClass}`} strokeWidth={1.9} />;
    case 'tutor':
      return <GraduationCap className={`w-6 h-6 ${colorClass}`} strokeWidth={1.9} />;
  }
}

export function ListingCover({
  imageUrl,
  coverVariant,
  category,
  title,
  location,
  className = '',
  aspectClass = 'aspect-square sm:aspect-[4/3]',
}: ListingCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#EAECE8] ${className}`}
      >
        <img
          src={imageUrl}
          alt={`${title} in ${location}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (coverVariant && COVER_STYLES[coverVariant]) {
    const style = COVER_STYLES[coverVariant];
    return (
      <div
        className={`relative w-full ${aspectClass} overflow-hidden ${style.bg} border-b border-[#E5EAE6] flex flex-col items-center justify-center p-3 select-none ${className}`}
        role="img"
        aria-label={`${title} — ${category} in ${location}`}
      >
        <div
          className={`w-12 h-12 rounded-2xl ${style.iconBg} shadow-[0_1px_4px_rgba(20,26,22,0.08)] flex items-center justify-center mb-2 transition-transform duration-300 group-hover:scale-105`}
        >
          <VariantGlyph variant={coverVariant} colorClass={style.iconColor} />
        </div>
        <span className="text-[11px] sm:text-xs font-semibold text-[#3A463E] text-center leading-tight">
          {style.label}
        </span>
      </div>
    );
  }

  // Clean light Marketplace-style fallback with a small icon when no photo was uploaded
  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden bg-[#F1F3F0] border-b border-[#E5EAE6] flex flex-col items-center justify-center p-3 select-none ${className}`}
      role="img"
      aria-label={`${title} — ${category} in ${location}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-white shadow-[0_1px_4px_rgba(20,26,22,0.08)] flex items-center justify-center mb-1.5">
        <CategoryFallbackIcon category={category} />
      </div>
      <span className="text-[11px] font-medium text-[#64736A] text-center leading-tight">
        No photo
      </span>
    </div>
  );
}
