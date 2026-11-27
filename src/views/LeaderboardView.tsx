import React, { useState, useMemo } from 'react';
import { Trophy, Crown, Star, ArrowRight, Award, MessageSquareQuote, HeartPulse } from 'lucide-react';
import { ProjectTeam, SDG3_SUBDOMAINS } from '../data/projectsData';
import {
  ExhibitionSettings,
  RatingRecord,
  AppRatingRecord,
  calculateTieAwareRanks
} from '../hooks/useExhibitionData';
import { WebsiteRatingCard } from '../components/WebsiteRatingCard';
import { getFallbackMemberPhotoUrl } from '../utils/mediaPreloader';
import {
  BotanicalLotusCorner,
  FloralGarlandBanner,
  BotanicalDivider,
  FloatingBioPetals
} from '../components/BioDecor';

interface LeaderboardViewProps {
  teams: ProjectTeam[];
  ratings: RatingRecord[];
  appRatings: AppRatingRecord[];
  appRatingSummary: { count: number; average: number };
  settings: ExhibitionSettings;
  onSelectTeam: (team: ProjectTeam) => void;
  onOpenAppRating: () => void;
}

function getRaterRoleBadge(raterRole?: string, parentOfStudent?: string): string {
  if (raterRole === 'parent' && parentOfStudent) return `Parent of ${parentOfStudent}`;
  if (raterRole === 'parent') return 'Parent';
  if (raterRole === 'teacher') return 'Teacher';
  if (raterRole === 'student') return 'Student';
  return 'Guest';
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  teams,
  ratings,
  appRatings,
  appRatingSummary,
  settings,
  onSelectTeam,
  onOpenAppRating,
}) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'teams'>('projects');

  const competitiveTeams = useMemo(
    () => teams.filter((t) => !t.isDisplayOnly),
    [teams]
  );

  const rankedEntries = useMemo(
    () => calculateTieAwareRanks(competitiveTeams),
    [competitiveTeams]
  );

  const totalVotes = useMemo(
    () => competitiveTeams.reduce((sum, t) => sum + (t.ratingCount || 0), 0),
    [competitiveTeams]
  );

  // Domain Category Leaders (Domains with at least 1 rated project)
  const domainLeaders = useMemo(() => {
    const out: { subdomainName: string; leader: ProjectTeam }[] = [];
    for (const sub of SDG3_SUBDOMAINS) {
      const subRanked = rankedEntries.filter(
        (e) => e.team.subdomainId === sub.id && (e.team.ratingCount || 0) > 0
      );
      if (subRanked.length > 0) {
        out.push({ subdomainName: sub.name, leader: subRanked[0].team });
      }
    }
    return out;
  }, [rankedEntries]);

  const recentWrittenFeedback = useMemo(
    () => ratings.filter((r) => Boolean(r.feedback?.trim())).slice(0, 6),
    [ratings]
  );

  return (
    <div className="space-y-6 pb-24 md:pb-12 animate-in fade-in duration-300">
      {/* Lush Botanical Header */}
      <div className="conservatory-card rounded-3xl p-5 sm:p-7 relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-emerald-400/35">
        <BotanicalLotusCorner className="absolute -top-7 -left-7 w-32 h-32 opacity-50 pointer-events-none" />
        <BotanicalLotusCorner flipX className="absolute -bottom-7 -right-7 w-32 h-32 opacity-45 pointer-events-none rotate-180" />
        <FloatingBioPetals className="absolute inset-0 w-full h-full opacity-55 pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 text-amber-300 font-mono text-xs font-bold mb-1.5">
            <Trophy className="w-4 h-4" />
            <span>LIVE EXHIBITION RESULTS</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Class 9-A Standings &amp; Results
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/85 mt-1">
            {totalVotes === 0
              ? `All ${competitiveTeams.length} competing booths begin at 0.0. Open any booth to cast your 5-star review.`
              : `Live competition standings across ${competitiveTeams.length} booths from ${totalVotes} verified parent & guest ${totalVotes === 1 ? 'vote' : 'votes'}.`}
          </p>
        </div>

        <div className="relative z-10 flex items-center p-1 bg-[#041A15] rounded-xl border border-emerald-400/30 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`flex-1 sm:flex-initial px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'projects'
                ? 'bg-gradient-to-r from-emerald-400 to-teal-300 text-[#031612] font-bold shadow-sm'
                : 'text-emerald-100/75 hover:text-white'
            }`}
          >
            Top Projects
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('teams')}
            className={`flex-1 sm:flex-initial px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'teams'
                ? 'bg-gradient-to-r from-emerald-400 to-teal-300 text-[#031612] font-bold shadow-sm'
                : 'text-emerald-100/75 hover:text-white'
            }`}
          >
            Top Teams
          </button>
        </div>
      </div>

      <FloralGarlandBanner className="-my-2" />

      {/* Top 3 Live Podium Spotlight OR Official Published Winners */}
      {totalVotes > 0 ? (
        <div
          className={`rounded-3xl p-5 sm:p-6 relative overflow-hidden shadow-lg ${
            settings.areResultsPublished
              ? 'border-2 border-amber-300/75 bg-gradient-to-br from-amber-500/20 via-[#07271F] to-[#041A15]'
              : 'border border-emerald-400/35 bg-gradient-to-br from-[#082A21] via-[#06211A] to-[#041612]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <Award className="w-6 h-6 text-amber-300 shrink-0" />
              <h2 className="text-base sm:text-xl font-heading font-extrabold text-white">
                {settings.areResultsPublished
                  ? 'Official Exhibition Winners Announced!'
                  : 'Live Top 3 Podium Leaders'}
              </h2>
            </div>
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#031612]/80 border border-amber-300/35 text-amber-200 tabular-nums">
              {totalVotes} Total Votes
            </span>
          </div>

          {settings.areResultsPublished && settings.announcement && (
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed mb-4">
              {settings.announcement}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {rankedEntries.slice(0, 3).map(({ team, rank }, idx) => (
              <div
                key={team.id}
                onClick={() => onSelectTeam(team)}
                className={`p-3.5 rounded-2xl bg-[#041A15]/95 border flex items-center gap-3 cursor-pointer transition-all hover:scale-[1.01] ${
                  idx === 0
                    ? 'border-amber-300/70 shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                    : idx === 1
                    ? 'border-emerald-300/45'
                    : 'border-rose-300/40'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-extrabold text-sm shrink-0 ${
                    rank === 1
                      ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-[#031612]'
                      : rank === 2
                      ? 'bg-gradient-to-br from-emerald-300 to-teal-300 text-[#031612]'
                      : 'bg-gradient-to-br from-rose-300 to-pink-400 text-[#031612]'
                  }`}
                >
                  {rank === 1 ? <Crown className="w-5 h-5 fill-[#031612]" /> : `#${rank}`}
                </div>

                <div className="flex -space-x-2 shrink-0">
                  {team.members.slice(0, 2).map((m, i) => (
                    <img
                      key={i}
                      src={m.photoUrl}
                      alt={m.name}
                      onError={(e) => {
                        const fallback = getFallbackMemberPhotoUrl(m.name, m.photoUrl);
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                      className="w-9 h-9 rounded-full object-cover object-top border-2 border-emerald-400/80 bg-[#0A3429]"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>

                <div className="overflow-hidden min-w-0">
                  <p className="font-heading font-bold text-xs sm:text-sm text-white truncate">{team.name}</p>
                  <p className="text-[11px] text-amber-300 font-mono tabular-nums font-bold">
                    ★ {team.ratingAverage.toFixed(1)} · {team.ratingCount} {team.ratingCount === 1 ? 'vote' : 'votes'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4 border border-amber-300/35 bg-amber-400/10 flex items-center justify-center gap-2.5 text-center">
          <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-amber-100">
            Fresh Project Day Start — all {competitiveTeams.length} booths begin at 0.0. Open any project to submit your 5-star vote!
          </span>
        </div>
      )}

      {/* Domain Category Leaders Strip */}
      {domainLeaders.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-rose-400 shrink-0" />
            <h2 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-emerald-200">
              SDG 3 Domain Leaders
            </h2>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {domainLeaders.map(({ subdomainName, leader }) => (
              <button
                key={leader.id}
                type="button"
                onClick={() => onSelectTeam(leader)}
                className="shrink-0 p-3 rounded-2xl bg-[#07261E] hover:border-amber-300/60 border border-emerald-400/30 text-left min-w-[210px] max-w-[240px] cursor-pointer transition-all"
              >
                <p className="text-[10px] font-mono text-emerald-300 truncate">{subdomainName}</p>
                <p className="font-heading font-bold text-xs text-white truncate mt-0.5">{leader.name}</p>
                <p className="text-[11px] font-mono font-bold text-amber-300 mt-1 tabular-nums">
                  ★ {leader.ratingAverage.toFixed(1)} ({leader.ratingCount})
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Full Ranked Standings List with Tie-Aware Ranks & Student Faces */}
      <div className="space-y-3">
        {rankedEntries.map(({ team, rank }) => {
          const isTopCrown = rank === 1 && team.ratingCount > 0;

          return (
            <div
              key={team.id}
              onClick={() => onSelectTeam(team)}
              className={`conservatory-card-interactive rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 cursor-pointer group ${
                isTopCrown ? 'border-amber-300/75' : ''
              }`}
            >
              <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                <div className="flex items-center justify-center w-8 sm:w-9 shrink-0">
                  {isTopCrown ? (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400 text-[#031612] font-bold flex items-center justify-center shadow-sm">
                      <Crown className="w-5 h-5 fill-[#031612]" />
                    </div>
                  ) : (
                    <span className="font-mono text-base sm:text-lg font-extrabold tabular-nums text-emerald-300/80">
                      #{rank}
                    </span>
                  )}
                </div>

                {/* Visible Student Faces */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {team.members.map((m, i) => (
                    <img
                      key={i}
                      src={m.photoUrl}
                      alt={m.name}
                      onError={(e) => {
                        const fallback = getFallbackMemberPhotoUrl(m.name, m.photoUrl);
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover object-top border-2 border-emerald-400/70 bg-[#0A3429]"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>

                <div className="overflow-hidden">
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-bold text-sm sm:text-base text-white group-hover:text-emerald-300 transition-colors truncate">
                      {activeTab === 'projects' ? team.name : `Team ${team.number}: ${team.name}`}
                    </h3>
                    <span className="hidden sm:inline-block font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-400/15 text-emerald-300 border border-emerald-400/30 shrink-0 font-semibold">
                      {team.code}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-100/75 truncate">
                    {team.members.map((m) => m.name).join(' & ')} · {team.subdomainName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <div className="flex items-center gap-1 font-mono text-sm sm:text-base font-extrabold justify-end tabular-nums">
                    <Star className={`w-4 h-4 ${team.ratingCount > 0 ? 'fill-[#FBBF24] text-[#FBBF24]' : 'text-emerald-200/40'}`} />
                    <span className={team.ratingCount > 0 ? 'text-amber-300' : 'text-emerald-200/70'}>
                      {team.ratingAverage.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-200/75 tabular-nums">
                    {team.ratingCount === 0
                      ? 'Ready'
                      : `${team.ratingCount} ${team.ratingCount === 1 ? 'vote' : 'votes'}`}
                  </span>
                </div>

                <div className="w-8 h-8 rounded-full bg-[#041A15] flex items-center justify-center text-emerald-300 group-hover:text-[#031612] group-hover:bg-emerald-400 transition-all border border-emerald-400/25">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Parent & Guest Reviews Showcase */}
      {recentWrittenFeedback.length > 0 && (
        <div className="space-y-3 pt-2">
          <BotanicalDivider />
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="w-4 h-4 text-amber-300 shrink-0" />
            <h2 className="text-sm sm:text-base font-heading font-bold text-white">
              Recent Parent &amp; Guest Feedback
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentWrittenFeedback.map((rev) => {
              const t = teams.find((x) => x.id === rev.teamId);
              const badge = getRaterRoleBadge(rev.raterRole, rev.parentOfStudent);
              return (
                <div
                  key={rev.id}
                  onClick={() => t && onSelectTeam(t)}
                  className="conservatory-card rounded-2xl p-4 border border-emerald-400/25 space-y-2 cursor-pointer hover:border-amber-300/50 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{rev.attendeeName}</p>
                      <span className="inline-block text-[10px] font-mono text-rose-300 font-semibold mt-0.5">
                        {badge}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-300 shrink-0 tabular-nums">
                      ★ {rev.stars}/5
                    </span>
                  </div>
                  <p className="text-xs text-emerald-100/85 leading-relaxed line-clamp-3">
                    &ldquo;{rev.feedback}&rdquo;
                  </p>
                  {t && (
                    <p className="text-[10px] font-mono text-emerald-300 truncate pt-1 border-t border-emerald-400/15">
                      For {t.name} ({t.code})
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <BotanicalDivider />

      {/* Dedicated App Rating Showcase Card */}
      <WebsiteRatingCard
        appRatings={appRatings}
        appRatingSummary={appRatingSummary}
        onOpenAppRating={onOpenAppRating}
      />
    </div>
  );
};
