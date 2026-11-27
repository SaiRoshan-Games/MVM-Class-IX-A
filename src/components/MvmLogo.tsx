import React from 'react';

interface MvmLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders the Maharishi Vidya Mandir circular seal cleanly cropped
 * to eliminate outer rectangular padding from the original raster file.
 */
export const MvmLogo: React.FC<MvmLogoProps> = ({ size = 'sm', className = '' }) => {
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
  }[size];

  return (
    <div
      className={`relative rounded-full overflow-hidden border-2 border-emerald-400/60 bg-[#e6f5dc] shadow-[0_0_15px_rgba(16,185,129,0.28)] shrink-0 ${sizeClasses} ${className}`}
    >
      <img
        src="/assets/aistudio/MVM_Logo_96b45af2.png"
        alt="Maharishi Vidya Mandir Seal"
        className="w-full h-full object-cover object-center scale-[1.24] pointer-events-none select-none"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
