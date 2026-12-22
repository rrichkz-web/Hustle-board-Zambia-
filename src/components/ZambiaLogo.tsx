interface ZambiaLogoProps {
  compact?: boolean;
}

export function ZambiaLogo({ compact = false }: ZambiaLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Rounded hustle board tile */}
        <rect width="40" height="40" rx="10" fill="#0D6B3F" />
        {/* Subtle inner board frame */}
        <rect
          x="3"
          y="3"
          width="34"
          height="34"
          rx="7.5"
          stroke="#FFFFFF"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        {/* Stylized recognizable Zambia map silhouette with Pedicle notch */}
        <path
          d="M11 11.5L19.5 10.5L23.5 14.5L27 11L32.5 13L31.5 18.5L27.5 23.5L21 26L18.5 30.5L13 29.5L11.5 25L8 22.5L9 16.5L11 11.5Z"
          fill="#FFFFFF"
        />
        {/* Hustle board accent grid pin inside Zambia */}
        <path
          d="M21 15.5C18.8 15.5 17 17.2 17 19.3C17 22.1 21 25.5 21 25.5C21 25.5 25 22.1 25 19.3C25 17.2 23.2 15.5 21 15.5Z"
          fill="#E8630A"
        />
        <circle cx="21" cy="19.2" r="1.7" fill="#FFFFFF" />
      </svg>
      <span className="font-display font-bold tracking-tight text-[#141A16] whitespace-nowrap leading-none text-[17px] sm:text-[18px]">
        Hustle Board{' '}
        <span className="text-[#C84B06]">Zambia</span>
      </span>
    </span>
  );
}
