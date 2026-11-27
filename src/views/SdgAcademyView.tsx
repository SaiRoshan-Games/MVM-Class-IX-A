import React, { useState } from 'react';
import { Globe, HeartPulse, ArrowRight, CheckCircle2, History } from 'lucide-react';
import { UN_17_SDGS, UNGoal, SDG_HISTORY_TIMELINE } from '../data/projectsData';
import { SdgGoalTile, SdgWheelSvg } from '../components/SdgGoalTile';
import {
  BotanicalLotusCorner,
  FloralGarlandBanner,
  FloatingBioPetals
} from '../components/BioDecor';

interface SdgAcademyViewProps {
  onGoToSdg3: () => void;
}

export const SdgAcademyView: React.FC<SdgAcademyViewProps> = ({ onGoToSdg3 }) => {
  const [selectedGoal, setSelectedGoal] = useState<UNGoal>(UN_17_SDGS[2]);

  return (
    <div className="space-y-6 pb-24 md:pb-12 animate-in fade-in duration-300">
      {/* Academy Header Banner */}
      <div className="conservatory-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-emerald-400/35">
        <BotanicalLotusCorner className="absolute -top-6 -left-6 w-32 h-32 opacity-40 pointer-events-none" />
        <BotanicalLotusCorner className="absolute -top-6 -right-6 w-36 h-36 opacity-45 pointer-events-none" flipX />
        <FloatingBioPetals className="absolute inset-0 w-full h-full opacity-45 pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-emerald-300 mb-3">
              <Globe className="w-4 h-4 text-amber-300" />
              <span>UNITED NATIONS 2030 AGENDA · ADOPTED 2015</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight mb-3 text-balance">
              What are the Sustainable Development Goals?
            </h1>
            <p className="text-sm text-emerald-100/85 leading-relaxed mb-5">
              The Sustainable Development Goals (SDGs) are 17 global goals adopted by all 193 United Nations Member States in <strong className="text-white">September 2015</strong> to create a better, fairer, and healthier world for all people and the planet by 2030.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGoToSdg3}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-105 text-[#031612] text-xs sm:text-sm font-extrabold transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <HeartPulse className="w-4 h-4" />
                <span>Explore SDG 3 &amp; Class 9-A Projects</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>17 Goals · 169 Targets</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 shrink-0 self-center md:self-auto">
            <SdgWheelSvg className="w-28 h-28 sm:w-32 sm:h-32" />
            <span className="text-[11px] font-mono text-emerald-200">17 Global Goals</span>
          </div>
        </div>
      </div>

      <FloralGarlandBanner className="-my-2" />

      {/* Selected Goal Spotlight Panel */}
      <div
        className="conservatory-card rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
        style={{ borderColor: `${selectedGoal.color}88` }}
      >
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0">
            <SdgGoalTile goal={selectedGoal} />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono text-amber-300 font-semibold">
              Goal {selectedGoal.number} of 17 {selectedGoal.number === 3 ? '· Class 9-A Exhibition Theme' : ''}
            </div>
            <h2 className="text-lg sm:text-xl font-heading font-bold text-white">
              {selectedGoal.title}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              {selectedGoal.description}
            </p>
            <p className="text-xs text-emerald-300 pt-1">
              <strong className="text-white">2030 Target Focus:</strong> {selectedGoal.targetSummary}
            </p>
          </div>
        </div>

        {selectedGoal.number === 3 && (
          <button
            type="button"
            onClick={onGoToSdg3}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#031612] font-bold text-xs whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>Open SDG 3 Explorer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Official UN SDG 17-Tile Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-heading font-bold text-white">
              The 17 Sustainable Development Goals
            </h2>
            <p className="text-xs text-emerald-200/80">
              Tap any official SDG tile below to inspect its 2030 mandate
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
          {UN_17_SDGS.map((goal) => (
            <SdgGoalTile
              key={goal.number}
              goal={goal}
              isSelected={selectedGoal.number === goal.number}
              onClick={() => setSelectedGoal(goal)}
            />
          ))}
        </div>
      </div>

      {/* Who Discovered & Created the SDGs (1987 - 2015 History) */}
      <div className="conservatory-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-amber-300 shrink-0" />
          <div>
            <h3 className="text-base sm:text-lg font-heading font-bold text-white">
              Who Created &amp; Discovered the SDGs? (1987 – 2015)
            </h3>
            <p className="text-xs text-emerald-200/80">
              Proposed by Paula Caballero at Rio+20 (2012) &amp; built on Dr. Gro Harlem Brundtland&apos;s 1987 sustainability foundation
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SDG_HISTORY_TIMELINE.map((item) => (
            <div
              key={item.year}
              className="p-3.5 rounded-xl bg-[#041A15]/90 border border-emerald-400/25 space-y-1.5"
            >
              <span className="text-lg font-heading font-extrabold text-emerald-300 tabular-nums">
                {item.year}
              </span>
              <h4 className="font-heading font-bold text-xs text-white leading-snug">
                {item.title}
              </h4>
              <p className="text-[11px] font-semibold text-amber-300">
                {item.figure}
              </p>
              <p className="text-[11px] text-emerald-100/80 leading-relaxed">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
