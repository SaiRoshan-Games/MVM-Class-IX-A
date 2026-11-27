import React from 'react';
import { X, HeartPulse, Sparkles, Star } from 'lucide-react';
import { MvmLogo } from './MvmLogo';
import { SpinningDnaHelix, BotanicalLotusCorner, FloralGarlandBanner } from './BioDecor';

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  appRatingSummary?: { count: number; average: number };
  onOpenAppRating?: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({
  isOpen,
  onClose,
  appRatingSummary,
  onOpenAppRating,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#020E0B]/88 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm max-h-[90vh] overflow-y-auto bg-gradient-to-b from-[#082E24] via-[#06221B] to-[#041813] rounded-3xl p-5 sm:p-6 border border-emerald-400/45 text-center space-y-4 shadow-[0_24px_70px_rgba(0,0,0,0.8)] text-[#F4FBF7]">
        <BotanicalLotusCorner className="absolute -top-8 -left-8 w-32 h-32 opacity-45 pointer-events-none" />
        <BotanicalLotusCorner className="absolute -bottom-8 -right-8 w-36 h-36 opacity-50 pointer-events-none rotate-180" flipX />

        <div className="relative z-10 flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold text-amber-300 tracking-wide">
            Credits
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center w-9 h-9 text-emerald-200/80 hover:text-white rounded-full bg-white/5 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative z-10 flex items-center justify-center gap-3 -mt-1">
          <SpinningDnaHelix compact className="w-8 h-14" />
          <MvmLogo size="md" />
          <SpinningDnaHelix compact className="w-8 h-14" />
        </div>

        <FloralGarlandBanner className="relative z-10 -my-1" />

        <div className="relative z-10 space-y-0.5">
          <h3 className="font-display font-bold text-xl text-white leading-tight">
            Science Expo 9-A Website
          </h3>
          <p className="text-xs text-emerald-100/85">
            Maharishi Vidya Mandir, Pondicherry
          </p>
        </div>

        {/* Clean, Direct Developer Credit Card (No long story) */}
        <div className="relative z-10 p-4 rounded-2xl bg-[#031612]/92 border border-amber-400/45 flex items-center gap-4 text-left shadow-inner">
          <img
            src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
            alt="Sai Roshan.P"
            className="w-20 h-20 rounded-2xl object-cover object-center bg-white border-2 border-amber-300 shrink-0 shadow-[0_0_18px_rgba(251,191,36,0.35)]"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0 space-y-1">
            <p className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
              <Sparkles className="w-3 h-3" />
              <span>Developed By</span>
            </p>
            <p className="font-heading font-extrabold text-base text-white leading-snug">
              Sai Roshan.P
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="font-bold text-emerald-300">IX-A</span>
              <span className="text-emerald-400/50" aria-hidden="true">·</span>
              <span className="font-bold text-amber-200">ASPL</span>
            </div>
            {appRatingSummary && (
              <p className="text-[11px] font-mono text-amber-300 font-bold tabular-nums pt-0.5">
                ★ {appRatingSummary.average.toFixed(1)} ({appRatingSummary.count} {appRatingSummary.count === 1 ? 'rating' : 'ratings'})
              </p>
            )}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-center gap-2 text-xs text-emerald-300 font-medium">
          <HeartPulse className="w-4 h-4 text-rose-400 shrink-0" />
          <span>UN SDG 3 · Good Health &amp; Well-being</span>
        </div>

        <div className="relative z-10 pt-2 border-t border-emerald-400/20 flex items-center gap-2">
          {onOpenAppRating && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAppRating();
              }}
              className="flex-1 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-300 via-rose-300 to-emerald-400 hover:brightness-105 text-xs font-extrabold text-[#031612] transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Star className="w-3.5 h-3.5 fill-[#031612]" />
              <span>Rate Website</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
