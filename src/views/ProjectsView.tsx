import React, { useState, useMemo } from 'react';
import { Search, KeyRound, ArrowRight, Sparkles } from 'lucide-react';
import { ProjectTeam, SDG3_SUBDOMAINS } from '../data/projectsData';
import { ProjectBanner } from '../components/ProjectBanner';
import { getFallbackMemberPhotoUrl } from '../utils/mediaPreloader';
import {
  BotanicalLotusCorner,
  FloralGarlandBanner,
  FloatingBioPetals
} from '../components/BioDecor';

interface ProjectsViewProps {
  teams: ProjectTeam[];
  onSelectTeam: (team: ProjectTeam) => void;
  onOpenCodeModal: () => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  teams,
  onSelectTeam,
  onOpenCodeModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSubdomain, setActiveSubdomain] = useState<string>('all');

  const filteredTeams = useMemo(() => {
    return teams.filter(team => {
      const matchesSubdomain = activeSubdomain === 'all' || team.subdomainId === activeSubdomain;
      const term = searchTerm.toLowerCase().trim();
      if (!term) return matchesSubdomain;

      const matchesSearch =
        team.name.toLowerCase().includes(term) ||
        team.title.toLowerCase().includes(term) ||
        team.code.toLowerCase().includes(term) ||
        team.subdomainName.toLowerCase().includes(term) ||
        team.members.some(m => m.name.toLowerCase().includes(term));

      return matchesSubdomain && matchesSearch;
    });
  }, [teams, searchTerm, activeSubdomain]);

  return (
    <div className="space-y-5 pb-24 md:pb-12 animate-in fade-in duration-300">
      {/* Lush Botanical Gallery Header */}
      <div className="conservatory-card rounded-3xl p-5 sm:p-6 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-emerald-400/35">
        <BotanicalLotusCorner className="absolute -top-7 -left-7 w-28 h-28 opacity-45 pointer-events-none" />
        <BotanicalLotusCorner flipX className="absolute -bottom-7 -right-7 w-28 h-28 opacity-45 pointer-events-none rotate-180" />
        <FloatingBioPetals className="absolute inset-0 w-full h-full opacity-45 pointer-events-none" />

        <div className="relative z-10">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Project Gallery
          </h1>
          <p className="text-xs sm:text-sm text-emerald-200/85 mt-1">
            {(() => {
              const boothCount = teams.filter((t) => !t.isDisplayOnly).length;
              const displayCount = teams.filter((t) => Boolean(t.isDisplayOnly)).length;
              return displayCount > 0
                ? `Explore ${boothCount} student health booths & ${displayCount} Class 9-A showcases`
                : `Explore all ${teams.length} student health innovations from Class 9-A`;
            })()}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCodeModal}
          className="relative z-10 flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-amber-300 via-emerald-300 to-rose-300 hover:brightness-105 text-[#031612] text-xs sm:text-sm font-extrabold transition-all cursor-pointer shadow-[0_0_20px_rgba(52,211,153,0.3)] shrink-0"
        >
          <KeyRound className="w-4 h-4" />
          <span className="font-mono">ENTER 4-LETTER CODE</span>
        </button>
      </div>

      <FloralGarlandBanner className="-my-2" />

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300" />
        <input
          type="text"
          placeholder="Search by project, student name (e.g. Sarvesh, Kirushika, Sai Roshan) or code..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-[#06241D] border border-emerald-400/25 rounded-2xl text-sm text-white placeholder-emerald-200/50 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all"
        />
      </div>

      {/* SDG 3 Subdomain Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveSubdomain('all')}
          className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeSubdomain === 'all'
              ? 'bg-emerald-400 text-[#031612] font-bold shadow-sm'
              : 'bg-[#072820] text-emerald-100/80 hover:bg-[#0B392E] border border-emerald-400/25'
          }`}
        >
          All Projects ({teams.length})
        </button>
        {SDG3_SUBDOMAINS.map(sub => {
          const count = teams.filter(t => t.subdomainId === sub.id).length;
          if (count === 0) return null;
          const isActive = activeSubdomain === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setActiveSubdomain(sub.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isActive
                  ? 'bg-emerald-400 text-[#031612] font-bold shadow-sm'
                  : 'bg-[#072820] text-emerald-100/80 hover:bg-[#0B392E] border border-emerald-400/25'
              }`}
            >
              <span>{sub.name}</span>
              <span className="text-[10px] opacity-80 font-mono">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Project Cards Grid */}
      {filteredTeams.length === 0 ? (
        <div className="conservatory-card rounded-2xl p-8 text-center">
          <p className="text-emerald-100/80 text-sm mb-2">No projects match your search criteria.</p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setActiveSubdomain('all');
            }}
            className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredTeams.map((team) => (
            <div
              key={team.id}
              onClick={() => onSelectTeam(team)}
              className="conservatory-card-interactive rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group"
            >
              {/* Project Scientific Model Visual Banner WITH Title */}
              <ProjectBanner
                team={team}
                heightClass="h-44 sm:h-48"
                showTopMeta={true}
                showSubtitle={true}
              />

              {/* Card Content */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-mono font-bold bg-gradient-to-r from-amber-300 via-rose-300 to-emerald-300 bg-clip-text text-transparent truncate">
                      {team.subdomainName}
                    </p>
                    {team.isDisplayOnly ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-300 shrink-0">
                        <Sparkles className="w-3 h-3" />
                        <span>Display Only</span>
                      </span>
                    ) : (
                      team.ratingCount > 0 && (
                        <span className="text-[11px] font-mono font-bold text-amber-300 shrink-0 tabular-nums">
                          ★ {team.ratingAverage.toFixed(1)} ({team.ratingCount})
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-xs sm:text-[13px] text-white font-semibold line-clamp-1">
                    {team.pptHeadline || team.title}
                  </p>
                  <p className="text-xs text-emerald-100/85 line-clamp-2 leading-relaxed">
                    {team.solution}
                  </p>
                </div>

                {/* Clear Non-Overlapping Student Faces & Names */}
                <div className="pt-3 border-t border-emerald-400/20 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    {team.members.map((member, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          onError={(e) => {
                            const fallback = getFallbackMemberPhotoUrl(member.name, member.photoUrl);
                            if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                          }}
                          className="w-11 h-11 rounded-full object-cover object-top border-2 border-amber-300/80 shrink-0 bg-[#0A3429]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="leading-tight">
                          <p className="text-xs font-bold text-white">
                            {member.name}
                          </p>
                          <p className="text-[10px] text-emerald-300">
                            {member.role || 'Class 9-A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-emerald-300 font-bold pt-1">
                    <span>
                      {team.code === 'WHEL'
                        ? 'Spin & Explore Wellness Display'
                        : team.isDisplayOnly
                        ? 'Open Special Display Showcase'
                        : 'Open Project Story & Model'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-amber-300 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
