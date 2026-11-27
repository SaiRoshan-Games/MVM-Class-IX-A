import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { CodeUnlockModal } from './components/CodeUnlockModal';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { RatingModal } from './components/RatingModal';
import { AppRatingModal } from './components/AppRatingModal';
import { CreditsModal } from './components/CreditsModal';
import { AdminDashboardView } from './components/AdminDashboardView';
import { PptPresentationView } from './components/PptPresentationView';

import { HomeView } from './views/HomeView';
import { ProjectsView } from './views/ProjectsView';
import { SdgAcademyView } from './views/SdgAcademyView';
import { Sdg3ExplorerView } from './views/Sdg3ExplorerView';
import { LeaderboardView } from './views/LeaderboardView';

import { useExhibitionData, getOrCreateDeviceId } from './hooks/useExhibitionData';
import { ProjectTeam } from './data/projectsData';
import { HeartPulse, Loader2 } from 'lucide-react';

export default function App() {
  const {
    teams,
    ratings,
    appRatings,
    appRatingSummary,
    settings,
    approvalRequests,
    loading,
    isAdminUser,
    adminId,
    adminDisplayName,
    adminRole,
    adminAccounts,
    signInAdminWithCredentials,
    changeAdminCredentials,
    signOutAdmin,
    createAdminAccount,
    updateAdminAccount,
    deleteAdminAccount,
    seedExhibitionToCloud,
    submitRating,
    submitAppRating,
    adminUpdateTeam,
    adminAddTeam,
    adminDeleteTeam,
    adminDeleteRating,
    adminDeleteAppRating,
    adminResetAllRatings,
    adminUpdateSettings,
    submitApprovalRequest,
    reviewApprovalRequest,
  } = useExhibitionData();

  const [currentTab, setCurrentTab] = useState<string>('home');
  const [sdg3FilterId, setSdg3FilterId] = useState<string | 'all'>('all');
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isPptOpen, setIsPptOpen] = useState<boolean>(false);
  const [isCreditsOpen, setIsCreditsOpen] = useState<boolean>(false);
  const [isAppRatingOpen, setIsAppRatingOpen] = useState<boolean>(false);
  const [isAutoPromptedRating, setIsAutoPromptedRating] = useState<boolean>(false);

  // Track IDs so modals reflect live Firestore scores immediately after voting
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [ratingTargetTeamId, setRatingTargetTeamId] = useState<string | null>(null);

  const selectedTeam = useMemo(
    () => (selectedTeamId ? teams.find((t) => t.id === selectedTeamId) || null : null),
    [teams, selectedTeamId]
  );

  const ratingTargetTeam = useMemo(
    () => (ratingTargetTeamId ? teams.find((t) => t.id === ratingTargetTeamId) || null : null),
    [teams, ratingTargetTeamId]
  );

  const hasRatedWebsite = useMemo(() => {
    const deviceId = getOrCreateDeviceId();
    return appRatings.some((r) => r.deviceId === deviceId);
  }, [appRatings]);

  const activeDwellSecondsRef = useRef<number>(0);

  // After 2 minutes (120s) of active public browsing, invite parents to rate the website
  useEffect(() => {
    if (loading || hasRatedWebsite || isAdminOpen || isPptOpen || isAppRatingOpen) return;

    let alreadyPrompted = false;
    try {
      alreadyPrompted = sessionStorage.getItem('mvm_app_rating_prompted_v1') === '1';
    } catch {
      alreadyPrompted = false;
    }
    if (alreadyPrompted) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;

      activeDwellSecondsRef.current += 1;
      if (activeDwellSecondsRef.current < 120) return;

      const hasBlockingModal =
        isCodeModalOpen ||
        isCreditsOpen ||
        Boolean(selectedTeamId) ||
        Boolean(ratingTargetTeamId);
      if (hasBlockingModal) return;

      try {
        sessionStorage.setItem('mvm_app_rating_prompted_v1', '1');
      } catch {
        // Ignore storage errors in private mode
      }
      setIsAutoPromptedRating(true);
      setIsAppRatingOpen(true);
      window.clearInterval(interval);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    loading,
    hasRatedWebsite,
    isAdminOpen,
    isPptOpen,
    isAppRatingOpen,
    isCodeModalOpen,
    isCreditsOpen,
    selectedTeamId,
    ratingTargetTeamId,
  ]);

  const handleCloseAppRating = () => {
    setIsAppRatingOpen(false);
    setIsAutoPromptedRating(false);
    try {
      sessionStorage.setItem('mvm_app_rating_prompted_v1', '1');
    } catch {
      // Ignore storage errors
    }
  };

  // Secret #admin and unlisted #ppt URL hash listeners (strictly hidden from Public UI)
  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#admin') {
        setIsAdminOpen(true);
        setIsPptOpen(false);
      } else if (h === '#ppt') {
        setIsPptOpen(true);
        setIsAdminOpen(false);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
    if (window.location.hash.toLowerCase() === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleClosePpt = () => {
    setIsPptOpen(false);
    if (window.location.hash.toLowerCase() === '#ppt') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleTeamUnlocked = (team: ProjectTeam) => {
    setSelectedTeamId(team.id);
  };

  const handleExploreSubdomain = (subdomainId: string) => {
    setSdg3FilterId(subdomainId);
    setCurrentTab('sdg3');
  };

  const themeVariantClass =
    settings.themeVariant === 'sunrise-marigold'
      ? 'theme-sunrise-marigold'
      : settings.themeVariant === 'royal-peacock'
        ? 'theme-royal-peacock'
        : '';

  return (
    <div className={`min-h-screen bg-[#052822] ${themeVariantClass} text-[#F8FBF9] flex flex-col font-sans selection:bg-[#10B981]/30 selection:text-emerald-100 relative overflow-x-clip`}>
      {/* Hardware-Friendly Multi-Hued Botanical Festival Ambient Layer (Zero expensive blur filters) */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 8%, rgba(52,211,153,0.16), transparent 38%), radial-gradient(circle at 12% 28%, rgba(251,113,133,0.14), transparent 38%), radial-gradient(circle at 78% 72%, rgba(251,191,36,0.12), transparent 40%), radial-gradient(circle at 28% 88%, rgba(167,139,250,0.12), transparent 40%)',
        }}
      />

      {/* Top Navigation Bar (Secret 5-tap MVM Logo Admin trigger) */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          if (tab === 'sdg3') setSdg3FilterId('all');
          setCurrentTab(tab);
        }}
        openCodeModal={() => setIsCodeModalOpen(true)}
        onSecretAdminTrigger={() => setIsAdminOpen(true)}
        onOpenCredits={() => setIsCreditsOpen(true)}
        settings={settings}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 pt-4 sm:pt-7 z-10">
        {loading ? (
          <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs font-mono text-emerald-200/80">
              Loading Class 9-A Exhibition...
            </p>
          </div>
        ) : (
          <>
            {currentTab === 'home' && (
              <HomeView
                teams={teams}
                settings={settings}
                appRatings={appRatings}
                appRatingSummary={appRatingSummary}
                onSelectTeam={(t) => setSelectedTeamId(t.id)}
                onNavigateTab={(tab) => {
                  if (tab === 'sdg3') setSdg3FilterId('all');
                  setCurrentTab(tab);
                }}
                onOpenCodeModal={() => setIsCodeModalOpen(true)}
                onOpenCredits={() => setIsCreditsOpen(true)}
                onOpenAppRating={() => setIsAppRatingOpen(true)}
              />
            )}

            {currentTab === 'projects' && (
              <ProjectsView
                teams={teams}
                onSelectTeam={(t) => setSelectedTeamId(t.id)}
                onOpenCodeModal={() => setIsCodeModalOpen(true)}
              />
            )}

            {currentTab === 'sdg-academy' && (
              <SdgAcademyView
                onGoToSdg3={() => {
                  setSdg3FilterId('all');
                  setCurrentTab('sdg3');
                }}
              />
            )}

            {currentTab === 'sdg3' && (
              <Sdg3ExplorerView
                teams={teams}
                onSelectTeam={(t) => setSelectedTeamId(t.id)}
                initialSubdomainId={sdg3FilterId}
              />
            )}

            {currentTab === 'leaderboard' && (
              <LeaderboardView
                teams={teams}
                ratings={ratings}
                appRatings={appRatings}
                appRatingSummary={appRatingSummary}
                settings={settings}
                onSelectTeam={(t) => setSelectedTeamId(t.id)}
                onOpenAppRating={() => setIsAppRatingOpen(true)}
              />
            )}
          </>
        )}
      </main>

      {/* Public Footer (Strictly Zero Admin/PPT links + Visible Developer Credit) */}
      <footer className="pb-24 md:pb-8 pt-6 border-t border-emerald-400/20 bg-[#041B16]/96 z-10 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-100/75 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-heading font-bold text-white">
              {settings.schoolName || 'Maharishi Vidya Mandir'}, Pondicherry
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-300 font-medium">{settings.classBadge || 'Class 9-A'} Project Day</span>
          </div>

          <div className="flex items-center gap-1.5 text-emerald-300 font-mono text-[11px] font-semibold">
            <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
            <span>UN SDG 3 · Good Health &amp; Well-being</span>
          </div>

          <button
            type="button"
            onClick={() => setIsCreditsOpen(true)}
            className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[11px] text-emerald-100 transition-colors cursor-pointer font-medium"
          >
            Developed by <strong className="text-amber-300 font-extrabold">Sai Roshan.P</strong> ·{' '}
            <span className="text-emerald-200 font-bold">IX-A</span> ·{' '}
            <span className="text-amber-200 font-bold">ASPL</span>
          </button>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Navigation (Center Enter Code Spotlight) */}
      <BottomNav
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          if (tab === 'sdg3') setSdg3FilterId('all');
          setCurrentTab(tab);
        }}
        onOpenCodeModal={() => setIsCodeModalOpen(true)}
      />

      {/* Public Modals */}
      <CodeUnlockModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
        teams={teams}
        onTeamUnlocked={handleTeamUnlocked}
        onExploreSdgs={() => setCurrentTab('sdg3')}
      />

      <ProjectDetailModal
        team={selectedTeam}
        onClose={() => setSelectedTeamId(null)}
        onOpenRating={(t) => setRatingTargetTeamId(t.id)}
        onExploreSubdomain={handleExploreSubdomain}
        ratings={ratings}
      />

      <RatingModal
        team={ratingTargetTeam}
        isOpen={Boolean(ratingTargetTeam)}
        onClose={() => setRatingTargetTeamId(null)}
        onSubmitRating={submitRating}
      />

      <AppRatingModal
        isOpen={isAppRatingOpen}
        onClose={handleCloseAppRating}
        onSubmitAppRating={submitAppRating}
        isAutoPrompted={isAutoPromptedRating}
      />

      <CreditsModal
        isOpen={isCreditsOpen}
        onClose={() => setIsCreditsOpen(false)}
        appRatingSummary={appRatingSummary}
        onOpenAppRating={() => {
          setIsAutoPromptedRating(false);
          setIsAppRatingOpen(true);
        }}
      />

      {/* Secret Admin Console (Accessible only via 5-tap MVM Logo or #admin URL) */}
      <AdminDashboardView
        isOpen={isAdminOpen}
        onClose={handleCloseAdmin}
        isAdminUser={isAdminUser}
        adminId={adminId}
        adminDisplayName={adminDisplayName}
        adminRole={adminRole}
        adminAccounts={adminAccounts}
        approvalRequests={approvalRequests}
        onSignInCredentials={signInAdminWithCredentials}
        onChangeCredentials={changeAdminCredentials}
        onSignOut={signOutAdmin}
        onOpenPpt={() => {
          setIsAdminOpen(false);
          setIsPptOpen(true);
        }}
        onCreateSubAdmin={createAdminAccount}
        onUpdateSubAdmin={updateAdminAccount}
        onDeleteSubAdmin={deleteAdminAccount}
        onSubmitApprovalRequest={submitApprovalRequest}
        onReviewApprovalRequest={reviewApprovalRequest}
        teams={teams}
        ratings={ratings}
        appRatings={appRatings}
        appRatingSummary={appRatingSummary}
        settings={settings}
        onUpdateTeam={adminUpdateTeam}
        onAddTeam={adminAddTeam}
        onDeleteTeam={adminDeleteTeam}
        onDeleteRating={adminDeleteRating}
        onDeleteAppRating={adminDeleteAppRating}
        onResetAllRatings={adminResetAllRatings}
        onUpdateSettings={adminUpdateSettings}
        onSeedCloud={seedExhibitionToCloud}
      />

      {/* Hidden Classroom Projector PPT Presentation Mode (Launched from Admin or #ppt) */}
      <PptPresentationView
        isOpen={isPptOpen}
        onClose={handleClosePpt}
        teams={teams}
        settings={settings}
      />
    </div>
  );
}
