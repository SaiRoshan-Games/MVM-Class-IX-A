import React from 'react';
import { Star, MessageSquareQuote, CheckCircle2 } from 'lucide-react';
import { AppRatingRecord, getOrCreateDeviceId } from '../hooks/useExhibitionData';
import { BotanicalBouquetAccent, FloralRibbonAccent } from './BioDecor';

interface WebsiteRatingCardProps {
  appRatings: AppRatingRecord[];
  appRatingSummary: { count: number; average: number };
  onOpenAppRating: () => void;
  compact?: boolean;
}

export const WebsiteRatingCard: React.FC<WebsiteRatingCardProps> = ({
  appRatings,
  appRatingSummary,
  onOpenAppRating,
  compact = false,
}) => {
  const deviceId = getOrCreateDeviceId();
  const myAppRating = appRatings.find((r) => r.deviceId === deviceId);
  const recentQuotes = appRatings.filter((r) => Boolean(r.feedback?.trim())).slice(0, compact ? 2 : 3);

  return (
    <section className="conservatory-card rounded-3xl p-4 sm:p-6 relative overflow-hidden border border-amber-300/45 bg-gradient-to-br from-[#082E25] via-[#06221D] to-[#132234] space-y-4">
      <BotanicalBouquetAccent className="absolute -top-3 -left-3 w-24 h-24 opacity-55 pointer-events-none" />
      <BotanicalBouquetAccent flipX className="absolute -bottom-3 -right-3 w-24 h-24 opacity-55 pointer-events-none rotate-180" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="relative shrink-0">
            <img
              src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
              alt="Sai Roshan.P"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-center bg-white border-2 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)]"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <FloralRibbonAccent className="w-10 h-3.5" />
              <span className="text-[11px] font-mono font-bold tracking-wide text-amber-300">
                Website Rating &amp; Feedback
              </span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
              Science Expo 9-A Website
            </h3>
            <p className="text-xs sm:text-sm font-heading font-semibold text-emerald-200">
              Created By Sai Roshan.P
            </p>

            {/* Clean unboxed typographic metadata separating IX-A and ASPL cleanly */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs">
              <span className="font-mono font-bold text-emerald-300">IX-A</span>
              <span className="text-emerald-300/50" aria-hidden="true">·</span>
              <span className="font-mono font-bold text-amber-200">ASPL</span>
              <span className="text-emerald-300/50" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono font-extrabold text-amber-300 tabular-nums">
                <Star className={`w-3.5 h-3.5 ${appRatingSummary.count > 0 ? 'fill-amber-400 text-amber-400' : 'text-emerald-200/50'}`} />
                <span>
                  {appRatingSummary.count > 0
                    ? `${appRatingSummary.average.toFixed(1)} (${appRatingSummary.count} ${appRatingSummary.count === 1 ? 'rating' : 'ratings'})`
                    : 'Be the first to rate'}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0">
          {myAppRating ? (
            <div className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-2xl bg-emerald-400/15 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>You Rated ★ {myAppRating.stars}/5</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAppRating}
              className="w-full sm:w-auto px-5 py-3 min-h-[46px] rounded-2xl bg-gradient-to-r from-amber-300 via-rose-300 to-emerald-400 hover:brightness-105 text-[#031612] font-heading font-extrabold text-xs sm:text-sm shadow-[0_10px_24px_rgba(251,191,36,0.3)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Star className="w-4 h-4 fill-[#031612]" />
              <span>Rate This Website</span>
            </button>
          )}
        </div>
      </div>

      {/* Parent & Guest Feedback Quotes */}
      {recentQuotes.length > 0 && (
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-3 border-t border-emerald-400/20">
          {recentQuotes.map((item) => {
            const roleLabel =
              item.raterRole === 'parent' && item.parentOfStudent
                ? `Parent of ${item.parentOfStudent}`
                : item.raterRole === 'teacher'
                ? 'Teacher'
                : item.raterRole === 'student'
                ? 'Student'
                : 'Guest';
            return (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-[#041B16]/85 border border-emerald-400/25 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{item.attendeeName}</p>
                    <p className="text-[11px] font-mono text-rose-200 truncate">{roleLabel}</p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {Array.from({ length: item.stars }).map((_, idx) => (
                      <Star key={idx} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-emerald-100/90 leading-relaxed line-clamp-2 flex items-start gap-1.5">
                  <MessageSquareQuote className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>{item.feedback}</span>
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
