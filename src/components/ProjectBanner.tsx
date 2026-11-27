import React, { useState, useEffect } from 'react';
import { Star, Sparkles } from 'lucide-react';
import { ProjectTeam } from '../data/projectsData';
import { getFallbackTeamImageUrl } from '../utils/mediaPreloader';

interface ProjectBannerProps {
  team: ProjectTeam;
  heightClass?: string;
  showTopMeta?: boolean;
  showSubtitle?: boolean;
  hoverZoom?: boolean;
  roundedClass?: string;
}

/**
 * Renders every project's topic-correlated model banner with a crisp
 * bottom title plate displaying the student team name & SDG-3 title inside
 * the image frame (skipping overlay if AI already baked the title into JPEG).
 */
export const ProjectBanner: React.FC<ProjectBannerProps> = ({
  team,
  heightClass = 'h-44 sm:h-48',
  showTopMeta = true,
  showSubtitle = true,
  hoverZoom = true,
  roundedClass = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [team.id, team.imageUrl]);

  const showIntegratedTitlePlate = !team.bannerHasBakedTitle;
  const resolvedSrc =
    imgFailed || !team.imageUrl ? getFallbackTeamImageUrl(team) : team.imageUrl;

  return (
    <div className={`relative ${heightClass} ${roundedClass} bg-[#031612] overflow-hidden`}>
      {resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={`${team.name} — ${team.title}`}
          loading="eager"
          decoding="async"
          onError={() => {
            if (!imgFailed) setImgFailed(true);
          }}
          className={`w-full h-full object-cover ${
            hoverZoom ? 'group-hover:scale-105 transition-transform duration-500' : ''
          }`}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#031612]" />
      )}

      {/* Measured top + bottom scrims for crisp contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#031612]/90 pointer-events-none" />

      {/* Top Row: Booth Code & Live Rating (or IX-A Display pill) */}
      {showTopMeta && (
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#031612]/90 text-white border border-emerald-400/35 tracking-wider">
            #{String(team.number).padStart(2, '0')} · {team.code}
          </span>

          {team.isDisplayOnly ? (
            <div className="flex items-center gap-1 text-[11px] text-amber-200 font-mono font-bold bg-[#031612]/90 px-2.5 py-1 rounded-lg border border-amber-300/45">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>IX-A Display</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-xs text-white font-mono font-bold bg-[#031612]/90 px-2.5 py-1 rounded-lg border border-amber-300/35">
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

      {/* Integrated Banner Title Plate inside the image frame */}
      {showIntegratedTitlePlate && (
        <div className="absolute bottom-0 inset-x-0 px-3.5 pb-2.5 pt-6 bg-gradient-to-t from-[#031612]/95 via-[#031612]/70 to-transparent z-10">
          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-amber-300 font-semibold truncate">
            {team.isDisplayOnly
              ? `${team.demoBadge || 'Class IX-A Display'} · Non-Competitive`
              : `${team.demoBadge ? `${team.demoBadge} · ` : ''}UN SDG 3`}
          </p>
          <p className="font-heading font-bold text-sm sm:text-base text-white leading-tight truncate drop-shadow">
            {team.name}
          </p>
          {showSubtitle && (
            <p className="text-[11px] font-medium text-emerald-100/90 truncate mt-0.5">
              {team.title}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
