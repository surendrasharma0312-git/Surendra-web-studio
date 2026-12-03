interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 34, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="14" className="fill-[#0F0E17] dark:fill-[#11111B]" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="12.5"
        stroke="#8B5CF6"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      <path
        d="M27 19H18.5C15.4624 19 13 21.4624 13 24.5C13 27.5376 15.4624 30 18.5 30H24.5C27.5376 30 30 32.4624 30 35.5C30 38.5376 27.5376 41 24.5 41H14"
        stroke="#F5F3FF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50 23H41.5C38.4624 23 36 25.4624 36 28.5C36 31.5376 38.4624 34 41.5 34H47.5C50.5376 34 53 36.4624 53 39.5C53 42.5376 50.5376 45 47.5 45H37"
        stroke="#A78BFA"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
