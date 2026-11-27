import React, { useState, useRef } from 'react';
import { KeyRound, Menu, X, Home, LayoutGrid, BookOpen, HeartPulse, Trophy, Info } from 'lucide-react';
import { MvmLogo } from './MvmLogo';
import { ExhibitionSettings } from '../hooks/useExhibitionData';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  openCodeModal: () => void;
  onSecretAdminTrigger: () => void;
  onOpenCredits: () => void;
  settings: ExhibitionSettings;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  openCodeModal,
  onSecretAdminTrigger,
  onOpenCredits,
  settings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logoTapTimestampsRef = useRef<number[]>([]);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'projects', label: 'Projects', icon: LayoutGrid },
    { id: 'sdg-academy', label: 'SDG Academy', icon: BookOpen },
    { id: 'sdg3', label: 'SDG 3', icon: HeartPulse },
    { id: 'leaderboard', label: 'Results', icon: Trophy },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  // Secret 5-tap gesture on the MVM logo within 2.5 seconds
  const handleLogoTap = () => {
    const now = Date.now();
    const recent = logoTapTimestampsRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    logoTapTimestampsRef.current = recent;

    if (recent.length >= 5) {
      logoTapTimestampsRef.current = [];
      setMobileMenuOpen(false);
      onSecretAdminTrigger();
      return;
    }

    setCurrentTab('home');
    setMobileMenuOpen(false);
  };

  const appTitle = settings.appTitle || 'MVM PROJECT DAY';
  const classBadge = settings.classBadge || '9-A';
  const schoolLine = settings.schoolName
    ? `${settings.schoolName}, Pondicherry`
    : 'Maharishi Vidya Mandir, Pondicherry';

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#041B16]/90 backdrop-blur-xl border-b border-emerald-400/20 shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Clean MVM Brand Wordmark */}
          <button
            type="button"
            onClick={handleLogoTap}
            className="flex items-center gap-2.5 sm:gap-3 text-left focus:outline-none group cursor-pointer min-w-0 flex-1 lg:flex-initial select-none"
          >
            <MvmLogo size="sm" className="group-hover:border-emerald-300 transition-colors shrink-0" />
            <div className="leading-tight min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-heading font-extrabold text-xs sm:text-base tracking-tight text-white group-hover:text-emerald-300 transition-colors truncate">
                  {appTitle}
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-emerald-400/15 text-emerald-300 border border-emerald-400/35 whitespace-nowrap shrink-0">
                  {classBadge}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-emerald-200/75 hidden sm:block truncate">
                {schoolLine}
              </p>
            </div>
          </button>

          {/* Zone 2: Clean Single-Row Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[#072B22]/90 border border-emerald-400/20">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-300 text-[#031612] font-bold shadow-[0_0_16px_rgba(16,185,129,0.4)]'
                      : 'text-emerald-100/80 hover:text-white hover:bg-emerald-500/15'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#031612]' : 'text-emerald-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Unmissable Primary CTA (Team Code) + Mobile Menu Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openCodeModal}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] text-[11px] sm:text-xs font-extrabold text-[#031612] bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-300 hover:brightness-105 rounded-xl shadow-[0_0_20px_rgba(251,191,36,0.35)] transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tracking-wide sm:hidden">CODE</span>
              <span className="font-mono tracking-wide hidden sm:inline">TEAM CODE</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#072B22] border border-emerald-400/30 text-emerald-100 hover:bg-emerald-500/20 transition-colors cursor-pointer shrink-0"
              aria-label="Open Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet/Medium Sub-tab strip */}
        <div className="hidden md:flex lg:hidden items-center justify-center gap-1 px-4 pb-2.5 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-400 text-[#031612] font-bold'
                    : 'text-emerald-100/80 hover:text-white hover:bg-emerald-500/15'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Mobile Slide-Down Drawer Menu (Strictly Public — Zero Admin Buttons) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 z-30 bg-[#041B16]/98 backdrop-blur-xl border-b border-emerald-400/25 p-4 space-y-2.5 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-3 min-h-[44px] rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-300 border-emerald-300 text-[#031612] font-bold'
                      : 'bg-[#082C23] border-emerald-400/20 text-emerald-50 hover:bg-emerald-500/15'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#031612]' : 'text-emerald-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-emerald-400/20 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCredits();
              }}
              className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 min-h-[48px] rounded-xl text-xs text-emerald-100 hover:text-white bg-[#082C23] border border-emerald-400/30 cursor-pointer text-left"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Info className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">
                  <strong className="text-white block leading-tight">Exhibition Website Credits</strong>
                  <span className="text-[11px] text-emerald-200/85">Developed by Sai Roshan.P · IX-A · ASPL</span>
                </span>
              </span>
              <span className="text-amber-300 font-bold shrink-0">View &rarr;</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
