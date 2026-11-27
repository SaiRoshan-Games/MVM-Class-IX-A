import React, { useState, useEffect } from 'react';
import {
  HeartPulse,
  Baby,
  ShieldAlert,
  Activity,
  Brain,
  Navigation,
  AlertTriangle,
  Stethoscope,
  Pill,
  Leaf,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { SDG3_SUBDOMAINS, ProjectTeam } from '../data/projectsData';
import { ProjectBanner } from '../components/ProjectBanner';
import { getFallbackMemberPhotoUrl } from '../utils/mediaPreloader';
import {
  SpinningDnaHelix,
  BotanicalLotusCorner,
  FloralGarlandBanner,
  FloatingBioPetals
} from '../components/BioDecor';

interface Sdg3ExplorerViewProps {
  teams: ProjectTeam[];
  onSelectTeam: (team: ProjectTeam) => void;
  initialSubdomainId?: string | 'all';
}

const getSubdomainIcon = (iconName: string, className: string) => {
  switch (iconName) {
    case 'Baby': return <Baby className={className} />;
    case 'ShieldAlert': return <ShieldAlert className={className} />;
    case 'Activity': return <Activity className={className} />;
    case 'Brain': return <Brain className={className} />;
    case 'Navigation': return <Navigation className={className} />;
    case 'AlertTriangle': return <AlertTriangle className={className} />;
    case 'Stethoscope': return <Stethoscope className={className} />;
    case 'Pill': return <Pill className={className} />;
    case 'Leaf': return <Leaf className={className} />;
    default: return <HeartPulse className={className} />;
  }
};

export const Sdg3ExplorerView: React.FC<Sdg3ExplorerViewProps> = ({
  teams,
  onSelectTeam,
  initialSubdomainId = 'all',
}) => {
  const [selectedSubdomainId, setSelectedSubdomainId] = useState<string | 'all'>(initialSubdomainId);
  const [showAllDomainsDrawer, setShowAllDomainsDrawer] = useState<boolean>(false);

  useEffect(() => {
    setSelectedSubdomainId(initialSubdomainId);
  }, [initialSubdomainId]);

  const activeSubdomain = SDG3_SUBDOMAINS.find((s) => s.id === selectedSubdomainId) || null;
  const filteredTeams = selectedSubdomainId === 'all'
    ? teams
    : teams.filter(t => t.subdomainId === selectedSubdomainId);

  return (
    <div className="space-y-5 pb-24 md:pb-12 animate-in fade-in duration-300">
      {/* Compact Top SDG 3 Conservatory Header */}
      <div className="conservatory-card rounded-3xl p-5 sm:p-7 relative overflow-hidden border border-emerald-400/35">
        <BotanicalLotusCorner className="absolute -top-7 -left-7 w-28 h-28 opacity-45 pointer-events-none" />
        <BotanicalLotusCorner flipX className="absolute -bottom-7 -right-7 w-28 h-28 opacity-45 pointer-events-none rotate-180" />
        <FloatingBioPetals className="absolute inset-0 w-full h-full opacity-45 pointer-events-none" />

        <div className="flex items-center justify-between gap-4 relative z-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-lg bg-[#4c9f38] flex items-center justify-center font-mono font-bold text-white text-xs shrink-0 shadow-sm">
                3
              </span>
              <span className="font-heading font-bold text-xs sm:text-sm tracking-wide text-emerald-300">
                UN SDG 3 · 9 HEALTHCARE SUBDOMAINS
              </span>
            </div>

            <h1 className="font-display text-xl sm:text-3xl font-bold text-white tracking-tight">
              Good Health and Well-being
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 mt-1 leading-relaxed">
              Tap any SDG 3 subdomain below to inspect its goal and explore Class 9-A student projects.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <SpinningDnaHelix className="w-10 h-20 hidden sm:block" compact />
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-emerald-400/40 shrink-0 bg-[#4c9f38] p-1 shadow-md">
              <img
                src="/assets/aistudio/sdg3_logo_9ab2d644.png"
                alt="SDG 3 Logo"
                className="w-full h-full object-contain rounded-xl"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </div>

      <FloralGarlandBanner className="-my-2" />

      {/* Subdomain Selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-heading font-bold text-white">
            Select SDG 3 Subdomain
          </h2>
          <button
            type="button"
            onClick={() => setShowAllDomainsDrawer((prev) => !prev)}
            className="px-3 py-1.5 min-h-[36px] rounded-xl bg-[#072820] hover:bg-[#0C3B2F] border border-emerald-400/30 text-[11px] font-semibold text-amber-300 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>{showAllDomainsDrawer ? 'Hide All 9 Matrix' : 'See All 9 Guide'}</span>
            {showAllDomainsDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Fast One-Thumb Horizontal Switcher (Super Easy on Phone) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 snap-x scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedSubdomainId('all')}
            className={`snap-start px-3.5 py-2.5 min-h-[44px] rounded-2xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-2 transition-all cursor-pointer ${
              selectedSubdomainId === 'all'
                ? 'bg-emerald-400 text-[#031612] shadow-sm'
                : 'bg-[#072820] text-emerald-100/85 border border-emerald-400/25 hover:bg-[#0C3B2F]'
            }`}
          >
            <HeartPulse className="w-4 h-4 shrink-0" />
            <span>All 9 Domains</span>
            <span className="text-[10px] font-mono opacity-80">({teams.length})</span>
          </button>

          {SDG3_SUBDOMAINS.map((sub) => {
            const isSelected = selectedSubdomainId === sub.id;
            const projectCount = teams.filter((t) => t.subdomainId === sub.id).length;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubdomainId(sub.id)}
                className={`snap-start px-3.5 py-2.5 min-h-[44px] rounded-2xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-400 text-[#031612] font-bold shadow-sm'
                    : 'bg-[#072820] text-emerald-100/85 border border-emerald-400/25 hover:border-emerald-300/50'
                }`}
              >
                <span className={isSelected ? 'text-[#031612]' : 'text-emerald-300'}>
                  {getSubdomainIcon(sub.iconName, 'w-4 h-4')}
                </span>
                <span>{sub.name}</span>
                <span className="text-[10px] font-mono opacity-75">({projectCount})</span>
              </button>
            );
          })}
        </div>

        {/* Active Subdomain Focused Card */}
        {activeSubdomain && (
          <div className="conservatory-card rounded-2xl p-4 sm:p-5 border-emerald-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
                {getSubdomainIcon(activeSubdomain.iconName, 'w-5 h-5')}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-emerald-300">
                    {activeSubdomain.targetRef}
                  </span>
                  <span className="text-[11px] text-emerald-300/40">·</span>
                  <span className="text-[11px] font-semibold text-amber-300">
                    {activeSubdomain.tagline}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base sm:text-lg text-white">
                  {activeSubdomain.name}
                </h3>
                <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                  {activeSubdomain.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedSubdomainId('all')}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#041A15] hover:bg-[#0B352B] border border-emerald-400/30 text-xs font-semibold text-white cursor-pointer shrink-0 self-start sm:self-center"
            >
              Show All Projects
            </button>
          </div>
        )}

        {/* Expandable 9-Domain Matrix */}
        {showAllDomainsDrawer && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1 animate-in fade-in duration-200">
            {SDG3_SUBDOMAINS.map((sub) => {
              const isSelected = selectedSubdomainId === sub.id;
              const projectCount = teams.filter(t => t.subdomainId === sub.id).length;

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setSelectedSubdomainId(isSelected ? 'all' : sub.id);
                    setShowAllDomainsDrawer(false);
                  }}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-400/15 ring-1 ring-emerald-400'
                      : 'bg-[#07261E] border-emerald-400/25 hover:border-emerald-300/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#041A15] border border-emerald-400/30 text-emerald-300">
                        {getSubdomainIcon(sub.iconName, 'w-4 h-4')}
                      </div>
                      <span className="text-[10px] font-mono text-amber-300">{sub.targetRef}</span>
                    </div>

                    <h3 className="font-heading font-bold text-sm text-white mb-0.5">{sub.name}</h3>
                    <p className="text-xs text-emerald-100/80 leading-relaxed line-clamp-2">{sub.description}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-emerald-400/20 flex items-center justify-between text-xs">
                    <span className="font-mono text-emerald-200 text-[11px]">
                      {projectCount} {projectCount === 1 ? 'Project' : 'Projects'}
                    </span>
                    <span className={`font-semibold flex items-center gap-1 ${isSelected ? 'text-amber-300' : 'text-emerald-300'}`}>
                      <span>{isSelected ? 'Selected' : 'Select'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Linked Student Projects Section */}
      <div className="pt-1">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="font-heading font-bold text-base sm:text-lg text-white">
              {activeSubdomain
                ? `Projects in ${activeSubdomain.name}`
                : 'All Class 9-A SDG 3 Projects'}
            </h3>
            <p className="text-xs text-emerald-200/80">
              Showing {filteredTeams.length} of {teams.length} student innovations
            </p>
          </div>
        </div>

        {filteredTeams.length === 0 ? (
          <div className="conservatory-card rounded-2xl p-6 text-center">
            <p className="text-sm text-emerald-100/80 mb-2">
              No projects are currently assigned to this SDG 3 subdomain.
            </p>
            <button
              type="button"
              onClick={() => setSelectedSubdomainId('all')}
              className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              View all projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTeams.map((team) => (
              <div
                key={team.id}
                onClick={() => onSelectTeam(team)}
                className="conservatory-card-interactive rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group"
              >
                <ProjectBanner
                  team={team}
                  heightClass="h-40 sm:h-44"
                  showTopMeta={true}
                  showSubtitle={true}
                />

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <p className="text-xs text-emerald-100/85 line-clamp-2 leading-relaxed">
                    {team.problem}
                  </p>

                  {/* Clear Student Face Avatars & Names */}
                  <div className="pt-2.5 border-t border-emerald-400/20 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {team.members.map((m, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <img
                            src={m.photoUrl}
                            alt={m.name}
                            onError={(e) => {
                              const fallback = getFallbackMemberPhotoUrl(m.name, m.photoUrl);
                              if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                            }}
                            className="w-9 h-9 rounded-full object-cover object-top border-2 border-emerald-400/70 shrink-0 bg-[#0A3429]"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-xs text-white font-semibold">{m.name}</span>
                        </div>
                      ))}
                    </div>
                    <ArrowRight className="w-4 h-4 text-amber-300 shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
