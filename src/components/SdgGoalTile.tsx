import React from 'react';
import { UNGoal } from '../data/projectsData';

interface SdgGoalTileProps {
  goal: UNGoal;
  isSelected?: boolean;
  onClick?: () => void;
}

const GoalPictogram: React.FC<{ number: number }> = ({ number }) => {
  switch (number) {
    case 1: // No Poverty - family silhouette
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white">
          <circle cx="13" cy="14" r="3.5" />
          <path d="M8 21c0-2 2-3 5-3s5 1 5 3v10h-2.5v10h-5V31H8V21z" />
          <circle cx="25" cy="19" r="2.8" />
          <path d="M21 24.5c0-1.5 1.5-2.5 4-2.5s4 1 4 2.5V33h-2v8h-4v-8h-2v-8.5z" />
          <circle cx="38" cy="13" r="3.8" />
          <path d="M32 20.5c0-2 2.5-3 6-3s6 1 6 3v11h-2.5v9.5h-7V31.5H32v-11z" />
          <circle cx="51" cy="18" r="3" />
          <path d="M46.5 23.5c0-1.5 2-2.5 4.5-2.5s4.5 1 4.5 2.5V33h-2v8h-5v-8h-2v-9.5z" />
        </svg>
      );
    case 2: // Zero Hunger - steaming bowl
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white stroke-white">
          <path d="M22 14c0-3 3-4 2-7M32 14c0-3 3-4 2-7M42 14c0-3 3-4 2-7" fill="none" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 22h40c0 11-9 19-20 19s-20-8-20-19z" stroke="none" />
          <rect x="22" y="42" width="20" height="3" rx="1.5" stroke="none" />
        </svg>
      );
    case 3: // Good Health - ECG heartbeat + heart
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <path d="M6 27h12l4-10 6 20 7-26 5 16h8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M51 22c-2.2-2.5-6-2-7.5.5-1.5-2.5-5.3-3-7.5-.5-2 2.3-1.5 6 1.5 8.5L43.5 36l6-5.5c3-2.5 3.5-6.2 1.5-8.5z" fill="white" stroke="none" transform="translate(4 -2) scale(0.92)" />
        </svg>
      );
    case 4: // Quality Education - open book + pencil
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white">
          <path d="M10 13l18 5v22l-18-5V13zm38 0l-18 5v22l18-5V13z" opacity="0.95" />
          <rect x="52" y="12" width="4" height="24" rx="1" />
          <path d="M52 37h4l-2 5-2-5z" />
        </svg>
      );
    case 5: // Gender Equality
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <circle cx="30" cy="21" r="10" strokeWidth="3.5" />
          <path d="M30 31v12M24 38h12" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M38 13l8-8M40 5h6v6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M25 19h10M25 23h10" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 6: // Clean Water
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <path d="M20 10h24l-3 28H23L20 10z" strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 18c-3.5 4.8-5.5 7.5-5.5 10a5.5 5.5 0 0 0 11 0c0-2.5-2-5.2-5.5-10z" fill="white" stroke="none" />
          <path d="M32 38v7M27 41l5 4 5-4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 7: // Clean Energy - glowing sun
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <circle cx="32" cy="24" r="9" strokeWidth="3" />
          <path d="M32 19v6" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M32 7v5M32 36v5M15 24h5M44 24h5M20 12l3.5 3.5M40.5 32.5L44 36M44 12l-3.5 3.5M23.5 32.5L20 36" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 8: // Decent Work - growth chart
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white stroke-white">
          <rect x="14" y="28" width="7" height="13" stroke="none" />
          <rect x="25" y="22" width="7" height="19" stroke="none" />
          <rect x="36" y="16" width="7" height="25" stroke="none" />
          <path d="M13 24l12-8 9 4 13-11M42 8h6v6" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 9: // Industry & Innovation - isometric cubes
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <polygon points="32,7 44,14 44,27 32,34 20,27 20,14" strokeWidth="2.5" fill="white" fillOpacity="0.25" />
          <polygon points="20,25 32,32 32,44 20,37" strokeWidth="2.5" fill="white" fillOpacity="0.85" />
          <polygon points="44,25 32,32 32,44 44,37" strokeWidth="2.5" fill="white" fillOpacity="0.5" />
        </svg>
      );
    case 10: // Reduced Inequalities
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white stroke-white">
          <circle cx="32" cy="24" r="11" fill="none" strokeWidth="3" />
          <path d="M26 21h12M26 27h12" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 6l4 5h-8l4-5zM32 42l4-5h-8l4 5zM13 24l5-4v8l-5-4zM51 24l-5-4v8l5-4z" stroke="none" />
        </svg>
      );
    case 11: // Sustainable Cities
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white">
          <rect x="11" y="24" width="9" height="18" />
          <rect x="22" y="12" width="11" height="30" />
          <rect x="35" y="18" width="10" height="24" />
          <rect x="47" y="26" width="7" height="16" />
          <rect x="25" y="16" width="2" height="3" fill="currentColor" opacity="0.3" />
          <rect x="29" y="16" width="2" height="3" fill="currentColor" opacity="0.3" />
          <rect x="25" y="22" width="2" height="3" fill="currentColor" opacity="0.3" />
          <rect x="29" y="22" width="2" height="3" fill="currentColor" opacity="0.3" />
        </svg>
      );
    case 12: // Responsible Consumption - infinity
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <path d="M20 17c-5 0-9 3.5-9 8s4 8 9 8c6 0 10-16 24-16 5 0 9 3.5 9 8s-4 8-9 8c-6 0-10-16-24-16z" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 13: // Climate Action - globe eye
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <path d="M8 24s10-13 24-13 24 13 24 13-10 13-24 13S8 24 8 24z" strokeWidth="3" />
          <circle cx="32" cy="24" r="7" fill="white" stroke="none" />
        </svg>
      );
    case 14: // Life Below Water - fish & waves
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white stroke-white">
          <path d="M12 16c5-3 9 3 14 0s9-3 14 0 9 3 12 0" fill="none" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 30c6-6 18-6 24 0-6 6-18 6-24 0zm24 0l7-5v10l-7-5z" stroke="none" />
        </svg>
      );
    case 15: // Life on Land - tree & birds
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white stroke-white">
          <circle cx="30" cy="20" r="10" stroke="none" />
          <rect x="28" y="28" width="4" height="11" stroke="none" />
          <rect x="14" y="40" width="36" height="3" rx="1.5" stroke="none" />
          <path d="M44 13c2-2 4 0 6-2M48 18c2-1.5 3.5 0 5-1.5" fill="none" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 16: // Peace, Justice - dove & gavel
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-white stroke-white">
          <path d="M22 25c4-7 12-9 19-6 2 4-1 10-7 12-6 2-12 0-12-6z" stroke="none" />
          <path d="M22 25l-7-4 2 7 5-3z" stroke="none" />
          <rect x="18" y="38" width="28" height="3" rx="1.5" stroke="none" />
        </svg>
      );
    case 17: // Partnerships - interlocking rings
    default:
      return (
        <svg viewBox="0 0 64 48" className="w-full h-full fill-none stroke-white">
          <circle cx="32" cy="17" r="7" strokeWidth="2.8" />
          <circle cx="24" cy="26" r="7" strokeWidth="2.8" />
          <circle cx="40" cy="26" r="7" strokeWidth="2.8" />
          <circle cx="32" cy="31" r="7" strokeWidth="2.8" />
        </svg>
      );
  }
};

export const SdgGoalTile: React.FC<SdgGoalTileProps> = ({ goal, isSelected, onClick }) => {
  const isGoal3 = goal.number === 3;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: goal.color }}
      className={`group relative aspect-square rounded-xl p-2.5 sm:p-3 flex flex-col justify-between text-left overflow-hidden transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.03] hover:shadow-xl focus:outline-none ${
        isSelected
          ? 'ring-3 ring-white shadow-[0_0_25px_rgba(255,255,255,0.45)] scale-[1.03]'
          : isGoal3
          ? 'ring-2 ring-emerald-300 shadow-[0_0_20px_rgba(76,159,56,0.5)]'
          : 'ring-1 ring-white/15'
      }`}
    >
      {/* Top Row: Number + Short Condensed Title */}
      <div className="flex items-start gap-1.5 z-10">
        <span className="font-heading font-extrabold text-lg sm:text-2xl leading-none text-white tabular-nums shrink-0">
          {goal.number}
        </span>
        <span className="font-heading font-bold text-[9px] sm:text-[10px] leading-[1.1] text-white uppercase tracking-tight line-clamp-3">
          {goal.shortTitle}
        </span>
      </div>

      {/* Center/Bottom Artwork */}
      <div className="w-full h-[54%] flex items-center justify-center z-10 mt-1">
        {isGoal3 ? (
          <img
            src="/assets/aistudio/sdg3_logo_9ab2d644.png"
            alt="Goal 3: Good Health and Well-being"
            className="w-full h-full object-contain rounded-md scale-125"
            referrerPolicy="no-referrer"
          />
        ) : (
          <GoalPictogram number={goal.number} />
        )}
      </div>

      {/* Subtle highlight indicator on Goal 3 */}
      {isGoal3 && (
        <span className="absolute bottom-1 right-1.5 text-[9px] font-mono font-bold bg-black/45 text-emerald-200 px-1.5 py-0.5 rounded">
          9-A
        </span>
      )}
    </button>
  );
};

export const SdgWheelSvg: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => {
  const colors = [
    '#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2',
    '#FCC30B', '#A21942', '#FD6925', '#DD1367', '#FD9D24', '#BF8B2E',
    '#3F7E44', '#0A97D9', '#56C02B', '#00689D', '#19486A'
  ];
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const segLen = circumference / 17;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-label="UN SDG 17-Goal Wheel">
      {colors.map((color, idx) => {
        const rotateDeg = (idx * 360) / 17 - 90;
        return (
          <circle
            key={idx}
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="18"
            strokeDasharray={`${segLen - 1.5} ${circumference}`}
            transform={`rotate(${rotateDeg} 50 50)`}
          />
        );
      })}
    </svg>
  );
};
