import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  BookOpen,
  Rocket,
  KeyRound,
  ArrowRight,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Dna,
  Star,
  Globe2,
  Sparkles,
  RotateCw
} from 'lucide-react';
import { ProjectTeam, EXHIBITION_HERO_IMAGE } from '../data/projectsData';
import { ExhibitionSettings, AppRatingRecord } from '../hooks/useExhibitionData';
import { MvmLogo } from '../components/MvmLogo';
import { SdgWheelSvg } from '../components/SdgGoalTile';
import { MakingShowcaseMedia } from '../components/MakingShowcaseMedia';
import { Dna3DShowcase } from '../components/Dna3DShowcase';
import { WebsiteRatingCard } from '../components/WebsiteRatingCard';
import {
  prefetchTeamMedia,
  getFallbackMemberPhotoUrl,
  getFallbackTeamImageUrl
} from '../utils/mediaPreloader';
import {
  BotanicalLotusCorner,
  LushFloralToran,
  BotanicalBouquetAccent,
  FloralGarlandBanner,
  BotanicalDivider,
  FloralRibbonAccent
} from '../components/BioDecor';

interface HomeViewProps {
  teams: ProjectTeam[];
  settings: ExhibitionSettings;
  appRatings: AppRatingRecord[];
  appRatingSummary: { count: number; average: number };
  onSelectTeam: (team: ProjectTeam) => void;
  onNavigateTab: (tab: string) => void;
  onOpenCodeModal: () => void;
  onOpenCredits: () => void;
  onOpenAppRating: () => void;
}

function shuffleTeamIds(teamList: ProjectTeam[]): string[] {
  const ids = teamList.map((t) => t.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

export const HomeView: React.FC<HomeViewProps> = ({
  teams,
  settings,
  appRatings,
  appRatingSummary,
  onSelectTeam,
  onNavigateTab,
  onOpenCodeModal,
  onOpenCredits,
  onOpenAppRating,
}) => {
  const [randomOrderIds, setRandomOrderIds] = useState<string[]>(() => shuffleTeamIds(teams));
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [mediaStatus, setMediaStatus] = useState<{
    hasPlayableVideo: boolean;
    isPlaying: boolean;
    durationSec: number;
  }>({ hasPlayableVideo: false, isPlaying: false, durationSec: 5 });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setRandomOrderIds((prev) => {
      const existingSet = new Set(teams.map((t) => t.id));
      const kept = prev.filter((id) => existingSet.has(id));
      const missing = teams.filter((t) => !kept.includes(t.id)).map((t) => t.id);
      if (kept.length === 0) return shuffleTeamIds(teams);
      return missing.length > 0 ? [...kept, ...missing] : kept;
    });
  }, [teams]);

  const orderedTeams = useMemo(() => {
    const map = new Map<string, ProjectTeam>(teams.map((t) => [t.id, t]));
    const resolved = randomOrderIds
      .map((id) => map.get(id))
      .filter((t): t is ProjectTeam => Boolean(t));
    return resolved.length > 0 ? resolved : teams;
  }, [teams, randomOrderIds]);

  const activeIndex = slideIndex % Math.max(orderedTeams.length, 1);
  const currentTeam = orderedTeams[activeIndex] || teams[0];

  // Smart sliding-window prefetch: warms current + next 2 teams (video + photo + faces) cleanly without choking mobile bandwidth
  useEffect(() => {
    if (orderedTeams.length === 0) return;
    prefetchTeamMedia(orderedTeams[activeIndex]);
    prefetchTeamMedia(orderedTeams[(activeIndex + 1) % orderedTeams.length]);
    prefetchTeamMedia(orderedTeams[(activeIndex + 2) % orderedTeams.length]);
  }, [orderedTeams, activeIndex]);

  // Stop background audio cleanly when navigating away
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const cycleSeconds = Math.max(3, Math.min(30, Number(settings.homeCycleSeconds) || 5));
  const activeReelSeconds =
    currentTeam && typeof currentTeam.makingDurationSec === 'number' && currentTeam.makingDurationSec > 0
      ? Math.max(3, Math.min(30, currentTeam.makingDurationSec))
      : cycleSeconds;

  const advanceSlide = useCallback(() => {
    setSlideIndex((prev) => (prev + 1) % Math.max(orderedTeams.length, 1));
  }, [orderedTeams.length]);

  useEffect(() => {
    if (isPaused || orderedTeams.length <= 1) return;
    // When a real video is playing, let onVideoEnded drive the switch smoothly; use generous fallback timer in case of stall
    const delayMs =
      mediaStatus.hasPlayableVideo && mediaStatus.isPlaying
        ? (Math.max(activeReelSeconds, 5) + 5) * 1000
        : activeReelSeconds * 1000;

    const timer = setTimeout(advanceSlide, delayMs);
    return () => clearTimeout(timer);
  }, [isPaused, orderedTeams.length, activeIndex, activeReelSeconds, mediaStatus.hasPlayableVideo, mediaStatus.isPlaying, advanceSlide]);

  const competitiveTeams = useMemo(
    () => teams.filter((t) => !t.isDisplayOnly),
    [teams]
  );
  const displayShowcases = useMemo(
    () => teams.filter((t) => Boolean(t.isDisplayOnly)),
    [teams]
  );

  const appTitle = settings.appTitle || 'MVM PROJECT DAY';
  const classBadge = settings.classBadge || 'CLASS 9-A';
  const schoolName = settings.schoolName || 'Maharishi Vidya Mandir';
  const schoolLocation = settings.schoolLocation || 'Pondicherry · Science & Health Exhibition';
  const tagline = settings.tagline || 'Small Ideas. Big Changes.';
  const heroSubtitle =
    settings.heroSubtitle ||
    `Explore ${competitiveTeams.length} live student science models${
      displayShowcases.length > 0 ? ` & ${displayShowcases.length} Class IX-A special displays` : ''
    } celebrating UN SDG 3 — Good Health & Well-being.`;
  const sdg17Label = settings.sdg17BadgeLabel || '17 UN SDGs';
  const sdg3Label = settings.sdg3BadgeLabel || 'SDG 3 Health';
  const ctaCodeLabel = settings.ctaCodeLabel || 'Enter 4-Letter Team Code';
  const ctaProjectsLabel = settings.ctaProjectsLabel || 'Browse All Projects';
  const ctaSdgLabel = settings.ctaSdgLabel || 'What is SDG 3?';
  const showAnnouncementBar = settings.showAnnouncementBar !== false;
  const showDevCredit = settings.showDevCredit !== false;

  const handleReshuffle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRandomOrderIds(shuffleTeamIds(teams));
    setSlideIndex(0);
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    advanceSlide();
  };

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIndex((prev) => (prev - 1 + Math.max(orderedTeams.length, 1)) % Math.max(orderedTeams.length, 1));
  };

  const handleToggleMusic = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (isMusicPlaying) {
      audio.pause();
      setIsMusicPlaying(false);
    } else {
      try {
        audio.volume = 0.45;
        await audio.play();
        setIsMusicPlaying(true);
      } catch {
        setIsMusicPlaying(false);
      }
    }
  };

  return (
    <div className="pb-24 md:pb-8 space-y-5 sm:space-y-6">
      <audio ref={audioRef} src="/assets/audio/exhibition_theme.mp3" loop preload="none" />

      {/* SECTION 1: OPENING SHOWCASE — FLORAL GRAND STAGE, HERO & LIVE STUDENT BOOTH REEL */}
      <section className="conservatory-card rounded-3xl px-3.5 pt-7 pb-5 sm:p-8 lg:p-10 relative overflow-hidden space-y-4 sm:space-y-7 border border-emerald-400/45">
        {settings.heroBannerUrl && (
          <div className="absolute inset-0 pointer-events-none z-0">
            <img
              src={settings.heroBannerUrl}
              alt=""
              onError={(e) => {
                if (e.currentTarget.src !== EXHIBITION_HERO_IMAGE) {
                  e.currentTarget.src = EXHIBITION_HERO_IMAGE;
                }
              }}
              className="w-full h-full object-cover opacity-20 mix-blend-luminosity"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#031612]/90 via-[#041B16]/85 to-[#062C22]/90" />
          </div>
        )}

        {/* Crisp Multi-Color Floral Framing (lightweight GPU render) */}
        <LushFloralToran className="absolute top-0 inset-x-0 h-10 sm:h-14 opacity-90 z-0" />
        <BotanicalLotusCorner className="absolute -top-5 -left-5 w-24 h-24 sm:w-48 sm:h-48 opacity-85 z-0" />
        <BotanicalLotusCorner flipX className="absolute -top-5 -right-5 w-24 h-24 sm:w-48 sm:h-48 opacity-85 z-0" />
        <BotanicalLotusCorner flipX className="hidden sm:block absolute -bottom-8 -right-6 w-44 h-44 opacity-65 z-0 rotate-180" />

        {/* 1. Institutional Welcome Header */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 pb-3.5 border-b border-emerald-400/25">
          <div className="flex items-center gap-3 min-w-0">
            <MvmLogo size="md" className="shrink-0" />
            <div className="leading-tight min-w-0">
              <p className="text-sm sm:text-base font-heading font-extrabold text-white truncate">
                {schoolName}
              </p>
              <p className="text-xs text-emerald-200/90 truncate">
                {schoolLocation}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('sdg-academy')}
              className="flex items-center justify-center gap-2 px-3 py-2 min-h-[44px] rounded-xl bg-[#072B22]/95 hover:bg-[#0D3C30] border border-amber-300/45 transition-colors cursor-pointer"
              title="Explore All 17 UN SDGs"
            >
              <SdgWheelSvg className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold text-amber-100 whitespace-nowrap truncate">
                {sdg17Label}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('sdg3')}
              className="flex items-center justify-center gap-2 px-3 py-2 min-h-[44px] rounded-xl bg-[#072B22]/95 hover:bg-[#0D3C30] border border-emerald-400/45 transition-colors cursor-pointer"
              title="Explore SDG 3: Good Health and Well-being"
            >
              <img
                src="/assets/aistudio/sdg3_logo_9ab2d644.png"
                alt="SDG 3 Logo"
                className="w-5 h-5 rounded object-contain bg-[#4c9f38] p-0.5 shrink-0"
                referrerPolicy="no-referrer"
              />
              <span className="text-xs font-bold text-emerald-100 whitespace-nowrap truncate">
                {sdg3Label}
              </span>
            </button>
          </div>
        </div>

        <FloralGarlandBanner className="relative z-10 -my-1" />

        {/* 2. Opening Showcase Grid */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-5 sm:gap-7 lg:gap-x-10 lg:gap-y-6 items-start">

          {/* BLOCK A: Grand Title & Primary CTAs */}
          <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 space-y-4 sm:space-y-5">
            <div className="space-y-2.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono text-amber-200 font-semibold">
                <Dna className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>28 Student Innovators</span>
                <span className="text-emerald-300/60" aria-hidden="true">·</span>
                <span>
                  {competitiveTeams.length} Health Models
                  {displayShowcases.length > 0 ? ` + ${displayShowcases.length} Displays` : ''}
                </span>
                <span className="text-emerald-300/60" aria-hidden="true">·</span>
                <span className="text-rose-200">UN SDG 3</span>
              </div>

              <h1 className="font-display text-[32px] sm:text-5xl xl:text-[54px] font-bold tracking-tight text-white leading-[1.06] text-balance">
                {appTitle}
                <span className="block font-heading text-xl sm:text-3xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-300 via-amber-200 to-rose-300 bg-clip-text text-transparent mt-1.5">
                  {classBadge}
                </span>
              </h1>

              <p className="text-base sm:text-xl font-display italic bg-gradient-to-r from-amber-200 via-rose-200 to-emerald-200 bg-clip-text text-transparent">
                &ldquo;{tagline}&rdquo;
              </p>

              <p className="text-[13px] sm:text-[15px] text-emerald-50/90 leading-relaxed max-w-xl mx-auto sm:mx-0">
                {heroSubtitle}
              </p>
            </div>

            {/* Crisp Primary Action + Secondary Explorer Row */}
            <div className="space-y-2.5 max-w-md mx-auto sm:mx-0">
              <button
                type="button"
                onClick={onOpenCodeModal}
                className="w-full py-3.5 px-5 min-h-[52px] rounded-2xl bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-300 hover:brightness-105 text-[#031612] font-heading font-extrabold text-sm sm:text-base shadow-[0_10px_28px_rgba(52,211,153,0.38)] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <KeyRound className="w-5 h-5 shrink-0" />
                <span>{ctaCodeLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateTab('projects')}
                  className="rounded-xl px-3 py-2.5 min-h-[46px] bg-[#072B22] hover:bg-[#0D3C30] border border-emerald-400/45 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Rocket className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span className="text-xs sm:text-sm font-heading font-bold text-white whitespace-nowrap truncate">
                    {ctaProjectsLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab('sdg3')}
                  className="rounded-xl px-3 py-2.5 min-h-[46px] bg-[#072B22] hover:bg-[#19283B] border border-rose-300/45 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-rose-300 shrink-0" />
                  <span className="text-xs sm:text-sm font-heading font-bold text-white whitespace-nowrap truncate">
                    {ctaSdgLabel}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* BLOCK B: Website Creator Credits -> Live Student Spotlight -> Results */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 space-y-4 sm:space-y-5">

            {/* 1. PROMINENT DEVELOPER CREDITS CARD */}
            {showDevCredit && (
              <div className="rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 bg-gradient-to-br from-[#0A362B] via-[#06241C] to-[#132238] border border-amber-300/55 shadow-lg relative overflow-hidden">
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
                      alt="Sai Roshan.P"
                      className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl object-cover object-center bg-white border-2 border-amber-300 shrink-0"
                      referrerPolicy="no-referrer"
                    />

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <FloralRibbonAccent className="w-8 h-3 shrink-0" />
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-300 truncate">
                          Website Created By
                        </span>
                      </div>
                      <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-tight truncate">
                        Sai Roshan.P
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-400/45 text-[11px] font-mono font-bold text-emerald-200">
                          IX-A
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/45 text-[11px] font-mono font-bold text-amber-200">
                          ASPL
                        </span>
                        <span className="text-[11px] text-emerald-100/80 font-medium">
                          Expo App Developer
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onOpenAppRating}
                      className="px-3.5 py-2 min-h-[42px] rounded-xl bg-gradient-to-r from-amber-300 via-rose-300 to-emerald-300 hover:brightness-105 text-[#031612] font-heading font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Star className="w-3.5 h-3.5 fill-[#031612] shrink-0" />
                      <span>
                        {appRatingSummary.count > 0
                          ? `Rate App (${appRatingSummary.average.toFixed(1)}★)`
                          : 'Rate Website'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onOpenCredits}
                      className="px-3.5 py-2 min-h-[42px] rounded-xl bg-[#041A15]/90 hover:bg-[#0D3C30] border border-emerald-400/40 text-emerald-100 font-heading font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View Credits</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. LIVE STUDENT BOOTH SPOTLIGHT VIDEO REEL */}
            {currentTeam && (
              <div
                className="space-y-2"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <FloralRibbonAccent className="w-10 h-3.5" />
                    <span className="text-xs font-heading font-bold text-amber-200">
                      Live Student Booth Spotlight
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-200/85 tabular-nums">
                    {currentTeam.isDisplayOnly ? 'Display' : 'Spotlight'} {activeIndex + 1} of {orderedTeams.length}
                  </span>
                </div>

                <div
                  onClick={() => onSelectTeam(currentTeam)}
                  className="rounded-3xl overflow-hidden border border-emerald-400/45 bg-[#041A15] shadow-xl hover:border-amber-300/75 transition-colors cursor-pointer group"
                >
                  <MakingShowcaseMedia
                    team={currentTeam}
                    heightClass="h-52 sm:h-64"
                    showTopMeta={true}
                    showTitlePlate={true}
                    showReelBadge={true}
                    loopVideo={isPaused}
                    onMediaStatus={setMediaStatus}
                    onVideoEnded={() => {
                      if (!isPaused) advanceSlide();
                    }}
                  />

                  {/* Playback & Chill Expo Music Controls */}
                  <div
                    className="flex items-center justify-between gap-1.5 px-2.5 sm:px-4 py-2 bg-[#06231C] border-b border-emerald-400/20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        className="w-10 h-10 rounded-xl bg-[#0B352B] hover:bg-emerald-400 hover:text-[#031612] text-emerald-100 border border-emerald-400/25 flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Previous team"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        className="w-10 h-10 rounded-xl bg-[#0B352B] hover:bg-emerald-400 hover:text-[#031612] text-emerald-100 border border-emerald-400/25 flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Next team"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] font-mono text-emerald-200/85 ml-1 tabular-nums">
                        {isPaused ? 'Paused' : `${activeReelSeconds}s`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        onClick={handleToggleMusic}
                        className={`px-2.5 sm:px-3 min-h-[40px] rounded-xl border text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isMusicPlaying
                            ? 'bg-emerald-400 text-[#031612] border-emerald-300 font-bold'
                            : 'bg-[#0B352B] text-emerald-100/85 border-emerald-400/25 hover:text-white'
                        }`}
                        title={isMusicPlaying ? 'Mute Chill Song' : 'Play Chill Exhibition Song'}
                      >
                        {isMusicPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                        <span>{isMusicPlaying ? 'On' : 'Music'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReshuffle}
                        className="w-10 sm:w-auto sm:px-3 min-h-[40px] rounded-xl bg-[#0B352B] hover:bg-[#104639] border border-emerald-400/25 text-xs font-mono text-amber-300 font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        title="Shuffle order"
                        aria-label="Shuffle teams"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Mix</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPaused((p) => !p);
                        }}
                        className="w-10 sm:w-auto sm:px-3 min-h-[40px] rounded-xl bg-[#0B352B] hover:bg-[#104639] border border-emerald-400/25 text-xs font-mono text-white flex items-center justify-center gap-1 cursor-pointer"
                        title={isPaused ? 'Resume live cycle' : 'Pause'}
                        aria-label={isPaused ? 'Resume live cycle' : 'Pause'}
                      >
                        {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">{isPaused ? 'Play' : 'Pause'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Plain-Language Explanation & Student Portraits Below */}
                  <div className="p-3.5 sm:p-5 bg-gradient-to-b from-[#07261E] to-[#051E18] space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="overflow-hidden">
                        <p className="text-xs font-mono text-amber-300 font-semibold truncate">
                          {currentTeam.subdomainName}
                        </p>
                        <p className="text-xs sm:text-sm text-emerald-50/90 line-clamp-2 leading-relaxed mt-1">
                          {currentTeam.solution}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-200 shrink-0 group-hover:bg-emerald-400 group-hover:text-[#031612] transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-emerald-400/20 flex flex-wrap items-center gap-3">
                      {currentTeam.members.map((m) => (
                        <div key={m.name} className="flex items-center gap-2.5">
                          <img
                            src={m.photoUrl}
                            alt={m.name}
                            loading="eager"
                            decoding="async"
                            onError={(e) => {
                              const fallback = getFallbackMemberPhotoUrl(m.name, m.photoUrl);
                              if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                            }}
                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover object-center bg-white border-2 border-emerald-400 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="leading-tight">
                            <span className="text-xs sm:text-sm font-bold text-white block">
                              {m.name}
                            </span>
                            <span className="text-[11px] text-amber-200/90">
                              {currentTeam.isDisplayOnly ? m.role || 'Team IX-A (All Students)' : 'Class 9-A'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Live Results & Parent Voting Shortcut */}
            <button
              type="button"
              onClick={() => onNavigateTab('leaderboard')}
              className="w-full p-3.5 min-h-[58px] rounded-2xl bg-gradient-to-r from-amber-400/18 via-rose-400/12 to-emerald-400/15 hover:from-amber-400/28 hover:to-emerald-400/25 border border-amber-300/45 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs sm:text-sm font-heading font-bold text-amber-100">
                    Results &amp; Live Team Ratings
                  </p>
                  <p className="text-[11px] text-amber-200/85">
                    See top-voted Class 9-A teams &amp; parent reviews
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-200 shrink-0" />
            </button>
          </div>

          {/* BLOCK C: How to Explore Our Science Expo */}
          <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 pt-4 lg:pt-5 border-t border-emerald-400/25 max-w-xl mx-auto sm:mx-0 w-full">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                How to Explore Our Science Expo
              </h2>
            </div>

            <ol className="divide-y divide-emerald-400/20 text-left">
              <li className="py-2.5 first:pt-0 flex items-baseline gap-3.5">
                <span className="font-display text-xl sm:text-2xl font-bold text-emerald-300 tabular-nums shrink-0 leading-none">
                  01
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-heading font-bold text-white">
                    Spot &amp; Enter a 4-Letter Team Code
                  </p>
                  <p className="text-xs sm:text-[13px] text-emerald-100/80 leading-relaxed">
                    Every student desk displays a 4-letter code. Tap the golden button above to open their project right away.
                  </p>
                </div>
              </li>

              <li className="py-2.5 flex items-baseline gap-3.5">
                <span className="font-display text-xl sm:text-2xl font-bold text-rose-300 tabular-nums shrink-0 leading-none">
                  02
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-heading font-bold text-white">
                    Watch Live Model Reels &amp; Demos
                  </p>
                  <p className="text-xs sm:text-[13px] text-emerald-100/80 leading-relaxed">
                    See model making videos, clear health solutions, and interactive student apps right on your phone.
                  </p>
                </div>
              </li>

              <li className="py-2.5 last:pb-0 flex items-baseline gap-3.5">
                <span className="font-display text-xl sm:text-2xl font-bold text-amber-300 tabular-nums shrink-0 leading-none">
                  03
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-heading font-bold text-white">
                    Vote 1–5 Stars &amp; Encourage Teams
                  </p>
                  <p className="text-xs sm:text-[13px] text-emerald-100/80 leading-relaxed">
                    Share your star rating and kind feedback to celebrate Class 9-A inventors on the live scoreboard.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>

        <BotanicalDivider className="relative z-10" />

        {/* 3. Exhibition Notice & SDG 3 Quick Link */}
        {showAnnouncementBar && settings.announcement && (
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-[#041A15]/90 border border-rose-300/35 text-xs text-emerald-100">
            <div className="flex items-start sm:items-center gap-2.5">
              <HeartPulse className="w-4 h-4 text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-relaxed font-medium">{settings.announcement}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('sdg3')}
              className="text-xs font-bold text-amber-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer self-end sm:self-center min-h-[36px] flex items-center"
            >
              Explore SDG 3 Map &rarr;
            </button>
          </div>
        )}
      </section>

      {/* SPECIAL CLASS IX-A DISPLAY SHOWCASES (Non-Competitive · Credits: Team IX-A All Students) */}
      {displayShowcases.length > 0 && (
        <section className="conservatory-card rounded-3xl p-4 sm:p-6 lg:p-7 relative overflow-hidden border border-amber-300/45 space-y-4">
          <BotanicalLotusCorner className="hidden sm:block absolute -top-6 -left-6 w-28 h-28 opacity-45 pointer-events-none" />
          <BotanicalLotusCorner flipX className="hidden sm:block absolute -bottom-6 -right-6 w-28 h-28 opacity-45 pointer-events-none rotate-180" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-400/25 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Class IX-A Collective Display Showcases</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                Special Exhibition Displays · Team IX-A (All Students)
              </h2>
            </div>
            <span className="self-start sm:self-center px-3 py-1 rounded-xl bg-amber-400/15 border border-amber-300/40 text-[11px] font-mono font-bold text-amber-200 shrink-0">
              Non-Competitive Display
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayShowcases.map((disp) => {
              const isWheel = disp.code === 'WHEL';
              return (
                <div
                  key={disp.id}
                  onClick={() => onSelectTeam(disp)}
                  className="rounded-2xl overflow-hidden bg-[#041A15]/95 border border-emerald-400/35 hover:border-amber-300/75 transition-all cursor-pointer group flex flex-col sm:flex-row"
                >
                  <div className="sm:w-44 h-36 sm:h-auto shrink-0 relative bg-[#031612] overflow-hidden">
                    <img
                      src={disp.imageUrl || getFallbackTeamImageUrl(disp)}
                      alt={disp.name}
                      onError={(e) => {
                        const fallback = getFallbackTeamImageUrl(disp);
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#031612]/90 border border-amber-300/45 text-[10px] font-mono font-bold text-amber-200">
                      {disp.code}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5 min-w-0">
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                        {isWheel ? (
                          <>
                            <RotateCw className="w-3 h-3 text-amber-300" />
                            <span>Interactive Spin the Wheel</span>
                          </>
                        ) : (
                          <>
                            <Dna className="w-3 h-3 text-emerald-300" />
                            <span>Genetics &amp; Health Model</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-heading font-extrabold text-base text-white mt-0.5 leading-snug">
                        {disp.name}
                      </h3>
                      <p className="text-xs text-emerald-100/80 line-clamp-2 mt-1 leading-relaxed">
                        {disp.solution}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-emerald-400/20 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-amber-200 truncate">
                        Credits: Team IX-A (All Students)
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-300 shrink-0">
                        <span>{isWheel ? 'Spin Now' : 'Explore'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: INTERACTIVE 3D SPINNING DNA DOUBLE-HELIX CENTERPIECE */}
      <section className="conservatory-card rounded-3xl p-4 sm:p-6 lg:p-8 relative overflow-hidden border border-emerald-400/40">
        <BotanicalBouquetAccent className="hidden sm:block absolute -bottom-3 -left-3 w-28 h-28 opacity-70 z-0" />
        <BotanicalBouquetAccent flipX className="hidden sm:block absolute -top-3 -right-3 w-28 h-28 opacity-70 z-0 rotate-180" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-5 rounded-2xl bg-[#031511] border border-emerald-400/45 overflow-hidden">
            <Dna3DShowcase className="w-full h-56 sm:h-72" />
          </div>

          <div className="lg:col-span-7 space-y-4 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-rose-200">
              <HeartPulse className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Interactive 3D Life Science · UN SDG 3</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight text-balance">
              Good Health &amp; Well-being Through Young Science
            </h2>

            <p className="text-sm text-emerald-50/90 leading-relaxed">
              Every Class 9-A team tackled a real health challenge — eye care, clean indoor air, posture, nutrition, hydration, calm focus, and emergency first aid — building live working models visitors can test today.
            </p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-emerald-400/20 text-left text-xs">
              <div>
                <p className="font-heading font-bold text-emerald-300">Preventive Health Tech</p>
                <p className="text-emerald-100/75">Smart blink, posture &amp; hydration aids</p>
              </div>
              <div>
                <p className="font-heading font-bold text-amber-200">Environment &amp; Air Care</p>
                <p className="text-emerald-100/75">Indoor CO₂ alerts &amp; natural purifiers</p>
              </div>
              <div>
                <p className="font-heading font-bold text-rose-200">Nutrition &amp; Gut Science</p>
                <p className="text-emerald-100/75">Natural immunity &amp; balanced food models</p>
              </div>
              <div>
                <p className="font-heading font-bold text-cyan-200">Mindfulness &amp; Safety</p>
                <p className="text-emerald-100/75">Stress balance &amp; quick response aids</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab('projects')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-[#031612] font-heading font-extrabold text-xs sm:text-sm hover:brightness-105 transition-all cursor-pointer flex items-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                <span>
                  {displayShowcases.length > 0
                    ? `Browse ${competitiveTeams.length} Projects & ${displayShowcases.length} Displays`
                    : `Browse All ${teams.length} Teams`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('sdg-academy')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#072B22] hover:bg-[#0D3C30] border border-amber-300/45 text-amber-200 font-heading font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-2"
              >
                <Globe2 className="w-4 h-4 text-amber-300" />
                <span>What are the 17 UN SDGs?</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SCIENCE EXPO 9-A WEBSITE RATING CARD */}
      <WebsiteRatingCard
        appRatings={appRatings}
        appRatingSummary={appRatingSummary}
        onOpenAppRating={onOpenAppRating}
        compact={true}
      />
    </div>
  );
};
