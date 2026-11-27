import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  X,
  Grid,
  Globe,
  HeartPulse,
  History,
  CheckCircle2,
  KeyRound,
  Volume2,
  VolumeX,
  Music
} from 'lucide-react';
import {
  ProjectTeam,
  UN_17_SDGS,
  SDG3_SUBDOMAINS,
  SDG_HISTORY_TIMELINE
} from '../data/projectsData';
import { ExhibitionSettings } from '../hooks/useExhibitionData';
import { MvmLogo } from './MvmLogo';
import { SdgGoalTile, SdgWheelSvg } from './SdgGoalTile';
import { MakingShowcaseMedia } from './MakingShowcaseMedia';
import { SpinningDnaHelix, BotanicalLotusCorner } from './BioDecor';
import {
  prefetchImageUrl,
  prefetchTeamMedia,
  getFallbackMemberPhotoUrl
} from '../utils/mediaPreloader';

interface PptPresentationViewProps {
  isOpen: boolean;
  onClose: () => void;
  teams: ProjectTeam[];
  settings: ExhibitionSettings;
}

export const PptPresentationView: React.FC<PptPresentationViewProps> = ({
  isOpen,
  onClose,
  teams,
  settings,
}) => {
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showSlideGrid, setShowSlideGrid] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);
  const [mediaStatus, setMediaStatus] = useState<{
    hasPlayableVideo: boolean;
    isPlaying: boolean;
    durationSec: number;
  }>({ hasPlayableVideo: false, isPlaying: false, durationSec: 5 });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const autoSeconds = Math.max(5, Math.min(60, Number(settings.pptAutoAdvanceSeconds) || 7));
  const musicEnabledBySettings = settings.enablePptMusic !== false;

  // Build dynamic slide catalog
  const slides = useMemo(() => {
    const baseSlides = [
      { id: 'cover', kind: 'cover' as const, label: 'Welcome · Class 9-A' },
      { id: 'what-is-sdg', kind: 'what-is-sdg' as const, label: 'The 17 Global Goals' },
      { id: 'sdg-history', kind: 'sdg-history' as const, label: 'How SDGs Started' },
      { id: 'sdg3-subdomains', kind: 'sdg3-subdomains' as const, label: 'SDG 3 Health Focus' },
    ];
    const teamSlides = teams.map((team) => ({
      id: `team-${team.id}`,
      kind: 'team' as const,
      team,
      label: `#${team.number} ${team.name}`,
    }));
    const closingSlide = {
      id: 'closing',
      kind: 'closing' as const,
      label: 'Thank You & Voting',
    };
    return [...baseSlides, ...teamSlides, closingSlide];
  }, [teams]);

  const totalSlides = slides.length;
  const safeIndex = slideIndex >= totalSlides ? 0 : slideIndex;
  const currentSlide = slides[safeIndex];

  const nextSlide = useCallback(() => {
    setSlideIndex((prev) => (prev + 1) % Math.max(totalSlides, 1));
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setSlideIndex((prev) => (prev - 1 + Math.max(totalSlides, 1)) % Math.max(totalSlides, 1));
  }, [totalSlides]);

  // Sliding-window media prefetch: loads upcoming slides' videos + photos BEFORE slide switch -> 0ms instant!
  useEffect(() => {
    if (!isOpen || totalSlides === 0) return;
    prefetchImageUrl('/assets/aistudio/sdg3_logo_9ab2d644.png');
    prefetchImageUrl('/assets/aistudio/SaiRoshanMVM_220b6317.jpg');

    for (let offset = 0; offset <= 3; offset++) {
      const target = slides[(safeIndex + offset) % totalSlides];
      if (target && target.kind === 'team') {
        prefetchTeamMedia(target.team);
      }
    }
  }, [isOpen, safeIndex, slides, totalSlides]);

  // Continuous expo chill song playback + graceful browser autoplay fallback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isOpen && musicEnabledBySettings) {
      audio.volume = 0.45;
      audio
        .play()
        .then(() => {
          setIsMusicPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {
          setIsMusicPlaying(false);
          setAutoplayBlocked(true);
        });
    } else {
      audio.pause();
      setIsMusicPlaying(false);
      setAutoplayBlocked(false);
    }
  }, [isOpen, musicEnabledBySettings]);

  useEffect(() => {
    if (!isOpen || !musicEnabledBySettings || !autoplayBlocked) return;
    const resumeOnGesture = () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = 0.45;
      audio
        .play()
        .then(() => {
          setIsMusicPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch(() => {});
    };
    window.addEventListener('pointerdown', resumeOnGesture, { once: true });
    return () => window.removeEventListener('pointerdown', resumeOnGesture);
  }, [isOpen, musicEnabledBySettings, autoplayBlocked]);

  const toggleMusic = useCallback(async () => {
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
        setAutoplayBlocked(false);
      } catch {
        setIsMusicPlaying(false);
      }
    }
  }, [isMusicPlaying]);

  useEffect(() => {
    if (isOpen) {
      setIsAutoPlay(true);
    }
  }, [isOpen]);

  // Sync slide timing with real video completion so every 5s video plays its FULL duration cleanly without lag or cutoff
  useEffect(() => {
    if (!isOpen || !isAutoPlay || showSlideGrid || totalSlides <= 1) return;

    if (currentSlide.kind === 'team') {
      const targetTeamSec = Math.max(5, Number(currentSlide.team.makingDurationSec) || autoSeconds);
      // If a playable video exists, let MakingShowcaseMedia's onVideoEnded advance right when the full video finishes;
      // keep a generous stall-recovery timer just in case network stalls.
      const waitMs = mediaStatus.hasPlayableVideo
        ? (Math.max(targetTeamSec, mediaStatus.durationSec || 5) + 5) * 1000
        : targetTeamSec * 1000;

      const timer = setTimeout(nextSlide, waitMs);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(nextSlide, autoSeconds * 1000);
    return () => clearTimeout(timer);
  }, [
    isOpen,
    isAutoPlay,
    showSlideGrid,
    totalSlides,
    autoSeconds,
    currentSlide,
    mediaStatus.hasPlayableVideo,
    mediaStatus.durationSec,
    nextSlide,
  ]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key.toLowerCase() === 'p') {
        setIsAutoPlay((p) => !p);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMusic();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key === 'Escape') {
        if (showSlideGrid) {
          setShowSlideGrid(false);
        } else if (!document.fullscreenElement) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, nextSlide, prevSlide, toggleMusic, showSlideGrid, onClose]);

  if (!isOpen) return null;

  const schoolName = settings.schoolName || 'Maharishi Vidya Mandir';
  const classBadge = settings.classBadge || 'CLASS 9-A';
  const appTitle = settings.appTitle || 'MVM PROJECT DAY';

  return (
    <div className="fixed inset-0 z-[60] h-screen w-screen bg-[#031612] text-[#F4FBF7] flex flex-col overflow-hidden select-none">
      <audio ref={audioRef} src="/assets/audio/exhibition_theme.mp3" loop preload="auto" />

      {/* Clean Top Projector Bar */}
      <header className="relative z-20 px-4 sm:px-7 py-2 border-b border-emerald-400/20 bg-[#051D17] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <MvmLogo size="sm" />
          <div className="leading-tight truncate">
            <p className="text-xs sm:text-sm font-heading font-bold text-white truncate">
              {schoolName} · {classBadge}
            </p>
            <p className="text-[11px] font-mono text-emerald-300 font-semibold truncate">
              {currentSlide.label}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline font-mono text-xs text-emerald-200 px-2.5 py-1 rounded-lg bg-[#031612] border border-emerald-400/25 tabular-nums">
            {safeIndex + 1} / {totalSlides}
          </span>

          <button
            type="button"
            onClick={toggleMusic}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isMusicPlaying
                ? 'bg-emerald-400 border-emerald-300 text-[#031612] font-bold'
                : autoplayBlocked
                ? 'bg-amber-400/20 border-amber-400/50 text-amber-200 animate-pulse'
                : 'bg-[#07271F] border-emerald-400/25 text-emerald-100 hover:text-white'
            }`}
          >
            {isMusicPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {isMusicPlaying ? 'Music On' : autoplayBlocked ? 'Tap for Music' : 'Music'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSlideGrid((g) => !g)}
            className="px-3 py-1.5 rounded-xl bg-[#07271F] hover:bg-[#0A352A] border border-emerald-400/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer text-emerald-50"
          >
            <Grid className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden sm:inline">Slides</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-3 py-1.5 rounded-xl bg-[#07271F] hover:bg-[#0A352A] border border-emerald-400/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer text-emerald-50"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-emerald-300" /> : <Maximize2 className="w-3.5 h-3.5 text-emerald-300" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Main Projector Canvas */}
      <main className="relative z-10 flex-1 min-h-0 p-2.5 sm:p-4 lg:p-5 flex items-center justify-center overflow-hidden">
        <div
          key={currentSlide.id}
          className="relative w-full max-w-[1320px] h-full max-h-full rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-[#07271F] via-[#051D17] to-[#041612] px-5 py-4 sm:px-8 sm:py-6 shadow-2xl flex flex-col justify-center overflow-hidden"
        >
          <BotanicalLotusCorner className="absolute -top-6 -left-6 w-32 h-32 opacity-20 pointer-events-none" />
          <BotanicalLotusCorner className="absolute -bottom-6 -right-6 w-32 h-32 opacity-20 pointer-events-none" flipX />

          {/* SLIDE 1: COVER */}
          {currentSlide.kind === 'cover' && (
            <div className="relative z-10 text-center space-y-5 max-w-4xl mx-auto">
              <div className="flex items-center justify-center gap-4 sm:gap-6">
                <SpinningDnaHelix compact className="w-12 h-24 hidden sm:block" />
                <MvmLogo size="lg" />
                <SdgWheelSvg className="w-16 h-16 sm:w-20 sm:h-20" />
                <img
                  src="/assets/aistudio/sdg3_logo_9ab2d644.png"
                  alt="SDG 3"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#4c9f38] p-1.5 border border-emerald-300/40 shadow-lg"
                  referrerPolicy="no-referrer"
                />
                <SpinningDnaHelix compact className="w-12 h-24 hidden sm:block" />
              </div>

              <div>
                <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-amber-300 font-bold mb-1.5">
                  {schoolName} · Pondicherry
                </p>
                <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
                  {appTitle}
                  <span className="block font-heading text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 mt-1.5">
                    {classBadge}
                  </span>
                </h1>
                <p className="text-base sm:text-xl font-display italic text-emerald-100/85 mt-2">
                  &ldquo;{settings.tagline || 'Small Ideas. Big Changes.'}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl mx-auto">
                <div className="p-3 sm:p-4 rounded-2xl bg-[#031612]/80 border border-emerald-400/25">
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-emerald-300 tabular-nums">17</p>
                  <p className="text-xs text-emerald-100/80 mt-0.5 font-medium">Global Goals</p>
                </div>
                <div className="p-3 sm:p-4 rounded-2xl bg-[#031612]/80 border border-amber-400/25">
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-amber-300 tabular-nums">9</p>
                  <p className="text-xs text-emerald-100/80 mt-0.5 font-medium">Health Focus Areas</p>
                </div>
                <div className="p-3 sm:p-4 rounded-2xl bg-[#031612]/80 border border-emerald-400/25">
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-white tabular-nums">
                    {teams.filter((t) => !t.isDisplayOnly).length}
                    {teams.some((t) => Boolean(t.isDisplayOnly))
                      ? `+${teams.filter((t) => Boolean(t.isDisplayOnly)).length}`
                      : ''}
                  </p>
                  <p className="text-xs text-emerald-100/80 mt-0.5 font-medium">
                    {teams.some((t) => Boolean(t.isDisplayOnly))
                      ? 'Models & Class Displays'
                      : 'Student Models'}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#031612]/85 border border-amber-300/35 mx-auto">
                <img
                  src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
                  alt="Sai Roshan.P"
                  className="w-10 h-10 rounded-xl object-cover object-center bg-white border border-amber-300 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left leading-tight">
                  <p className="text-xs font-heading font-bold text-white">
                    Website Created By <span className="text-amber-300">Sai Roshan.P</span>
                  </p>
                  <p className="text-[10px] font-mono text-emerald-200">
                    IX-A · <span className="text-amber-200 font-bold">ASPL</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 2: WHAT ARE THE 17 SDGs (Simple & Clean) */}
          {currentSlide.kind === 'what-is-sdg' && (
            <div className="relative z-10 flex flex-col justify-between gap-3 h-full max-h-full">
              <div className="flex items-center justify-between gap-4 border-b border-emerald-400/20 pb-2.5 shrink-0">
                <div className="space-y-1 max-w-4xl">
                  <div className="flex items-center gap-2 text-xs font-mono text-emerald-300 font-bold uppercase tracking-wider">
                    <Globe className="w-3.5 h-3.5" />
                    <span>United Nations Global Plan</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-3xl font-bold text-white leading-tight">
                    What Are the 17 Global Goals (SDGs)?
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-100/85 leading-snug">
                    In 2015, <strong className="text-white">193 countries</strong> agreed on{' '}
                    <strong className="text-emerald-300">17 simple goals</strong> to keep people healthy, protect nature, and build a better world by <strong className="text-amber-300">2030</strong>.
                  </p>
                </div>
                <SdgWheelSvg className="w-16 h-16 shrink-0 hidden md:block" />
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 flex-1 items-center content-center">
                {UN_17_SDGS.map((goal) => (
                  <SdgGoalTile key={goal.number} goal={goal} isSelected={goal.number === 3} />
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 3: HOW SDGs STARTED (Simple Timeline) */}
          {currentSlide.kind === 'sdg-history' && (
            <div className="relative z-10 flex flex-col justify-center gap-4 h-full">
              <div className="border-b border-emerald-400/20 pb-3 shrink-0">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-300 font-bold uppercase tracking-wider mb-1">
                  <History className="w-4 h-4" />
                  <span>Brief History (1987 – 2015)</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                  How the Global Goals Started
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
                  Proposed by <strong className="text-amber-300">Paula Caballero</strong> of Colombia in 2012 and adopted worldwide in 2015.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {SDG_HISTORY_TIMELINE.map((item) => (
                  <div
                    key={item.year}
                    className="p-3.5 rounded-2xl bg-[#031612]/85 border border-emerald-400/25 flex flex-col justify-between space-y-2"
                  >
                    <div>
                      <span className="text-xl sm:text-2xl font-heading font-extrabold text-emerald-300 tabular-nums">
                        {item.year}
                      </span>
                      <h3 className="font-heading font-bold text-xs sm:text-sm text-white mt-1 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[11px] font-semibold text-amber-300 mt-1">
                        {item.figure}
                      </p>
                    </div>
                    <p className="text-xs text-emerald-100/75 leading-relaxed line-clamp-4">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 4: SDG 3 HEALTH AREAS */}
          {currentSlide.kind === 'sdg3-subdomains' && (
            <div className="relative z-10 flex flex-col justify-center gap-3.5 h-full">
              <div className="flex items-center justify-between gap-4 border-b border-emerald-400/20 pb-2.5 shrink-0">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-emerald-300 font-bold uppercase tracking-wider mb-0.5">
                    <HeartPulse className="w-4 h-4" />
                    <span>Class 9-A Theme</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-3xl font-bold text-white">
                    SDG 3: Good Health &amp; Well-being
                  </h2>
                </div>
                <img
                  src="/assets/aistudio/sdg3_logo_9ab2d644.png"
                  alt="SDG 3"
                  className="w-14 h-14 rounded-xl bg-[#4c9f38] p-1 shrink-0 border border-emerald-300/35"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SDG3_SUBDOMAINS.map((sub) => {
                  const mappedTeams = teams.filter((t) => t.subdomainId === sub.id);
                  return (
                    <div
                      key={sub.id}
                      className="p-3 rounded-2xl bg-[#031612]/85 border border-emerald-400/25 flex flex-col justify-between space-y-1.5"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300 font-semibold">
                          <span>{sub.targetRef}</span>
                          <span className="text-amber-300">{mappedTeams.length} Teams</span>
                        </div>
                        <h3 className="font-heading font-bold text-xs sm:text-sm text-white mt-0.5 leading-snug">
                          {sub.name}
                        </h3>
                      </div>
                      <p className="text-[11px] text-emerald-200/85 font-semibold pt-1.5 border-t border-emerald-400/15 truncate">
                        {mappedTeams.length > 0
                          ? mappedTeams.map((t) => `#${t.number} ${t.name}`).join(' · ')
                          : 'Health Focus Area'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SLIDES 5+: BIG MODEL MAKING VIDEO (LEFT 7 COLS) + SIMPLE CLEAR POINTS (RIGHT 5 COLS) */}
          {currentSlide.kind === 'team' && (
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center h-full max-h-full">
              {/* Left 7 cols: LARGE Widescreen Model Making Video + Clean Student Bar Below */}
              <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
                <MakingShowcaseMedia
                  team={currentSlide.team}
                  heightClass="h-56 sm:h-72 lg:h-[360px] xl:h-[420px]"
                  showTopMeta={true}
                  showTitlePlate={false}
                  showReelBadge={false}
                  roundedClass="rounded-2xl border-2 border-emerald-400/45 shadow-xl"
                  loopVideo={!isAutoPlay}
                  onMediaStatus={setMediaStatus}
                  onVideoEnded={() => {
                    if (isAutoPlay) {
                      nextSlide();
                    }
                  }}
                />

                {/* Clean Student Innovators & 4-Letter Code Bar Below Big Video */}
                <div className="p-3 rounded-2xl bg-[#031612]/90 border border-emerald-400/30 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    {currentSlide.team.members.map((m, i) => (
                      <div key={i} className="flex items-center gap-2.5">
                        <img
                          src={m.photoUrl}
                          alt={m.name}
                          decoding="async"
                          onError={(e) => {
                            const fallback = getFallbackMemberPhotoUrl(m.name, m.photoUrl);
                            if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                          }}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover object-top border-2 border-emerald-400/80 shrink-0 bg-[#07271F]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="leading-tight">
                          <p className="text-xs sm:text-sm font-heading font-bold text-white">{m.name}</p>
                          <p className="text-[11px] text-emerald-300 font-medium">
                            {currentSlide.team.isDisplayOnly
                              ? m.role || 'Credits: Team IX-A (All Students)'
                              : 'Class 9-A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-200 hidden sm:inline">
                      {currentSlide.team.isDisplayOnly ? 'Special Display' : 'Booth Code'}
                    </span>
                    <div
                      className={`px-4 py-1.5 rounded-xl font-mono text-xl sm:text-2xl font-extrabold tracking-[0.2em] ${
                        currentSlide.team.isDisplayOnly
                          ? 'bg-gradient-to-r from-amber-300 to-rose-300 text-[#031612]'
                          : 'bg-gradient-to-r from-emerald-400 to-teal-300 text-[#031612]'
                      }`}
                    >
                      {currentSlide.team.code}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Simple, Easy-to-Understand Text */}
              <div className="lg:col-span-5 space-y-3.5">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold truncate">
                    {currentSlide.team.isDisplayOnly
                      ? `IX-A DISPLAY SHOWCASE · ${currentSlide.team.subdomainName}`
                      : currentSlide.team.subdomainName}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white mt-1 leading-tight">
                    {currentSlide.team.name}
                  </h2>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-400/30">
                  <p className="text-[11px] font-mono uppercase text-rose-300 font-bold mb-1">
                    The Problem
                  </p>
                  <p className="text-xs sm:text-sm text-emerald-50/95 leading-relaxed line-clamp-3">
                    {currentSlide.team.problem}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-400/10 border border-emerald-400/30">
                  <p className="text-[11px] font-mono uppercase text-emerald-300 font-bold mb-1">
                    How It Works
                  </p>
                  <p className="text-xs sm:text-sm text-emerald-50/95 leading-relaxed line-clamp-3">
                    {currentSlide.team.solution}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#031612]/85 border border-emerald-400/25 space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                    Key Highlights
                  </p>
                  <ul className="space-y-1.5">
                    {(currentSlide.team.pptBullets && currentSlide.team.pptBullets.length > 0
                      ? currentSlide.team.pptBullets
                      : currentSlide.team.features
                    )
                      .slice(0, 3)
                      .map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-white/95">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{point}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* FINAL SLIDE */}
          {currentSlide.kind === 'closing' && (
            <div className="relative z-10 text-center space-y-5 max-w-3xl mx-auto">
              <div className="flex items-center justify-center gap-4">
                <SpinningDnaHelix compact className="w-10 h-20" />
                <div className="w-16 h-16 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
                  <KeyRound className="w-8 h-8" />
                </div>
                <SpinningDnaHelix compact className="w-10 h-20" />
              </div>

              <div>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
                  Thank You for Visiting Class 9-A!
                </h2>
                <p className="text-sm sm:text-lg text-emerald-100/85 mt-2.5 leading-relaxed">
                  Type any booth’s <strong className="text-emerald-300">4-letter code</strong> on your phone to view their model and vote <strong className="text-amber-300">1–5 stars</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#031612]/85 border border-amber-300/40 inline-flex items-center gap-4 text-left mx-auto">
                <img
                  src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
                  alt="Sai Roshan.P"
                  className="w-16 h-16 rounded-2xl object-cover object-center bg-white border-2 border-amber-300"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
                    Website Created By · IX-A · ASPL
                  </p>
                  <p className="text-lg font-heading font-bold text-white">Sai Roshan.P</p>
                  <p className="text-xs text-emerald-100/75">
                    {schoolName}, Pondicherry
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Clean Bottom Projector Bar */}
      <footer className="relative z-20 px-4 sm:px-7 py-2 border-t border-emerald-400/20 bg-[#051D17] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevSlide}
            className="px-3.5 py-1.5 rounded-xl bg-[#07271F] hover:bg-[#0A352A] border border-emerald-400/25 text-xs font-bold flex items-center gap-1 cursor-pointer text-white"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAutoPlay((p) => !p)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              isAutoPlay
                ? 'bg-emerald-400 text-[#031612]'
                : 'bg-[#07271F] border border-emerald-400/25 text-white hover:bg-[#0A352A]'
            }`}
          >
            {isAutoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoPlay ? 'Playing' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={nextSlide}
            className="px-3.5 py-1.5 rounded-xl bg-[#07271F] hover:bg-[#0A352A] border border-emerald-400/25 text-xs font-bold flex items-center gap-1 cursor-pointer text-white"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleMusic}
            className="hidden sm:flex px-3 py-1.5 rounded-xl bg-[#07271F] hover:bg-[#0A352A] border border-emerald-400/25 text-xs font-semibold items-center gap-1.5 cursor-pointer text-emerald-100"
          >
            {isMusicPlaying ? <Volume2 className="w-4 h-4 text-emerald-300" /> : <VolumeX className="w-4 h-4 text-emerald-200/50" />}
            <span>{isMusicPlaying ? 'Music On' : 'Music Off'}</span>
          </button>
        </div>

        {/* Slide Progress Bar */}
        <div className="hidden md:flex flex-1 max-w-md items-center gap-3">
          <div className="flex-1 h-1.5 rounded-full bg-emerald-950 overflow-hidden border border-emerald-400/15">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-300"
              style={{ width: `${((safeIndex + 1) / Math.max(totalSlides, 1)) * 100}%` }}
            />
          </div>
          <span className="text-[11px] font-mono text-emerald-200 tabular-nums">
            {safeIndex + 1}/{totalSlides}
          </span>
        </div>

        <span className="text-[11px] sm:text-xs font-mono font-bold text-amber-200/95 shrink-0">
          Sai Roshan.P · IX-A · ASPL
        </span>
      </footer>

      {/* Quick Jump Slide Drawer */}
      {showSlideGrid && (
        <div className="fixed inset-0 z-30 bg-[#031612]/96 backdrop-blur-md p-6 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="flex items-center justify-between border-b border-emerald-400/20 pb-3">
              <h3 className="font-heading font-bold text-lg text-white">
                Select Slide ({totalSlides})
              </h3>
              <button
                type="button"
                onClick={() => setShowSlideGrid(false)}
                className="p-2 rounded-xl bg-[#07271F] text-white hover:bg-[#0A352A] border border-emerald-400/25 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSlideIndex(idx);
                    setShowSlideGrid(false);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'bg-emerald-400 border-emerald-300 text-[#031612] shadow-md'
                      : 'bg-[#07271F] border-emerald-400/20 text-white hover:border-emerald-400/50'
                  }`}
                >
                  <p className={`text-xs font-mono font-bold ${idx === safeIndex ? 'text-[#04211B]' : 'text-emerald-300'}`}>
                    Slide {idx + 1}
                  </p>
                  <p className="text-sm font-heading font-bold mt-0.5 truncate">
                    {s.label}
                  </p>
                  {s.kind === 'team' && (
                    <p className={`text-[11px] mt-1 truncate ${idx === safeIndex ? 'text-[#051D17]' : 'text-emerald-100/70'}`}>
                      {s.team.code} · {s.team.members.map((m) => m.name).join(' & ')}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
