import React, { useState, useEffect, useRef } from 'react';
import { Film, Sparkles, Star } from 'lucide-react';
import { ProjectTeam } from '../data/projectsData';
import {
  isKnownBrokenMediaUrl,
  markBrokenMediaUrl,
  getFallbackTeamImageUrl,
} from '../utils/mediaPreloader';

interface MakingShowcaseMediaProps {
  team: ProjectTeam;
  heightClass?: string;
  showTopMeta?: boolean;
  showTitlePlate?: boolean;
  showReelBadge?: boolean;
  roundedClass?: string;
  loopVideo?: boolean;
  onVideoEnded?: () => void;
  onMediaStatus?: (status: { hasPlayableVideo: boolean; isPlaying: boolean; durationSec: number }) => void;
}

/**
 * Displays a team's configurable model-making MP4 reel (when uploaded by admin)
 * layered cleanly over the instant-load model photo so there is ZERO black buffering flash.
 * Falls back instantaneously to a smooth Ken Burns showcase if no video or missing URL.
 */
export const MakingShowcaseMedia: React.FC<MakingShowcaseMediaProps> = ({
  team,
  heightClass = 'h-60 sm:h-72',
  showTopMeta = true,
  showTitlePlate = true,
  showReelBadge = true,
  roundedClass = '',
  loopVideo = true,
  onVideoEnded,
  onMediaStatus,
}) => {
  const [videoFailed, setVideoFailed] = useState<boolean>(() =>
    isKnownBrokenMediaUrl(team.makingMediaUrl)
  );
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [videoReady, setVideoReady] = useState<boolean>(false);
  const [videoProgressPct, setVideoProgressPct] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const endedFiredRef = useRef<boolean>(false);

  const dur = Math.max(2, Math.min(30, Number(team.makingDurationSec) || 5));

  useEffect(() => {
    const knownBroken = isKnownBrokenMediaUrl(team.makingMediaUrl);
    setVideoFailed(knownBroken);
    setImgFailed(false);
    setVideoReady(false);
    setVideoProgressPct(0);
    endedFiredRef.current = false;
  }, [team.id, team.makingMediaUrl, team.imageUrl]);

  const hasVideo = Boolean(team.makingMediaUrl && !videoFailed);
  const resolvedBaseImg =
    imgFailed || !team.imageUrl ? getFallbackTeamImageUrl(team) : team.imageUrl;
  const shouldRenderTitlePlate = showTitlePlate && (!team.bannerHasBakedTitle || (hasVideo && videoReady));
  const durationStyle = { '--reel-duration': `${dur}s` } as React.CSSProperties;

  useEffect(() => {
    onMediaStatus?.({
      hasPlayableVideo: hasVideo,
      isPlaying: hasVideo && videoReady,
      durationSec: dur,
    });
  }, [hasVideo, videoReady, dur, onMediaStatus]);

  useEffect(() => {
    if (!hasVideo) return;
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.currentTime = 0;
    el.play().catch(() => {
      // Autoplay fallback handled silently by muted/playsInline attributes
    });
  }, [hasVideo, team.id, team.makingMediaUrl]);

  return (
    <div className={`relative ${heightClass} ${roundedClass} bg-[#031612] overflow-hidden`}>
      {/* Instant-load base image layer prevents any black flash while video buffers or on fallback */}
      {resolvedBaseImg ? (
        <img
          src={resolvedBaseImg}
          alt={`${team.name} — ${team.title}`}
          loading="eager"
          decoding="async"
          onError={() => {
            if (!imgFailed) setImgFailed(true);
          }}
          style={durationStyle}
          className={`w-full h-full object-cover ${
            hasVideo && videoReady ? '' : 'animate-ken-burns-5s will-change-transform'
          }`}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#031612]" />
      )}

      {/* Hardware-accelerated MP4 reel layered directly on top once first frame is decoded */}
      {hasVideo && (
        <video
          ref={videoRef}
          key={`${team.id}-${team.makingMediaUrl}`}
          src={team.makingMediaUrl}
          autoPlay
          loop={loopVideo}
          muted
          playsInline
          preload="auto"
          onLoadedData={() => {
            setVideoReady(true);
            const el = videoRef.current;
            if (el && el.paused) {
              el.muted = true;
              el.play().catch(() => {});
            }
          }}
          onPlaying={() => setVideoReady(true)}
          onTimeUpdate={() => {
            const el = videoRef.current;
            if (!el || !el.duration || !Number.isFinite(el.duration)) return;
            setVideoProgressPct(Math.min(100, (el.currentTime / el.duration) * 100));
          }}
          onEnded={() => {
            setVideoProgressPct(100);
            if (!endedFiredRef.current) {
              endedFiredRef.current = true;
              onVideoEnded?.();
            }
          }}
          onError={() => {
            markBrokenMediaUrl(team.makingMediaUrl);
            setVideoFailed(true);
            setVideoReady(false);
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Framing gradient scrim for sharp legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-[#031612]/85 pointer-events-none" />

      {/* Top Row: Booth Code + Dynamic Duration Reel tag + Rating (Zero backdrop-blur over video for 60fps phone smoothness) */}
      {showTopMeta && (
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#031612]/90 text-white border border-emerald-400/40 tracking-wider">
              #{String(team.number).padStart(2, '0')} · {team.code}
            </span>
            {showReelBadge && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-400 text-[#031612]">
                {hasVideo && videoReady ? <Film className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                <span>{hasVideo && videoReady ? `${dur}s Video` : `${dur}s Model`}</span>
              </span>
            )}
          </div>

          {team.isDisplayOnly ? (
            <div className="flex items-center gap-1 text-[11px] text-amber-200 font-mono font-bold bg-[#031612]/90 px-2.5 py-1 rounded-lg border border-amber-300/45 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>IX-A Display</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-xs text-white font-mono font-bold bg-[#031612]/90 px-2.5 py-1 rounded-lg border border-amber-300/40 shrink-0">
              <Star
                className={`w-3.5 h-3.5 ${
                  team.ratingCount > 0 ? 'fill-[#FBBF24] text-[#FBBF24]' : 'text-emerald-200/50'
                }`}
              />
              <span className="tabular-nums">
                {team.ratingCount > 0 ? team.ratingAverage.toFixed(1) : '0.0'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Bottom Title / Caption Overlay */}
      {shouldRenderTitlePlate && (
        <div className="absolute bottom-0 inset-x-0 px-4 pb-3.5 pt-8 bg-gradient-to-t from-[#031612]/95 via-[#031612]/70 to-transparent z-10 pointer-events-none">
          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-amber-300 font-semibold truncate">
            {team.makingCaption || `${team.demoBadge ? `${team.demoBadge} · ` : ''}UN SDG 3 Showcase`}
          </p>
          <p className="font-heading font-bold text-base sm:text-lg text-white leading-tight truncate">
            {team.name}
          </p>
          <p className="text-xs font-medium text-emerald-100/90 truncate mt-0.5">
            {team.title}
          </p>
        </div>
      )}

      {/* Subtle Reel Progress Bar synced smoothly to live video playback or Ken Burns duration */}
      <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15 z-20 pointer-events-none">
        {hasVideo && videoReady && !loopVideo ? (
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400 transition-[width] duration-150 ease-linear"
            style={{ width: `${videoProgressPct}%` }}
          />
        ) : (
          <div
            key={`${team.id}-${dur}-${hasVideo && videoReady ? 'v' : 'i'}`}
            style={durationStyle}
            className="h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400 animate-reel-progress-5s"
          />
        )}
      </div>
    </div>
  );
};
