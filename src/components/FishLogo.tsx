interface FishLogoProps {
  className?: string;
}

export function FishLogo({ className = 'w-6 h-4' }: FishLogoProps) {
  return (
    <svg
      viewBox="0 0 36 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Tail fin */}
      <path
        d="M9.5 11L1.8 5.2C1.2 4.75 0.5 5.15 0.5 5.9V16.1C0.5 16.85 1.2 17.25 1.8 16.8L9.5 11Z"
        fill="#0F172A"
      />
      {/* Body */}
      <path
        d="M8.5 11C11.2 5.4 17.5 2.5 24.2 3.3C28.8 3.85 32.6 6.8 35.1 11C32.6 15.2 28.8 18.15 24.2 18.7C17.5 19.5 11.2 16.6 8.5 11Z"
        fill="#0F172A"
      />
      {/* Subtle dorsal fin */}
      <path
        d="M16.5 4.2L20.5 1.2C21.1 0.75 22 1.15 22.1 1.9L22.5 3.6C20.4 3.4 18.4 3.6 16.5 4.2Z"
        fill="#0F172A"
      />
      {/* Eye */}
      <circle cx="27.2" cy="9.2" r="1.7" fill="#FFFFFF" />
      <circle cx="27.5" cy="9.2" r="0.7" fill="#0F172A" />
    </svg>
  );
}
