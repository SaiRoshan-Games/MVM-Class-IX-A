import React from 'react';

interface GeminiLogoProps {
  className?: string;
  size?: number;
  withGlow?: boolean;
}

/**
 * Official-style 4-point Gemini sparkle brand icon with multi-stop iridescent gradient.
 */
export const GeminiLogo: React.FC<GeminiLogoProps> = ({
  className = '',
  size = 20,
  withGlow = false,
}) => {
  const gradId = React.useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${withGlow ? 'drop-shadow-[0_0_8px_rgba(96,165,250,0.65)]' : ''} ${className}`}
      aria-label="Google Gemini Logo"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="38%" stopColor="#60A5FA" />
          <stop offset="70%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <path
        d="M14 1.5C14.42 8.15 19.85 13.58 26.5 14C19.85 14.42 14.42 19.85 14 26.5C13.58 19.85 8.15 14.42 1.5 14C8.15 13.58 13.58 8.15 14 1.5Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
};
