import React from 'react';
import { Home, LayoutGrid, Globe2, Trophy, KeyRound } from 'lucide-react';

interface BottomNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenCodeModal: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  setCurrentTab,
  onOpenCodeModal,
}) => {
  const isSdgActive = currentTab === 'sdg-academy' || currentTab === 'sdg3';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#041B16]/96 backdrop-blur-xl border-t border-emerald-400/25 px-2 py-1 shadow-[0_-8px_32px_rgba(0,0,0,0.45)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto gap-1">
        {/* 1. Home */}
        <button
          type="button"
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl gap-0.5 transition-colors cursor-pointer ${
            currentTab === 'home'
              ? 'text-emerald-300 bg-emerald-400/15 font-bold'
              : 'text-emerald-100/70 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Home</span>
        </button>

        {/* 2. Projects */}
        <button
          type="button"
          onClick={() => setCurrentTab('projects')}
          className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl gap-0.5 transition-colors cursor-pointer ${
            currentTab === 'projects'
              ? 'text-emerald-300 bg-emerald-400/15 font-bold'
              : 'text-emerald-100/70 hover:text-white'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Projects</span>
        </button>

        {/* 3. Radiant Center Team Code Spotlight */}
        <button
          type="button"
          onClick={onOpenCodeModal}
          className="flex flex-col items-center justify-center min-h-[48px] py-1 px-1.5 rounded-2xl bg-gradient-to-tr from-emerald-400 via-teal-300 to-amber-300 text-[#031612] shadow-[0_0_20px_rgba(52,211,153,0.45)] active:scale-95 transition-transform cursor-pointer"
          aria-label="Enter 4-Letter Team Code"
        >
          <KeyRound className="w-5 h-5 stroke-[2.4]" />
          <span className="text-[10px] font-extrabold font-mono tracking-tight leading-none mt-0.5">
            Code
          </span>
        </button>

        {/* 4. SDGs Hub */}
        <button
          type="button"
          onClick={() => setCurrentTab('sdg-academy')}
          className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl gap-0.5 transition-colors cursor-pointer ${
            isSdgActive
              ? 'text-emerald-300 bg-emerald-400/15 font-bold'
              : 'text-emerald-100/70 hover:text-white'
          }`}
        >
          <Globe2 className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">SDGs</span>
        </button>

        {/* 5. Results / Leaderboard */}
        <button
          type="button"
          onClick={() => setCurrentTab('leaderboard')}
          className={`flex flex-col items-center justify-center min-h-[46px] rounded-xl gap-0.5 transition-colors cursor-pointer ${
            currentTab === 'leaderboard'
              ? 'text-emerald-300 bg-emerald-400/15 font-bold'
              : 'text-emerald-100/70 hover:text-white'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Results</span>
        </button>
      </div>
    </nav>
  );
};
