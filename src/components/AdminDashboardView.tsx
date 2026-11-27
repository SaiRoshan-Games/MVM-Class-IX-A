import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Star,
  Award,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Save,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Search,
  RefreshCw,
  X,
  Sliders,
  Sparkles,
  Wand2,
  RotateCcw,
  Loader2,
  Presentation,
  KeyRound,
  Eye,
  EyeOff,
  Users,
  Send,
  Bot,
  UserCheck,
  Check,
  XCircle,
  Clock,
  ShieldAlert,
  Paperclip,
  FileCode2,
  Download,
  Smartphone,
  Globe2,
  Film,
  Music,
  ExternalLink
} from 'lucide-react';
import {
  ProjectTeam,
  SDG3_SUBDOMAINS,
  ALL_STUDENT_CATALOG,
  StudentMember,
  EXHIBITION_ARTWORK_LIBRARY,
  EXHIBITION_HERO_IMAGE
} from '../data/projectsData';
import {
  RatingRecord,
  AppRatingRecord,
  ExhibitionSettings,
  DEFAULT_EXHIBITION_SETTINGS,
  AdminRole,
  AdminAccountSummary,
  ApprovalRequestRecord,
  ApprovalActionType,
  calculateTieAwareRanks
} from '../hooks/useExhibitionData';
import { MvmLogo } from './MvmLogo';
import {
  clearBrokenMediaUrl,
  prefetchVideoUrl,
  getFallbackTeamImageUrl,
  getFallbackMemberPhotoUrl
} from '../utils/mediaPreloader';
import {
  BotanicalLotusCorner,
  LushFloralToran,
  FloralGarlandBanner,
  BotanicalBouquetAccent,
  FloralRibbonAccent
} from './BioDecor';
import { GeminiLogo } from './GeminiLogo';

interface AdminDashboardViewProps {
  isOpen: boolean;
  onClose: () => void;
  isAdminUser: boolean;
  adminId: string | null;
  adminDisplayName: string | null;
  adminRole: AdminRole | null;
  adminAccounts: AdminAccountSummary[];
  approvalRequests: ApprovalRequestRecord[];
  onSignInCredentials: (adminId: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onChangeCredentials: (currentPassword: string, newAdminId: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  onSignOut: () => void;
  onOpenPpt: () => void;
  onCreateSubAdmin: (input: { adminId: string; displayName: string; password: string; role: AdminRole }) => Promise<{ ok: boolean; error?: string }>;
  onUpdateSubAdmin: (docKey: string, patch: { role?: AdminRole; status?: 'active' | 'disabled'; displayName?: string; newPassword?: string }) => Promise<{ ok: boolean; error?: string }>;
  onDeleteSubAdmin: (docKey: string) => Promise<{ ok: boolean; error?: string }>;
  onSubmitApprovalRequest: (input: {
    actionType: ApprovalActionType;
    targetId: string;
    summary: string;
    payload: Record<string, unknown>;
  }) => Promise<void>;
  onReviewApprovalRequest: (requestId: string, decision: 'approved' | 'rejected') => Promise<void>;
  teams: ProjectTeam[];
  ratings: RatingRecord[];
  appRatings: AppRatingRecord[];
  appRatingSummary: { count: number; average: number };
  settings: ExhibitionSettings;
  onUpdateTeam: (teamId: string, updatedFields: Partial<ProjectTeam>) => Promise<void>;
  onAddTeam: (team: ProjectTeam) => Promise<void>;
  onDeleteTeam: (teamId: string) => Promise<void>;
  onDeleteRating: (ratingId: string, teamId: string) => Promise<void>;
  onDeleteAppRating: (ratingId: string) => Promise<void>;
  onResetAllRatings: () => Promise<void>;
  onUpdateSettings: (settings: Partial<ExhibitionSettings>) => Promise<void>;
  onSeedCloud: (forceReset?: boolean) => Promise<void>;
}

type AdminSection =
  | 'dashboard'
  | 'projects'
  | 'ppt-control'
  | 'app-cms'
  | 'ratings'
  | 'results'
  | 'team-access'
  | 'settings';

interface AiProposedPatch {
  title: string;
  subdomainId: string;
  problem: string;
  solution: string;
  features: string[];
  applications: string;
  demoBadge: string;
  pptHeadline: string;
  pptBullets: string[];
  makingDurationSec?: number;
}

interface AiAttachmentItem {
  id: string;
  name: string;
  mimeType: string;
  dataBase64: string;
}

interface AiGeneratedAppUrls {
  demoHtmlUrl: string;
  demoHtmlName: string;
  demoAndroidZipUrl?: string;
}

interface AiRetryPayload {
  message: string;
  attachments: AiAttachmentItem[];
  scope: 'auto' | 'project' | 'website';
  speedMode: 'fast' | 'deep';
  useInternet?: boolean;
}

interface AiGroundingSource {
  title: string;
  url: string;
}

interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  modelUsed?: string;
  isError?: boolean;
  retryPayload?: AiRetryPayload;
  bannerNotice?: string;
  attachmentNames?: string[];
  confirmationPrompt?: string;
  scopeApplied?: string;
  proposedPatch?: AiProposedPatch;
  proposedSettingsPatch?: Partial<ExhibitionSettings>;
  generatedBannerUrl?: string;
  generatedMakingVideoUrl?: string;
  videoCaption?: string;
  generatedAppUrls?: AiGeneratedAppUrls;
  groundingSources?: AiGroundingSource[];
  status?: 'pending_confirmation' | 'applied' | 'submitted_for_approval' | 'discarded';
}

// Compress uploaded photos cleanly or fall back gracefully for server-side transcoding
async function compressImageFile(file: File, maxWidth = 1000, quality = 0.84): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  // Try browser canvas resize first; if HEIC/unsupported by canvas, return raw data URL so server FFmpeg decodes it
  try {
    return await new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Browser could not decode natively'));
      img.src = rawDataUrl;
    });
  } catch {
    return rawDataUrl;
  }
}

function drawTruncatedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
) {
  let output = text;
  if (ctx.measureText(output).width > maxWidth) {
    while (output.length > 3 && ctx.measureText(`${output}...`).width > maxWidth) {
      output = output.slice(0, -1);
    }
    output = `${output.trim()}...`;
  }
  ctx.fillText(output, x, y);
}

// Render AI-synthesized vector SVG illustration + bake high-contrast Project Title ribbon onto 960x540 JPEG
async function svgMarkupToTitledBannerJpeg(
  svgMarkup: string,
  options?: {
    teamNumber?: number;
    teamCode?: string;
    projectName?: string;
    projectTitle?: string;
    bakeTitleBanner?: boolean;
  },
  width = 960,
  height = 540
): Promise<string> {
  return new Promise((resolve, reject) => {
    const cleanSvg = svgMarkup.trim();
    const svgBlob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#070b14';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        if (options?.bakeTitleBanner && (options.projectName || options.projectTitle)) {
          const bandHeight = 122;
          const grad = ctx.createLinearGradient(0, height - bandHeight - 36, 0, height);
          grad.addColorStop(0, 'rgba(5, 9, 18, 0)');
          grad.addColorStop(0.28, 'rgba(5, 9, 18, 0.84)');
          grad.addColorStop(1, 'rgba(5, 9, 18, 0.97)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, height - bandHeight - 36, width, bandHeight + 36);

          // Left emerald architectural accent bar
          ctx.fillStyle = '#10b981';
          ctx.fillRect(28, height - 98, 5, 72);

          // Subtle top hairline inside title ribbon
          ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
          ctx.fillRect(28, height - 108, width - 56, 1);

          // Kicker line: TEAM #NN · CODE  •  UN SDG 3
          const teamBadge = options.teamNumber
            ? `TEAM #${String(options.teamNumber).padStart(2, '0')} · ${(options.teamCode || 'MVM').toUpperCase()}   •   UN SDG 3 GOOD HEALTH & WELL-BEING`
            : 'MVM CLASS 9-A   •   UN SDG 3 GOOD HEALTH & WELL-BEING';
          ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = '#34d399';
          drawTruncatedText(ctx, teamBadge, 46, height - 82, width - 90);

          // Main Student Project Name
          ctx.font = '800 30px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          ctx.fillStyle = '#ffffff';
          drawTruncatedText(ctx, options.projectName || 'Class 9-A Project', 46, height - 47, width - 90);

          // SDG-3 Aligned Subtitle
          if (options.projectTitle) {
            ctx.font = '600 16px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillStyle = '#a7f3d0';
            drawTruncatedText(ctx, options.projectTitle, 46, height - 22, width - 90);
          }
        }

        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(e);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not render generated SVG artwork to image.'));
    };
    img.src = url;
  });
}

function getRoleBadgeLabel(role: AdminRole | null): string {
  if (role === 'main_admin') return 'Main Admin';
  if (role === 'sub_admin') return 'Sub-Admin (Approval Mode)';
  if (role === 'ppt_viewer') return 'PPT Viewer';
  return 'Organizer';
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  isOpen,
  onClose,
  isAdminUser,
  adminId,
  adminDisplayName,
  adminRole,
  adminAccounts,
  approvalRequests,
  onSignInCredentials,
  onChangeCredentials,
  onSignOut,
  onOpenPpt,
  onCreateSubAdmin,
  onUpdateSubAdmin,
  onDeleteSubAdmin,
  onSubmitApprovalRequest,
  onReviewApprovalRequest,
  teams,
  ratings,
  appRatings,
  appRatingSummary,
  settings,
  onUpdateTeam,
  onAddTeam,
  onDeleteTeam,
  onDeleteRating,
  onDeleteAppRating,
  onResetAllRatings,
  onUpdateSettings,
  onSeedCloud,
}) => {
  const isMainAdmin = adminRole === 'main_admin';
  const isSubAdmin = adminRole === 'sub_admin';
  const isPptViewer = adminRole === 'ppt_viewer';

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id || '');
  const [teamSearch, setTeamSearch] = useState('');

  // ID + Password Login State (No Email!)
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Change Credentials Form State
  const [credCurrentPass, setCredCurrentPass] = useState('');
  const [credNewId, setCredNewId] = useState(adminId || '');
  const [credNewPass, setCredNewPass] = useState('');
  const [credConfirmPass, setCredConfirmPass] = useState('');
  const [credBusy, setCredBusy] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Confirmation inline states (no window.confirm)
  const [confirmResetRatings, setConfirmResetRatings] = useState(false);
  const [isResettingRatings, setIsResettingRatings] = useState(false);
  const [confirmDeleteTeamId, setConfirmDeleteTeamId] = useState<string | null>(null);

  // Selected team working edits
  const activeTeam = useMemo(
    () => teams.find(t => t.id === selectedTeamId) || teams[0] || null,
    [teams, selectedTeamId]
  );

  const filteredEditorTeams = useMemo(() => {
    const q = teamSearch.toLowerCase().trim();
    if (!q) return teams;
    return teams.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q) ||
      t.subdomainName.toLowerCase().includes(q) ||
      t.members.some(m => m.name.toLowerCase().includes(q))
    );
  }, [teams, teamSearch]);

  // Unified Team + Web Project + Classroom PPT Form State
  const [teamName, setTeamName] = useState('');
  const [teamNumber, setTeamNumber] = useState(1);
  const [teamCode, setTeamCode] = useState('');
  const [teamMembers, setTeamMembers] = useState<StudentMember[]>([]);
  const [customStudentName, setCustomStudentName] = useState('');
  const [customStudentRole, setCustomStudentRole] = useState('');
  const [customStudentPhoto, setCustomStudentPhoto] = useState('/assets/aistudio/SaiRoshanMVM_220b6317.jpg');

  const [projTitle, setProjTitle] = useState('');
  const [projSubdomainId, setProjSubdomainId] = useState('');
  const [projProblem, setProjProblem] = useState('');
  const [projSolution, setProjSolution] = useState('');
  const [projApplications, setProjApplications] = useState('');
  const [projDemoBadge, setProjDemoBadge] = useState('');
  const [projFeaturesText, setProjFeaturesText] = useState('');
  const [projImageUrl, setProjImageUrl] = useState('');
  const [projBannerHasBakedTitle, setProjBannerHasBakedTitle] = useState(false);
  const [projDemoHtmlUrl, setProjDemoHtmlUrl] = useState('');
  const [projDemoHtmlName, setProjDemoHtmlName] = useState('');
  const [projDemoAndroidZipUrl, setProjDemoAndroidZipUrl] = useState('');
  const [projDemoApkUrl, setProjDemoApkUrl] = useState('');
  const [projDemoApkName, setProjDemoApkName] = useState('');
  const [appUploadBusy, setAppUploadBusy] = useState<'html' | 'apk' | null>(null);

  // Configurable Model Making Video / Photo Studio State
  const [projMakingMediaUrl, setProjMakingMediaUrl] = useState('');
  const [projMakingSourceKind, setProjMakingSourceKind] = useState<'video' | 'photo' | ''>('');
  const [projMakingCaption, setProjMakingCaption] = useState('');
  const [projMakingDurationSec, setProjMakingDurationSec] = useState<number>(5);
  const [makingTrimStartSec, setMakingTrimStartSec] = useState<number>(0);
  const [makingUploadBusy, setMakingUploadBusy] = useState<boolean>(false);
  const [makingUploadProgress, setMakingUploadProgress] = useState<string>('');
  const [makingPreviewFailed, setMakingPreviewFailed] = useState<boolean>(false);
  const [photoUploadBusy, setPhotoUploadBusy] = useState<string | null>(null);
  const [mediaHealthMap, setMediaHealthMap] = useState<
    Record<string, { ok: boolean; source: string; bytes: number }>
  >({});
  const [mediaCheckBusy, setMediaCheckBusy] = useState<boolean>(false);

  useEffect(() => {
    setMakingPreviewFailed(false);
  }, [projMakingMediaUrl]);

  // Making reel trim & caption above; PPT auto-syncs cleanly from unified title & key highlights!

  // Conversational Multimodal Google Gemini Copilot Chat State
  const [chatHistories, setChatHistories] = useState<Record<string, AiChatMessage[]>>({});
  const [chatInput, setChatInput] = useState('');
  const [chatScope, setChatScope] = useState<'auto' | 'project' | 'website'>('auto');
  const [chatSpeedMode, setChatSpeedMode] = useState<'fast' | 'deep'>('fast');
  const [chatUseInternet, setChatUseInternet] = useState<boolean>(true);
  const [aiStatus, setAiStatus] = useState<{
    geminiConfigured: boolean;
    webSearchEnabled: boolean;
    videoSynthesisReady?: boolean;
  } | null>(null);
  const [chatAttachments, setChatAttachments] = useState<AiAttachmentItem[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatStatusNote, setChatStatusNote] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Quick Manual AI Studio State
  const [aiVisualPrompt, setAiVisualPrompt] = useState('');
  const [aiCmsPrompt, setAiCmsPrompt] = useState('');
  const [aiCmsVisualPrompt, setAiCmsVisualPrompt] = useState('');
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);

  // Full App & Front Website CMS Form State
  const [cmsAppTitle, setCmsAppTitle] = useState(settings.appTitle || 'MVM PROJECT DAY');
  const [cmsClassBadge, setCmsClassBadge] = useState(settings.classBadge || 'CLASS 9-A');
  const [cmsHeroEyebrow, setCmsHeroEyebrow] = useState(settings.heroEyebrow || DEFAULT_EXHIBITION_SETTINGS.heroEyebrow || '');
  const [cmsSchoolName, setCmsSchoolName] = useState(settings.schoolName || 'Maharishi Vidya Mandir');
  const [cmsSchoolLocation, setCmsSchoolLocation] = useState(settings.schoolLocation || 'Pondicherry · Science & Health Exhibition');
  const [cmsTagline, setCmsTagline] = useState(settings.tagline || 'Small Ideas. Big Changes.');
  const [cmsHeroSubtitle, setCmsHeroSubtitle] = useState(settings.heroSubtitle || '');
  const [cmsHeroBannerUrl, setCmsHeroBannerUrl] = useState(settings.heroBannerUrl || '');
  const [cmsSdg17Label, setCmsSdg17Label] = useState(settings.sdg17BadgeLabel || '17 UN SDGs');
  const [cmsSdg3Label, setCmsSdg3Label] = useState(settings.sdg3BadgeLabel || 'Good Health');
  const [cmsFeature1Title, setCmsFeature1Title] = useState(settings.feature1Title || DEFAULT_EXHIBITION_SETTINGS.feature1Title || '');
  const [cmsFeature1Desc, setCmsFeature1Desc] = useState(settings.feature1Desc || DEFAULT_EXHIBITION_SETTINGS.feature1Desc || '');
  const [cmsFeature2Title, setCmsFeature2Title] = useState(settings.feature2Title || DEFAULT_EXHIBITION_SETTINGS.feature2Title || '');
  const [cmsFeature2Desc, setCmsFeature2Desc] = useState(settings.feature2Desc || DEFAULT_EXHIBITION_SETTINGS.feature2Desc || '');
  const [cmsCtaCodeLabel, setCmsCtaCodeLabel] = useState(settings.ctaCodeLabel || 'Enter 4-Letter Team Code');
  const [cmsCtaProjectsLabel, setCmsCtaProjectsLabel] = useState(settings.ctaProjectsLabel || 'Browse All Projects');
  const [cmsCtaSdgLabel, setCmsCtaSdgLabel] = useState(settings.ctaSdgLabel || 'SDG 3 Explorer');
  const [cmsHomeCycleSeconds, setCmsHomeCycleSeconds] = useState<number>(Number(settings.homeCycleSeconds) || 3);
  const [cmsShowFeatureCards, setCmsShowFeatureCards] = useState<boolean>(settings.showFeatureCards !== false);
  const [cmsShowAnnouncementBar, setCmsShowAnnouncementBar] = useState<boolean>(settings.showAnnouncementBar !== false);
  const [cmsShowDevCredit, setCmsShowDevCredit] = useState<boolean>(settings.showDevCredit !== false);
  const [cmsShowUpcomingQueue, setCmsShowUpcomingQueue] = useState<boolean>(settings.showUpcomingQueue !== false);
  const [cmsThemeVariant, setCmsThemeVariant] = useState<string>(settings.themeVariant || 'emerald-conservatory');

  // PPT Deck Settings State
  const [pptSubtitle, setPptSubtitle] = useState(
    settings.pptSubtitle || 'UN Sustainable Development Goals & Class 9-A Live Exhibition Deck'
  );
  const [pptAutoSeconds, setPptAutoSeconds] = useState<number>(
    Number(settings.pptAutoAdvanceSeconds) || 8
  );
  const [pptEnableMusic, setPptEnableMusic] = useState<boolean>(
    settings.enablePptMusic !== false
  );

  // New Team Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamCode, setNewTeamCode] = useState('');
  const [newTeamTitle, setNewTeamTitle] = useState('');
  const [newTeamSubdomainId, setNewTeamSubdomainId] = useState(SDG3_SUBDOMAINS[0].id);

  // Sub-Admin Creation & Role Assignment State (Main Admin Only)
  const [newSubAdminId, setNewSubAdminId] = useState('');
  const [newSubAdminName, setNewSubAdminName] = useState('');
  const [newSubAdminPass, setNewSubAdminPass] = useState('');
  const [newSubAdminRole, setNewSubAdminRole] = useState<AdminRole>('sub_admin');
  const [subAdminBusy, setSubAdminBusy] = useState(false);
  const [resetPassDocKey, setResetPassDocKey] = useState<string | null>(null);
  const [resetPassValue, setResetPassValue] = useState('');
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);

  // Ratings Filter
  const [ratingTab, setRatingTab] = useState<'projects' | 'app'>('projects');
  const [ratingFilterTeamId, setRatingFilterTeamId] = useState<string>('all');
  const [ratingSearch, setRatingSearch] = useState('');

  // Voting & Results Settings State
  const [votingOpen, setVotingOpen] = useState(settings.isVotingOpen);
  const [resultsPublished, setResultsPublished] = useState(settings.areResultsPublished);
  const [votingEndsLabel, setVotingEndsLabel] = useState(settings.votingEndsLabel || 'Project Day Exhibition Live');
  const [announcement, setAnnouncement] = useState(settings.announcement || '');

  // Keep section valid when role changes
  useEffect(() => {
    if (isPptViewer && section !== 'dashboard' && section !== 'ppt-control' && section !== 'settings') {
      setSection('dashboard');
    }
  }, [isPptViewer, section]);

  // Sync adminId into credential form
  useEffect(() => {
    if (adminId) {
      setCredNewId(adminId);
    }
  }, [adminId]);

  // Sync forms when activeTeam changes
  useEffect(() => {
    if (activeTeam) {
      setTeamName(activeTeam.name);
      setTeamNumber(activeTeam.number);
      setTeamCode(activeTeam.code);
      setTeamMembers(activeTeam.members || []);
      setProjTitle(activeTeam.title);
      setProjSubdomainId(activeTeam.subdomainId);
      setProjProblem(activeTeam.problem);
      setProjSolution(activeTeam.solution);
      setProjApplications(activeTeam.applications);
      setProjDemoBadge(activeTeam.demoBadge || '');
      setProjFeaturesText((activeTeam.features || []).join('\n'));
      setProjImageUrl(activeTeam.imageUrl || '');
      setProjBannerHasBakedTitle(Boolean(activeTeam.bannerHasBakedTitle));
      setProjDemoHtmlUrl(activeTeam.demoHtmlUrl || '');
      setProjDemoHtmlName(activeTeam.demoHtmlName || '');
      setProjDemoAndroidZipUrl(activeTeam.demoAndroidZipUrl || '');
      setProjDemoApkUrl(activeTeam.demoApkUrl || '');
      setProjDemoApkName(activeTeam.demoApkName || '');
      setProjMakingMediaUrl(activeTeam.makingMediaUrl || '');
      setProjMakingSourceKind(activeTeam.makingSourceKind || '');
      setProjMakingCaption(activeTeam.makingCaption || '');
      setProjMakingDurationSec(
        typeof activeTeam.makingDurationSec === 'number' && activeTeam.makingDurationSec > 0
          ? Math.max(2, Math.min(30, activeTeam.makingDurationSec))
          : 5
      );
      setMakingTrimStartSec(0);
      setConfirmDeleteTeamId(null);
    }
  }, [activeTeam]);

  // Fetch AI Engine & Internet Search capabilities when Admin opens
  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok) setAiStatus(data);
      })
      .catch(() => {});
  }, [isOpen]);

  // Verify persistent backend / Firebase storage health for active team's uploaded media URLs
  useEffect(() => {
    if (!isOpen || !isAdminUser || !activeTeam) return;
    const token = localStorage.getItem('mvm_admin_session_token');
    if (!token) return;
    const urlsToCheck = Array.from(
      new Set(
        [projMakingMediaUrl, projImageUrl, ...teamMembers.map((m) => m.photoUrl)].filter(
          (u): u is string => Boolean(u && u.startsWith('/'))
        )
      )
    );
    if (urlsToCheck.length === 0) return;

    let cancelled = false;
    setMediaCheckBusy(true);
    fetch('/api/media/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ urls: urlsToCheck }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.ok && json.results && typeof json.results === 'object') {
          setMediaHealthMap((prev) => {
            const next = { ...prev };
            for (const [url, item] of Object.entries(
              json.results as Record<string, { ok?: boolean; source?: string; bytes?: number }>
            )) {
              if (url && item) {
                next[url] = {
                  ok: Boolean(item.ok),
                  source: String(item.source || 'missing'),
                  bytes: Number(item.bytes || 0),
                };
              }
            }
            return next;
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setMediaCheckBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, isAdminUser, activeTeam?.id, projMakingMediaUrl, projImageUrl, teamMembers]);

  // Sync settings form when settings update
  useEffect(() => {
    setVotingOpen(settings.isVotingOpen);
    setResultsPublished(settings.areResultsPublished);
    setVotingEndsLabel(settings.votingEndsLabel || 'Project Day Exhibition Live');
    setAnnouncement(settings.announcement || '');
    setCmsAppTitle(settings.appTitle || 'MVM PROJECT DAY');
    setCmsClassBadge(settings.classBadge || 'CLASS 9-A');
    setCmsHeroEyebrow(settings.heroEyebrow || DEFAULT_EXHIBITION_SETTINGS.heroEyebrow || '');
    setCmsSchoolName(settings.schoolName || 'Maharishi Vidya Mandir');
    setCmsSchoolLocation(settings.schoolLocation || 'Pondicherry · Science & Health Exhibition');
    setCmsTagline(settings.tagline || 'Small Ideas. Big Changes.');
    setCmsHeroSubtitle(settings.heroSubtitle || '');
    setCmsHeroBannerUrl(settings.heroBannerUrl || '');
    setCmsSdg17Label(settings.sdg17BadgeLabel || '17 UN SDGs');
    setCmsSdg3Label(settings.sdg3BadgeLabel || 'Good Health');
    setCmsFeature1Title(settings.feature1Title || DEFAULT_EXHIBITION_SETTINGS.feature1Title || '');
    setCmsFeature1Desc(settings.feature1Desc || DEFAULT_EXHIBITION_SETTINGS.feature1Desc || '');
    setCmsFeature2Title(settings.feature2Title || DEFAULT_EXHIBITION_SETTINGS.feature2Title || '');
    setCmsFeature2Desc(settings.feature2Desc || DEFAULT_EXHIBITION_SETTINGS.feature2Desc || '');
    setCmsCtaCodeLabel(settings.ctaCodeLabel || 'Enter 4-Letter Team Code');
    setCmsCtaProjectsLabel(settings.ctaProjectsLabel || 'Browse All Projects');
    setCmsCtaSdgLabel(settings.ctaSdgLabel || 'SDG 3 Explorer');
    setCmsHomeCycleSeconds(Number(settings.homeCycleSeconds) || 5);
    setCmsShowFeatureCards(settings.showFeatureCards !== false);
    setCmsShowAnnouncementBar(settings.showAnnouncementBar !== false);
    setCmsShowDevCredit(settings.showDevCredit !== false);
    setCmsShowUpcomingQueue(settings.showUpcomingQueue !== false);
    setCmsThemeVariant(settings.themeVariant || 'emerald-conservatory');
    setPptSubtitle(
      settings.pptSubtitle || 'UN Sustainable Development Goals & Class 9-A Live Exhibition Deck'
    );
    setPptAutoSeconds(Number(settings.pptAutoAdvanceSeconds) || 8);
    setPptEnableMusic(settings.enablePptMusic !== false);
  }, [settings]);

  // Auto-scroll active team's AI chat thread
  const activeChatMessages = useMemo(
    () => (activeTeam ? chatHistories[activeTeam.id] || [] : []),
    [activeTeam, chatHistories]
  );

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeChatMessages.length, chatBusy]);

  const competitiveTeams = useMemo(
    () => teams.filter((t) => !t.isDisplayOnly),
    [teams]
  );

  // KPI Metrics (Competitive Booths Only)
  const totalRatingsCount = useMemo(() => {
    const teamSum = competitiveTeams.reduce((acc, t) => acc + (t.ratingCount || 0), 0);
    return Math.max(teamSum, ratings.length);
  }, [competitiveTeams, ratings]);

  const overallAverageRating = useMemo(() => {
    const ratedTeams = competitiveTeams.filter(t => (t.ratingCount || 0) > 0);
    if (ratedTeams.length === 0) return 0;
    const sum = ratedTeams.reduce((acc, t) => acc + (t.ratingAverage || 0), 0);
    return Math.round((sum / ratedTeams.length) * 10) / 10;
  }, [competitiveTeams]);

  const rankedEntries = useMemo(() => calculateTieAwareRanks(competitiveTeams), [competitiveTeams]);

  const filteredRatings = useMemo(() => {
    return ratings.filter(r => {
      const matchesTeam = ratingFilterTeamId === 'all' || r.teamId === ratingFilterTeamId;
      const q = ratingSearch.toLowerCase().trim();
      const matchesQuery =
        !q ||
        r.attendeeName.toLowerCase().includes(q) ||
        (r.parentOfStudent || '').toLowerCase().includes(q) ||
        (r.feedback || '').toLowerCase().includes(q);
      return matchesTeam && matchesQuery;
    });
  }, [ratings, ratingFilterTeamId, ratingSearch]);

  const pendingApprovals = useMemo(
    () => approvalRequests.filter((r) => r.status === 'pending'),
    [approvalRequests]
  );

  const myRecentRequests = useMemo(
    () => approvalRequests.filter((r) => r.requestedByAdminId === adminId).slice(0, 6),
    [approvalRequests, adminId]
  );

  if (!isOpen) return null;

  const showNotice = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5200);
  };

  // Helper that commits directly if Main Admin, OR submits cleanly for Main Admin Approval if Sub-Admin
  const executeOrRequestChange = async (input: {
    actionType: ApprovalActionType;
    targetId: string;
    summary: string;
    payload: Record<string, unknown>;
    directCommit: () => Promise<void>;
    directSuccessMessage: string;
  }) => {
    if (isPptViewer) {
      showNotice('error', 'PPT Viewer accounts are read-only and cannot modify exhibition data.');
      return;
    }
    if (isSubAdmin) {
      await onSubmitApprovalRequest({
        actionType: input.actionType,
        targetId: input.targetId,
        summary: input.summary,
        payload: input.payload,
      });
      showNotice('success', `Submitted to Main Admin (Sai Roshan.P) for approval: ${input.summary}`);
      return;
    }
    await input.directCommit();
    showNotice('success', input.directSuccessMessage);
  };

  // ID + Password Login Submit Handler (NO Email!)
  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    const res = await onSignInCredentials(loginId, loginPassword);
    setAuthLoading(false);
    if (!res.ok) {
      setAuthError(res.error || 'Invalid Admin ID or Password.');
    } else {
      setLoginPassword('');
    }
  };

  // Auth Gate Screen (Strictly Admin / Sub-Admin ID + Password, ZERO Email/Google)
  if (!isAdminUser) {
    return (
      <div className="fixed inset-0 z-50 bg-[#041B16] flex items-center justify-center p-4 overflow-y-auto">
        <div className="relative w-full max-w-md conservatory-card rounded-3xl p-6 sm:p-8 border border-emerald-400/40 space-y-5 shadow-[0_0_60px_rgba(16,185,129,0.28)] overflow-hidden">
          <LushFloralToran className="absolute top-0 inset-x-0 h-10 opacity-85 z-0" />
          <BotanicalLotusCorner className="absolute -top-6 -left-6 w-28 h-28 opacity-65 z-0" />
          <BotanicalLotusCorner flipX className="absolute -bottom-6 -right-6 w-32 h-32 opacity-65 z-0 rotate-180" />

          <div className="relative z-10 flex flex-col items-center text-center pt-2">
            <MvmLogo size="lg" />
            <FloralGarlandBanner className="my-2" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-amber-300 font-semibold mt-1">
              {settings.schoolName || 'Maharishi Vidya Mandir'} · {settings.classBadge || 'Class 9-A'}
            </span>
            <h2 className="text-2xl font-display font-bold text-white mt-1">
              Organizer Admin Access
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
              Sign in with your Main Admin, Sub-Admin, or PPT Viewer ID &amp; Password.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleCredentialsLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Admin / Sub-Admin ID
              </label>
              <div className="relative">
                <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Enter ID (Main Admin: RoshanMVM)"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-white/15 rounded-xl text-sm text-white outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                <input
                  type={showLoginPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 bg-slate-900 border border-white/15 rounded-xl text-sm text-white outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                >
                  {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-heading font-extrabold text-sm shadow-[0_0_25px_rgba(16,185,129,0.45)] hover:shadow-[0_0_35px_rgba(16,185,129,0.7)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
              <span>{authLoading ? 'Verifying...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400">
            Admin ID &amp; Password can be changed anytime inside Account &amp; Sync after login.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Exhibition</span>
          </button>
        </div>
      </div>
    );
  }

  // Server-side AI Helper Calls with automatic transient-503 backoff retry
  const postAiJsonWithRetry = async <T,>(
    url: string,
    body: unknown,
    onRetryNotice?: (msg: string) => void
  ): Promise<T> => {
    const maxClientAttempts = 2;
    const token = localStorage.getItem('mvm_admin_session_token');
    for (let attempt = 1; attempt <= maxClientAttempts; attempt++) {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });
      const json = (await resp.json().catch(() => ({}))) as T & {
        ok?: boolean;
        error?: string;
        retryable?: boolean;
      };

      const isTransient =
        resp.status === 503 ||
        resp.status === 429 ||
        Boolean(json?.retryable) ||
        /high demand|503|UNAVAILABLE|overloaded|timed out/i.test(json?.error || '');

      if (resp.ok && json.ok) {
        return json;
      }

      if (isTransient && attempt < maxClientAttempts) {
        onRetryNotice?.('Gemini hit a brief traffic spike — retrying automatically...');
        await new Promise((r) => setTimeout(r, 1400));
        continue;
      }

      throw new Error(json?.error || 'Gemini service returned an error.');
    }
    throw new Error('Gemini service is temporarily busy. Please retry.');
  };

  const callAiTextApi = async (
    mode: 'keyword-magic' | 'project-dossier' | 'polish-text' | 'cms-copy',
    payload: Record<string, string>
  ) => {
    return await postAiJsonWithRetry<{ ok: boolean; text?: string; data?: Record<string, unknown> }>(
      '/api/ai/text',
      { mode, payload }
    );
  };

  const callAiPosterApi = async (params: {
    projectName: string;
    projectTitle?: string;
    subdomainName: string;
    prompt: string;
    teamNumber?: number;
    teamCode?: string;
    bakeTitleBanner?: boolean;
  }): Promise<string> => {
    const json = await postAiJsonWithRetry<{ ok: boolean; svgMarkup?: string; caption?: string }>(
      '/api/ai/poster',
      {
        projectName: params.projectName,
        projectTitle: params.projectTitle,
        subdomainName: params.subdomainName,
        prompt: params.prompt,
      }
    );
    if (!json.svgMarkup) {
      throw new Error('AI visual service failed.');
    }
    return await svgMarkupToTitledBannerJpeg(json.svgMarkup, {
      teamNumber: params.teamNumber,
      teamCode: params.teamCode,
      projectName: params.projectName,
      projectTitle: params.projectTitle,
      bakeTitleBanner: params.bakeTitleBanner ?? true,
    });
  };

  // Attach Images / PDFs / HTML / Text Specs to Gemini Copilot
  const handleAttachCopilotFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - chatAttachments.length);
    if (files.length === 0) return;

    const readOne = (file: File) =>
      new Promise<AiAttachmentItem>((resolve, reject) => {
        if (file.size > 6 * 1024 * 1024) {
          reject(new Error(`${file.name} exceeds 6 MB Gemini attachment limit.`));
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const resultStr = String(reader.result || '');
          const b64 = resultStr.includes(',') ? resultStr.split(',').pop() || '' : resultStr;
          resolve({
            id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            mimeType: file.type || (file.name.endsWith('.html') ? 'text/html' : 'text/plain'),
            dataBase64: b64,
          });
        };
        reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
        reader.readAsDataURL(file);
      });

    try {
      const parsed = await Promise.all(files.map(readOne));
      setChatAttachments(prev => [...prev, ...parsed].slice(0, 4));
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to attach file.');
    } finally {
      e.target.value = '';
    }
  };

  // 💬 FULL GEMINI COPILOT CHAT (Supports Multimodal Attachments, Auto-Retry on 503, Project Edits, HTML Demo Generation & Home CMS Website Edits)
  const executeAiCopilotTurn = async (
    payload: AiRetryPayload,
    options?: { skipAppendUserBubble?: boolean }
  ) => {
    if (!activeTeam || chatBusy) return;
    const msg = payload.message.trim();
    const sentAttachments = payload.attachments;
    if (!msg && sentAttachments.length === 0) return;

    const existingHistory = chatHistories[activeTeam.id] || [];
    if (!options?.skipAppendUserBubble) {
      const userMsg: AiChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: msg || `Analyze attached file(s): ${sentAttachments.map(a => a.name).join(', ')}`,
        attachmentNames: sentAttachments.map(a => a.name),
      };
      setChatHistories(prev => ({
        ...prev,
        [activeTeam.id]: [...existingHistory, userMsg],
      }));
      setChatInput('');
      setChatAttachments([]);
    }

    setChatBusy(true);
    setChatStatusNote(null);

    try {
      const currentSub = SDG3_SUBDOMAINS.find(s => s.id === projSubdomainId);
      const json = await postAiJsonWithRetry<{
        ok: boolean;
        result?: {
          reply: string;
          modelUsed?: string;
          confirmationPrompt: string;
          scopeApplied: string;
          shouldRegenerateBanner: boolean;
          bannerVisualPrompt: string;
          shouldGenerateVideo?: boolean;
          videoCaption?: string;
          proposedTeamPatch?: AiProposedPatch;
          proposedPatch?: AiProposedPatch;
          proposedSettingsPatch?: Partial<ExhibitionSettings>;
          generatedAppUrls?: AiGeneratedAppUrls;
          groundingSources?: AiGroundingSource[];
        };
      }>(
        '/api/ai/site-copilot',
        {
          scope: payload.scope,
          speedMode: payload.speedMode,
          useInternet: payload.useInternet ?? chatUseInternet,
          teamContext: {
            number: teamNumber,
            name: teamName || activeTeam.name, // Never mutates core team name
            code: teamCode || activeTeam.code,
            title: projTitle,
            subdomainId: projSubdomainId,
            subdomainName: currentSub?.name || activeTeam.subdomainName,
            members: teamMembers.map(m => m.name).join(', '),
            problem: projProblem,
            solution: projSolution,
            features: projFeaturesText.split('\n').filter(Boolean),
            applications: projApplications,
            demoBadge: projDemoBadge,
          },
          siteContext: {
            appTitle: cmsAppTitle,
            classBadge: cmsClassBadge,
            heroEyebrow: cmsHeroEyebrow,
            schoolName: cmsSchoolName,
            schoolLocation: cmsSchoolLocation,
            tagline: cmsTagline,
            heroSubtitle: cmsHeroSubtitle,
            announcement,
            sdg17BadgeLabel: cmsSdg17Label,
            sdg3BadgeLabel: cmsSdg3Label,
            feature1Title: cmsFeature1Title,
            feature1Desc: cmsFeature1Desc,
            feature2Title: cmsFeature2Title,
            feature2Desc: cmsFeature2Desc,
            ctaCodeLabel: cmsCtaCodeLabel,
            ctaProjectsLabel: cmsCtaProjectsLabel,
            ctaSdgLabel: cmsCtaSdgLabel,
            homeCycleSeconds: cmsHomeCycleSeconds,
            showAnnouncementBar: cmsShowAnnouncementBar,
            showDevCredit: cmsShowDevCredit,
            showFeatureCards: cmsShowFeatureCards,
            showUpcomingQueue: cmsShowUpcomingQueue,
            pptSubtitle,
            isVotingOpen: votingOpen,
            areResultsPublished: resultsPublished,
          },
          history: existingHistory.filter(h => !h.isError).slice(-4).map(h => ({ role: h.role, text: h.text })),
          message: msg,
          attachments: sentAttachments.map(a => ({
            name: a.name,
            mimeType: a.mimeType,
            dataBase64: a.dataBase64,
          })),
        },
        (note) => setChatStatusNote(note)
      );

      if (!json.result) {
        throw new Error('Gemini Copilot could not process this request.');
      }

      const result = json.result;
      const teamPatch = result.proposedTeamPatch || result.proposedPatch;
      const hasTeamChanges = Boolean(teamPatch && (teamPatch.title || teamPatch.solution || teamPatch.problem));
      const validSub = teamPatch ? SDG3_SUBDOMAINS.find(s => s.id === teamPatch.subdomainId) : undefined;

      let bannerDataUrl: string | undefined;
      let bannerNotice: string | undefined;
      if ((hasTeamChanges && result.shouldRegenerateBanner !== false) || (result.shouldRegenerateBanner && !result.shouldGenerateVideo)) {
        setChatStatusNote('Generating matching project banner artwork...');
        await new Promise((r) => setTimeout(r, 300));
        try {
          bannerDataUrl = await callAiPosterApi({
            projectName: teamName || activeTeam.name,
            projectTitle: teamPatch?.title || projTitle,
            subdomainName: validSub?.name || currentSub?.name || activeTeam.subdomainName,
            prompt:
              result.bannerVisualPrompt ||
              `Scientific physical prototype model for ${teamName || activeTeam.name}: ${teamPatch?.title || projTitle}`,
            teamNumber,
            teamCode,
            bakeTitleBanner: true,
          });
        } catch (bannerErr) {
          console.warn('Banner regeneration notice:', bannerErr);
          bannerNotice = 'Text & PPT edits succeeded! Banner art skipped due to temporary server load — you can click "AI Titled Banner" below anytime.';
        }
      }

      let generatedMakingVideoUrl: string | undefined;
      let resolvedVideoCaption: string | undefined;
      if (result.shouldGenerateVideo) {
        const targetDur = Math.max(
          2,
          Math.min(30, Number(teamPatch?.makingDurationSec) || projMakingDurationSec || 5)
        );
        setChatStatusNote(`Synthesizing ${targetDur}-second MP4 showcase reel...`);
        try {
          const vidRes = await postAiJsonWithRetry<{
            ok: boolean;
            mediaUrl?: string;
            caption?: string;
          }>('/api/ai/video', {
            teamCode: teamCode || activeTeam.code,
            projectName: teamName || activeTeam.name,
            projectTitle: teamPatch?.title || projTitle,
            caption: result.videoCaption || `${teamName || activeTeam.name} · ${targetDur}s Model Showcase`,
            durationSec: targetDur,
            imageDataUrl: bannerDataUrl,
            imageUrl: projImageUrl,
          });
          if (vidRes.mediaUrl) {
            generatedMakingVideoUrl = vidRes.mediaUrl;
            resolvedVideoCaption = vidRes.caption || result.videoCaption;
          }
        } catch (vidErr) {
          console.warn('Video synthesis notice:', vidErr);
          bannerNotice = bannerNotice || 'Text edits succeeded! Video reel can also be generated inside the Making Studio below.';
        }
      }

      const aiMsg: AiChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        modelUsed: result.modelUsed,
        bannerNotice,
        confirmationPrompt: result.confirmationPrompt || 'Shall I apply Gemini’s changes live to Website, Banner & PPT?',
        scopeApplied: result.scopeApplied,
        proposedPatch: hasTeamChanges && teamPatch
          ? { ...teamPatch, subdomainId: validSub?.id || projSubdomainId }
          : undefined,
        proposedSettingsPatch:
          result.proposedSettingsPatch && Object.keys(result.proposedSettingsPatch).length > 0
            ? result.proposedSettingsPatch
            : undefined,
        generatedBannerUrl: bannerDataUrl,
        generatedMakingVideoUrl,
        videoCaption: resolvedVideoCaption,
        generatedAppUrls: result.generatedAppUrls,
        groundingSources: result.groundingSources,
        status: 'pending_confirmation',
      };

      setChatHistories(prev => ({
        ...prev,
        [activeTeam.id]: [...(prev[activeTeam.id] || []), aiMsg],
      }));
    } catch (err) {
      const errorMsg: AiChatMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        isError: true,
        retryPayload: payload,
        text: err instanceof Error ? err.message : 'Unable to reach AI Copilot right now.',
      };
      setChatHistories(prev => ({
        ...prev,
        [activeTeam.id]: [...(prev[activeTeam.id] || []), errorMsg],
      }));
    } finally {
      setChatBusy(false);
      setChatStatusNote(null);
    }
  };

  const handleSendAiChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeTeam || chatBusy) return;
    const msg = chatInput.trim();
    if (!msg && chatAttachments.length === 0) return;

    await executeAiCopilotTurn({
      message: msg,
      attachments: [...chatAttachments],
      scope: chatScope,
      speedMode: chatSpeedMode,
      useInternet: chatUseInternet,
    });
  };

  // Confirm Gemini Proposal -> Applies Team / Banner / HTML App / Website CMS Changes
  const handleConfirmAiDraft = async (msgId: string, loadOnly = false) => {
    if (!activeTeam) return;
    const msg = (chatHistories[activeTeam.id] || []).find(m => m.id === msgId);
    if (!msg) return;

    const patch = msg.proposedPatch;
    const settingsPatch = msg.proposedSettingsPatch;
    const appUrls = msg.generatedAppUrls;

    if (patch) {
      const sub = SDG3_SUBDOMAINS.find(s => s.id === patch.subdomainId) || SDG3_SUBDOMAINS[0];
      if (patch.title) setProjTitle(patch.title.slice(0, 220));
      setProjSubdomainId(sub.id);
      if (patch.problem) setProjProblem(patch.problem.slice(0, 4000));
      if (patch.solution) setProjSolution(patch.solution.slice(0, 4000));
      if (patch.features?.length) {
        setProjFeaturesText(patch.features.join('\n'));
      } else if (patch.pptBullets?.length) {
        setProjFeaturesText(patch.pptBullets.join('\n'));
      }
      if (patch.applications) setProjApplications(patch.applications);
      if (patch.demoBadge) setProjDemoBadge(patch.demoBadge);
    }

    if (msg.generatedBannerUrl) {
      setProjImageUrl(msg.generatedBannerUrl);
      setProjBannerHasBakedTitle(true);
    }

    if (msg.generatedMakingVideoUrl) {
      setProjMakingMediaUrl(msg.generatedMakingVideoUrl);
      setProjMakingSourceKind('photo');
      if (msg.videoCaption) setProjMakingCaption(msg.videoCaption);
      if (patch?.makingDurationSec) {
        setProjMakingDurationSec(Math.max(2, Math.min(30, Number(patch.makingDurationSec) || 5)));
      }
    }

    if (appUrls?.demoHtmlUrl) {
      setProjDemoHtmlUrl(appUrls.demoHtmlUrl);
      setProjDemoHtmlName(appUrls.demoHtmlName);
      if (appUrls.demoAndroidZipUrl) setProjDemoAndroidZipUrl(appUrls.demoAndroidZipUrl);
    }

    if (settingsPatch) {
      if (settingsPatch.appTitle) setCmsAppTitle(settingsPatch.appTitle);
      if (settingsPatch.classBadge) setCmsClassBadge(settingsPatch.classBadge);
      if (settingsPatch.heroEyebrow) setCmsHeroEyebrow(settingsPatch.heroEyebrow);
      if (settingsPatch.schoolName) setCmsSchoolName(settingsPatch.schoolName);
      if (settingsPatch.schoolLocation) setCmsSchoolLocation(settingsPatch.schoolLocation);
      if (settingsPatch.tagline) setCmsTagline(settingsPatch.tagline);
      if (settingsPatch.heroSubtitle) setCmsHeroSubtitle(settingsPatch.heroSubtitle);
      if (settingsPatch.announcement) setAnnouncement(settingsPatch.announcement);
      if (settingsPatch.sdg17BadgeLabel) setCmsSdg17Label(settingsPatch.sdg17BadgeLabel);
      if (settingsPatch.sdg3BadgeLabel) setCmsSdg3Label(settingsPatch.sdg3BadgeLabel);
      if (settingsPatch.feature1Title) setCmsFeature1Title(settingsPatch.feature1Title);
      if (settingsPatch.feature1Desc) setCmsFeature1Desc(settingsPatch.feature1Desc);
      if (settingsPatch.feature2Title) setCmsFeature2Title(settingsPatch.feature2Title);
      if (settingsPatch.feature2Desc) setCmsFeature2Desc(settingsPatch.feature2Desc);
      if (settingsPatch.ctaCodeLabel) setCmsCtaCodeLabel(settingsPatch.ctaCodeLabel);
      if (settingsPatch.ctaProjectsLabel) setCmsCtaProjectsLabel(settingsPatch.ctaProjectsLabel);
      if (settingsPatch.ctaSdgLabel) setCmsCtaSdgLabel(settingsPatch.ctaSdgLabel);
      if (typeof settingsPatch.homeCycleSeconds === 'number') {
        setCmsHomeCycleSeconds(Math.max(2, Math.min(15, settingsPatch.homeCycleSeconds)));
      }
      if (typeof settingsPatch.showFeatureCards === 'boolean') setCmsShowFeatureCards(settingsPatch.showFeatureCards);
      if (typeof settingsPatch.showAnnouncementBar === 'boolean') setCmsShowAnnouncementBar(settingsPatch.showAnnouncementBar);
      if (typeof settingsPatch.showDevCredit === 'boolean') setCmsShowDevCredit(settingsPatch.showDevCredit);
      if (typeof settingsPatch.showUpcomingQueue === 'boolean') setCmsShowUpcomingQueue(settingsPatch.showUpcomingQueue);
      if (settingsPatch.pptSubtitle) setPptSubtitle(settingsPatch.pptSubtitle);
      if (typeof settingsPatch.isVotingOpen === 'boolean') setVotingOpen(settingsPatch.isVotingOpen);
      if (typeof settingsPatch.areResultsPublished === 'boolean') setResultsPublished(settingsPatch.areResultsPublished);
    }

    if (loadOnly) {
      showNotice('success', 'Loaded Gemini draft into editor! Review and click Save when ready.');
      return;
    }

    try {
      if (patch || msg.generatedBannerUrl || msg.generatedMakingVideoUrl || appUrls) {
        const sub = patch
          ? SDG3_SUBDOMAINS.find(s => s.id === patch.subdomainId) || SDG3_SUBDOMAINS[0]
          : undefined;
        const confirmedDur = Math.max(
          2,
          Math.min(30, Number(patch?.makingDurationSec) || projMakingDurationSec || 5)
        );
        const updatePayload: Partial<ProjectTeam> = {
          ...(patch
            ? {
                title: patch.title?.slice(0, 220),
                subdomainId: sub?.id,
                subdomainName: sub?.name,
                problem: patch.problem?.slice(0, 4000),
                solution: patch.solution?.slice(0, 4000),
                features: (patch.features || []).slice(0, 8),
                applications: patch.applications,
                demoBadge: patch.demoBadge,
                pptHeadline: (patch.pptHeadline || patch.title || '').slice(0, 220),
                pptBullets: (patch.pptBullets || []).slice(0, 4),
              }
            : {}),
          ...(msg.generatedBannerUrl ? { imageUrl: msg.generatedBannerUrl, bannerHasBakedTitle: true } : {}),
          ...(msg.generatedMakingVideoUrl
            ? {
                makingMediaUrl: msg.generatedMakingVideoUrl,
                makingMediaType: 'video',
                makingSourceKind: 'photo',
                makingDurationSec: confirmedDur,
                ...(msg.videoCaption ? { makingCaption: msg.videoCaption } : {}),
              }
            : {}),
          ...(appUrls?.demoHtmlUrl
            ? {
                demoHtmlUrl: appUrls.demoHtmlUrl,
                demoHtmlName: appUrls.demoHtmlName,
                ...(appUrls.demoAndroidZipUrl ? { demoAndroidZipUrl: appUrls.demoAndroidZipUrl } : {}),
              }
            : {}),
        };

        await executeOrRequestChange({
          actionType: 'update_team',
          targetId: activeTeam.id,
          summary: `Gemini Update #${activeTeam.number} ${activeTeam.name}`,
          payload: updatePayload as Record<string, unknown>,
          directCommit: () => onUpdateTeam(activeTeam.id, updatePayload),
          directSuccessMessage: `Confirmed! Gemini updated "${activeTeam.name}" live!`,
        });
      }

      if (settingsPatch && Object.keys(settingsPatch).length > 0) {
        await executeOrRequestChange({
          actionType: 'update_settings',
          targetId: 'settings',
          summary: 'Gemini Website & Home CMS Update',
          payload: settingsPatch as Record<string, unknown>,
          directCommit: () => onUpdateSettings(settingsPatch),
          directSuccessMessage: 'Confirmed! Gemini updated live Website & Home CMS!',
        });
      }

      setChatHistories(prev => ({
        ...prev,
        [activeTeam.id]: (prev[activeTeam.id] || []).map(item =>
          item.id === msgId
            ? { ...item, status: isSubAdmin ? 'submitted_for_approval' : 'applied' }
            : item
        ),
      }));
    } catch {
      showNotice('error', 'Failed to apply confirmed Gemini changes.');
    }
  };

  const handleDiscardAiDraft = (msgId: string) => {
    if (!activeTeam) return;
    setChatHistories(prev => ({
      ...prev,
      [activeTeam.id]: (prev[activeTeam.id] || []).map(item =>
        item.id === msgId ? { ...item, status: 'discarded' } : item
      ),
    }));
  };

  // AI Action: Polish Individual Text Field
  const handleAiPolishField = async (
    key: string,
    fieldLabel: string,
    currentText: string,
    setter: (val: string) => void
  ) => {
    setAiBusyKey(key);
    try {
      const res = await callAiTextApi('polish-text', {
        fieldLabel,
        currentText,
        context: `${cmsSchoolName} · ${cmsClassBadge} · ${activeTeam?.name || 'Exhibition'}`,
      });
      if (res.text) {
        setter(res.text);
        showNotice('success', `AI polished ${fieldLabel}.`);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'AI polish failed.');
    } finally {
      setAiBusyKey(null);
    }
  };

  // AI Action: Generate Titled Project Model Banner Artwork
  const handleAiGenerateProjectVisual = async () => {
    if (!activeTeam) return;
    setAiBusyKey('proj-image');
    try {
      const sub = SDG3_SUBDOMAINS.find(s => s.id === projSubdomainId);
      const jpegDataUrl = await callAiPosterApi({
        projectName: teamName || activeTeam.name,
        projectTitle: projTitle || activeTeam.title,
        subdomainName: sub?.name || activeTeam.subdomainName,
        prompt:
          aiVisualPrompt.trim() ||
          `Scientific 3D exhibition model apparatus for ${teamName || activeTeam.name}: ${projTitle || activeTeam.title}`,
        teamNumber,
        teamCode,
        bakeTitleBanner: true,
      });
      setProjImageUrl(jpegDataUrl);
      setProjBannerHasBakedTitle(true);
      showNotice('success', 'AI generated titled project model banner! Click Save below to publish.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'AI image synthesis failed.');
    } finally {
      setAiBusyKey(null);
    }
  };

  // AI Action: Generate Home CMS Copy
  const handleAiDraftCmsCopy = async () => {
    setAiBusyKey('cms-copy');
    try {
      const res = await callAiTextApi('cms-copy', {
        notes: aiCmsPrompt.trim() || `${cmsSchoolName} ${cmsClassBadge} UN SDG 3 Science & Health Exhibition`,
      });
      const d = res.data || {};
      if (d.tagline) setCmsTagline(String(d.tagline).slice(0, 115));
      if (d.heroSubtitle) setCmsHeroSubtitle(String(d.heroSubtitle).slice(0, 580));
      if (d.announcement) setAnnouncement(String(d.announcement).slice(0, 950));
      if (d.feature1Title) setCmsFeature1Title(String(d.feature1Title).slice(0, 80));
      if (d.feature1Desc) setCmsFeature1Desc(String(d.feature1Desc).slice(0, 240));
      if (d.feature2Title) setCmsFeature2Title(String(d.feature2Title).slice(0, 80));
      if (d.feature2Desc) setCmsFeature2Desc(String(d.feature2Desc).slice(0, 240));
      showNotice('success', 'Gemini drafted front website copy! Click Save App & Home CMS.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gemini CMS draft failed.');
    } finally {
      setAiBusyKey(null);
    }
  };

  // AI Action: Generate Home Hero Backdrop Visual (Clean backdrop without title ribbon)
  const handleAiGenerateHeroVisual = async () => {
    setAiBusyKey('cms-image');
    try {
      const jpegDataUrl = await callAiPosterApi({
        projectName: cmsAppTitle,
        subdomainName: 'UN SDG 3 Good Health & Well-Being',
        prompt: aiCmsVisualPrompt.trim() || 'Futuristic dark emerald cosmic health & medical technology panorama, Earth horizon, glowing biosensors',
        bakeTitleBanner: false,
      });
      setCmsHeroBannerUrl(jpegDataUrl);
      showNotice('success', 'AI generated new Home backdrop! Click Save App & Home CMS.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'AI hero visual failed.');
    } finally {
      setAiBusyKey(null);
    }
  };

  // Execute Confirmed Reset of All Ratings to 0.0
  const handleConfirmResetAllRatings = async () => {
    setIsResettingRatings(true);
    try {
      await executeOrRequestChange({
        actionType: 'reset_ratings',
        targetId: 'all',
        summary: `Reset all ${competitiveTeams.length} competing booths and visitor ratings back to 0.0 for Project Day kickoff`,
        payload: { resetAt: new Date().toISOString() },
        directCommit: () => onResetAllRatings(),
        directSuccessMessage: 'All scores and reviews reset cleanly to 0.0 for Project Day!',
      });
      setConfirmResetRatings(false);
    } catch {
      showNotice('error', 'Failed to reset ratings.');
    } finally {
      setIsResettingRatings(false);
    }
  };

  // Save Unified Team + Web + PPT Changes
  const handleSaveUnifiedTeamAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeam) return;
    const cleanCode = teamCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (cleanCode.length !== 4) {
      showNotice('error', 'Booth code must be exactly 4 letters/characters.');
      return;
    }
    const duplicate = teams.find(t => t.id !== activeTeam.id && t.code.toUpperCase() === cleanCode);
    if (duplicate) {
      showNotice('error', `Code "${cleanCode}" is already assigned to Team #${duplicate.number} (${duplicate.name}).`);
      return;
    }
    if (teamMembers.length === 0) {
      showNotice('error', 'Please assign at least 1 student to the team.');
      return;
    }

    const sub = SDG3_SUBDOMAINS.find(s => s.id === projSubdomainId);
    const featuresArray = projFeaturesText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 12);
    const cleanTitle = projTitle.trim().slice(0, 220);

    const payload: Partial<ProjectTeam> = {
      number: Number(teamNumber) || activeTeam.number,
      name: teamName.trim().slice(0, 120),
      code: cleanCode,
      members: teamMembers.slice(0, 10),
      title: cleanTitle,
      subdomainId: projSubdomainId.slice(0, 100),
      subdomainName: (sub?.name || activeTeam.subdomainName).slice(0, 150),
      problem: projProblem.trim().slice(0, 4000),
      solution: projSolution.trim().slice(0, 4000),
      applications: projApplications.trim().slice(0, 2000),
      demoBadge: projDemoBadge.trim().slice(0, 120),
      demoHtmlUrl: projDemoHtmlUrl.trim().slice(0, 500),
      demoHtmlName: projDemoHtmlName.trim().slice(0, 160),
      demoAndroidZipUrl: projDemoAndroidZipUrl.trim().slice(0, 500),
      demoApkUrl: projDemoApkUrl.trim().slice(0, 500),
      demoApkName: projDemoApkName.trim().slice(0, 160),
      makingMediaUrl: projMakingMediaUrl.trim().slice(0, 500),
      makingMediaType: projMakingMediaUrl ? ('video' as const) : ('' as const),
      makingSourceKind: projMakingMediaUrl ? (projMakingSourceKind || ('video' as const)) : ('' as const),
      makingDurationSec: projMakingMediaUrl ? Math.max(2, Math.min(30, projMakingDurationSec || 5)) : 0,
      makingCaption: projMakingCaption.trim().slice(0, 200),
      features: featuresArray,
      pptHeadline: cleanTitle,
      pptBullets: featuresArray.slice(0, 3),
      bannerHasBakedTitle: projBannerHasBakedTitle,
      ...(projImageUrl ? { imageUrl: projImageUrl } : {}),
    };

    try {
      await executeOrRequestChange({
        actionType: 'update_team',
        targetId: activeTeam.id,
        summary: `Update Team #${teamNumber} (${teamName}) — ${projTitle.slice(0, 60)}`,
        payload: payload as Record<string, unknown>,
        directCommit: () => onUpdateTeam(activeTeam.id, payload),
        directSuccessMessage: `Saved Team #${teamNumber} (${teamName}) — Website & Classroom PPT updated live!`,
      });
    } catch {
      showNotice('error', 'Failed to save changes.');
    }
  };

  // Save Full App & Front Website CMS Settings
  const handleSaveCmsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<ExhibitionSettings> = {
      appTitle: cmsAppTitle.trim().slice(0, 80) || 'MVM PROJECT DAY',
      classBadge: cmsClassBadge.trim().slice(0, 40) || 'CLASS 9-A',
      heroEyebrow: cmsHeroEyebrow.trim().slice(0, 120),
      schoolName: cmsSchoolName.trim().slice(0, 120) || 'Maharishi Vidya Mandir',
      schoolLocation: cmsSchoolLocation.trim().slice(0, 160),
      tagline: cmsTagline.trim().slice(0, 120),
      heroSubtitle: cmsHeroSubtitle.trim().slice(0, 600),
      announcement: announcement.trim().slice(0, 1000),
      heroBannerUrl: cmsHeroBannerUrl,
      sdg17BadgeLabel: cmsSdg17Label.trim().slice(0, 40) || '17 UN SDGs',
      sdg3BadgeLabel: cmsSdg3Label.trim().slice(0, 40) || 'Good Health',
      feature1Title: cmsFeature1Title.trim().slice(0, 80),
      feature1Desc: cmsFeature1Desc.trim().slice(0, 240),
      feature2Title: cmsFeature2Title.trim().slice(0, 80),
      feature2Desc: cmsFeature2Desc.trim().slice(0, 240),
      ctaCodeLabel: cmsCtaCodeLabel.trim().slice(0, 60) || 'Enter 4-Letter Team Code',
      ctaProjectsLabel: cmsCtaProjectsLabel.trim().slice(0, 60) || `All ${teams.length} Projects`,
      ctaSdgLabel: cmsCtaSdgLabel.trim().slice(0, 60) || 'SDG 3 Explorer',
      homeCycleSeconds: Math.max(2, Math.min(15, Number(cmsHomeCycleSeconds) || 3)),
      showFeatureCards: cmsShowFeatureCards,
      showAnnouncementBar: cmsShowAnnouncementBar,
      showDevCredit: cmsShowDevCredit,
      showUpcomingQueue: cmsShowUpcomingQueue,
      themeVariant: cmsThemeVariant,
    };

    try {
      await executeOrRequestChange({
        actionType: 'update_settings',
        targetId: 'settings',
        summary: `Update Full Home Website CMS (${payload.appTitle})`,
        payload: payload as Record<string, unknown>,
        directCommit: () => onUpdateSettings(payload),
        directSuccessMessage: 'Saved entire front website CMS configuration live!',
      });
    } catch {
      showNotice('error', 'Failed to save CMS settings.');
    }
  };

  const handleResetHomeDefaults = async () => {
    setCmsAppTitle(DEFAULT_EXHIBITION_SETTINGS.appTitle || 'MVM PROJECT DAY');
    setCmsClassBadge(DEFAULT_EXHIBITION_SETTINGS.classBadge || 'CLASS 9-A');
    setCmsHeroEyebrow(DEFAULT_EXHIBITION_SETTINGS.heroEyebrow || '');
    setCmsSchoolName(DEFAULT_EXHIBITION_SETTINGS.schoolName || 'Maharishi Vidya Mandir');
    setCmsSchoolLocation(DEFAULT_EXHIBITION_SETTINGS.schoolLocation || '');
    setCmsTagline(DEFAULT_EXHIBITION_SETTINGS.tagline || 'Small Ideas. Big Changes.');
    setCmsHeroSubtitle(DEFAULT_EXHIBITION_SETTINGS.heroSubtitle || '');
    setAnnouncement(DEFAULT_EXHIBITION_SETTINGS.announcement || '');
    setCmsHeroBannerUrl('');
    setCmsSdg17Label(DEFAULT_EXHIBITION_SETTINGS.sdg17BadgeLabel || '17 UN SDGs');
    setCmsSdg3Label(DEFAULT_EXHIBITION_SETTINGS.sdg3BadgeLabel || 'Good Health');
    setCmsFeature1Title(DEFAULT_EXHIBITION_SETTINGS.feature1Title || '');
    setCmsFeature1Desc(DEFAULT_EXHIBITION_SETTINGS.feature1Desc || '');
    setCmsFeature2Title(DEFAULT_EXHIBITION_SETTINGS.feature2Title || '');
    setCmsFeature2Desc(DEFAULT_EXHIBITION_SETTINGS.feature2Desc || '');
    setCmsCtaCodeLabel(DEFAULT_EXHIBITION_SETTINGS.ctaCodeLabel || 'Enter 4-Letter Team Code');
    setCmsCtaProjectsLabel(DEFAULT_EXHIBITION_SETTINGS.ctaProjectsLabel || 'Browse All Projects');
    setCmsCtaSdgLabel(DEFAULT_EXHIBITION_SETTINGS.ctaSdgLabel || 'SDG 3 Explorer');
    setCmsHomeCycleSeconds(3);
    setCmsShowFeatureCards(true);
    setCmsShowAnnouncementBar(true);
    setCmsShowDevCredit(true);
    setCmsShowUpcomingQueue(true);
    showNotice('success', 'Loaded default MVM PROJECT DAY Home layout into editor. Click Save below to publish.');
  };

  // Save Classroom PPT Deck Settings
  const handleSavePptSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<ExhibitionSettings> = {
      pptSubtitle: pptSubtitle.trim().slice(0, 240),
      pptAutoAdvanceSeconds: Math.max(3, Math.min(60, Number(pptAutoSeconds) || 8)),
      enablePptMusic: pptEnableMusic,
    };
    try {
      await executeOrRequestChange({
        actionType: 'update_settings',
        targetId: 'settings',
        summary: `Update Classroom PPT Deck timing (${payload.pptAutoAdvanceSeconds}s)`,
        payload: payload as Record<string, unknown>,
        directCommit: () => onUpdateSettings(payload),
        directSuccessMessage: 'Classroom PPT presentation & music settings saved live!',
      });
    } catch {
      showNotice('error', 'Failed to save PPT settings.');
    }
  };

  // Update Own Admin ID & Password after Login
  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (credNewPass !== credConfirmPass) {
      showNotice('error', 'New password and confirm password do not match.');
      return;
    }
    setCredBusy(true);
    const res = await onChangeCredentials(credCurrentPass, credNewId, credNewPass);
    setCredBusy(false);
    if (!res.ok) {
      showNotice('error', res.error || 'Could not update credentials.');
    } else {
      setCredCurrentPass('');
      setCredNewPass('');
      setCredConfirmPass('');
      showNotice('success', `Credentials updated! Your login ID is now "${credNewId}".`);
    }
  };

  // Create Sub-Admin / Role Account (Main Admin Only)
  const handleCreateSubAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin) return;
    setSubAdminBusy(true);
    const res = await onCreateSubAdmin({
      adminId: newSubAdminId,
      displayName: newSubAdminName || newSubAdminId,
      password: newSubAdminPass,
      role: newSubAdminRole,
    });
    setSubAdminBusy(false);
    if (!res.ok) {
      showNotice('error', res.error || 'Failed to create account.');
    } else {
      showNotice('success', `Created ${getRoleBadgeLabel(newSubAdminRole)} account "${newSubAdminId}".`);
      setNewSubAdminId('');
      setNewSubAdminName('');
      setNewSubAdminPass('');
      setNewSubAdminRole('sub_admin');
    }
  };

  // Create New Team (Initializes cleanly at 0.0!)
  const handleCreateNewTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newTeamCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (cleanCode.length !== 4) {
      showNotice('error', 'Access code must be 4 characters.');
      return;
    }
    if (teams.some(t => t.code.toUpperCase() === cleanCode)) {
      showNotice('error', `Code "${cleanCode}" is already used by another team.`);
      return;
    }
    const sub = SDG3_SUBDOMAINS.find(s => s.id === newTeamSubdomainId) || SDG3_SUBDOMAINS[0];
    const nextNum = teams.reduce((max, t) => Math.max(max, t.number), 0) + 1;
    const newId = `team-${Date.now()}`;

    const newTeam: ProjectTeam = {
      id: newId,
      number: nextNum,
      name: newTeamName.trim().slice(0, 120),
      code: cleanCode,
      title: (newTeamTitle.trim() || `SDG 3.8 · ${newTeamName.trim()}`).slice(0, 220),
      subdomainId: sub.id,
      subdomainName: sub.name,
      problem: 'Describe the core health challenge addressed by this team.',
      solution: 'Describe the proposed scientific innovation and prototype.',
      features: ['Key innovation highlight 1', 'Key innovation highlight 2'],
      applications: 'Community and school applications.',
      pptHeadline: `${newTeamName.trim()}: ${newTeamTitle.trim() || sub.name}`,
      pptBullets: [
        'Addresses real-world SDG 3 health challenge',
        'Student-engineered functional scientific model',
        'Ready for school & community deployment',
      ],
      members: [ALL_STUDENT_CATALOG[0]],
      imageUrl: EXHIBITION_ARTWORK_LIBRARY[0].url,
      bannerHasBakedTitle: false,
      ratingCount: 0,
      ratingAverage: 0,
      demoBadge: 'Student Prototype',
    };

    try {
      await executeOrRequestChange({
        actionType: 'add_team',
        targetId: newId,
        summary: `Create new Team #${nextNum}: ${newTeam.name} (${cleanCode})`,
        payload: newTeam as unknown as Record<string, unknown>,
        directCommit: async () => {
          await onAddTeam(newTeam);
          setSelectedTeamId(newId);
          setSection('projects');
        },
        directSuccessMessage: `Created Team #${nextNum}: ${newTeam.name} (${cleanCode}) at 0.0 — added to Web & PPT!`,
      });
      setShowAddModal(false);
      setNewTeamName('');
      setNewTeamCode('');
      setNewTeamTitle('');
    } catch {
      showNotice('error', 'Could not create team in database.');
    }
  };

  // Shared helper: optimize photo & store reliably on /uploads/photos/* so Firestore stays lightweight
  const uploadPhotoToServer = async (file: File, prefix: string, maxWidth = 1200): Promise<string> => {
    const token = localStorage.getItem('mvm_admin_session_token');
    const dataUrl = await compressImageFile(file, maxWidth, 0.94);
    if (!token) {
      return dataUrl;
    }

    const resp = await fetch('/api/projects/upload-photo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        prefix,
        fileBase64: dataUrl,
      }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json.ok || !json.photoUrl) {
      throw new Error(json?.error || 'Photo upload failed on server.');
    }
    const uploadedUrl = String(json.photoUrl);
    clearBrokenMediaUrl(uploadedUrl);
    return uploadedUrl;
  };

  const handleProjectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeTeam) return;
    setPhotoUploadBusy('project');
    try {
      const photoUrl = await uploadPhotoToServer(file, `${teamCode || activeTeam.code}_banner`, 1200);
      setProjImageUrl(photoUrl);
      setProjBannerHasBakedTitle(false);
      if (isMainAdmin) {
        await onUpdateTeam(activeTeam.id, { imageUrl: photoUrl, bannerHasBakedTitle: false });
        showNotice('success', 'Project photo uploaded and saved live!');
      } else {
        showNotice('success', 'Project photo uploaded! Click Submit Changes below to save.');
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not upload project photo.');
    } finally {
      setPhotoUploadBusy(null);
    }
  };

  const handleHeroBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoUploadBusy('hero');
    try {
      const photoUrl = await uploadPhotoToServer(file, 'home_hero', 1400);
      setCmsHeroBannerUrl(photoUrl);
      if (isMainAdmin) {
        await onUpdateSettings({ heroBannerUrl: photoUrl });
        showNotice('success', 'Home hero photo uploaded and saved live!');
      } else {
        showNotice('success', 'Hero backdrop ready. Click Save App & Home CMS below.');
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not upload hero photo.');
    } finally {
      setPhotoUploadBusy(null);
    }
  };

  const handleStudentPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoUploadBusy('custom-student');
    try {
      const photoUrl = await uploadPhotoToServer(file, `student_${teamCode || '9A'}`, 1000);
      setCustomStudentPhoto(photoUrl);
      showNotice('success', 'Student photo uploaded! Click "+ Add Student" to attach.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not upload student photo.');
    } finally {
      setPhotoUploadBusy(null);
    }
  };

  const handleExistingMemberPhotoUpload = async (memberIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeTeam) return;
    setPhotoUploadBusy(`member-${memberIndex}`);
    try {
      const memberName = teamMembers[memberIndex]?.name || `student_${memberIndex}`;
      const photoUrl = await uploadPhotoToServer(file, `${teamCode || activeTeam.code}_${memberName}`, 1000);
      const updatedMembers = teamMembers.map((m, idx) =>
        idx === memberIndex ? { ...m, photoUrl } : m
      );
      setTeamMembers(updatedMembers);
      if (isMainAdmin) {
        await onUpdateTeam(activeTeam.id, { members: updatedMembers });
        showNotice('success', `Updated & saved photo for ${memberName}!`);
      } else {
        showNotice('success', `Updated photo for ${memberName}. Submit Changes to apply.`);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Could not upload student photo.');
    } finally {
      setPhotoUploadBusy(null);
    }
  };

  // Upload Video or Photo -> Uses 512KB Binary Chunked Transfer for media >400KB + Multi-Tier FFmpeg MP4 Reel conversion
  const handleProjectMakingFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeTeam) return;

    if (file.size === 0) {
      showNotice('error', 'Selected file appears empty (0 bytes). Please choose another video or photo.');
      return;
    }

    if (file.size > 180 * 1024 * 1024) {
      showNotice('error', 'Video or photo must be under 180 MB.');
      return;
    }

    const token = localStorage.getItem('mvm_admin_session_token');
    if (!token) {
      showNotice('error', 'Admin session expired. Please sign in again.');
      return;
    }

    const dur = Math.max(2, Math.min(30, Number(projMakingDurationSec) || 5));
    setMakingUploadBusy(true);
    setMakingUploadProgress('Preparing media...');
    try {
      let bodyPayload: Record<string, unknown>;

      if (file.size > 400 * 1024) {
        // Chunked binary upload (512 KB slices) bypasses Cloud Run/proxy body caps cleanly
        const chunkSize = 512 * 1024;
        const totalChunks = Math.ceil(file.size / chunkSize);
        const uploadId = `vid_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

        for (let i = 0; i < totalChunks; i++) {
          const slice = file.slice(i * chunkSize, (i + 1) * chunkSize);
          const pct = Math.round(((i + 1) / totalChunks) * 100);
          setMakingUploadProgress(`Uploading ${pct}% (${i + 1}/${totalChunks})...`);
          const chunkResp = await fetch('/api/uploads/making-chunk', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              Authorization: `Bearer ${token}`,
              'x-upload-id': uploadId,
              'x-chunk-index': String(i),
              'x-total-chunks': String(totalChunks),
            },
            body: slice,
          });
          if (chunkResp.status === 401 || chunkResp.status === 403) {
            throw new Error('Admin session expired or lacks upload permission. Please sign in again.');
          }
          const chunkJson = await chunkResp.json().catch(() => ({}));
          if (!chunkResp.ok || !chunkJson.ok) {
            throw new Error(chunkJson?.error || `Failed uploading part ${i + 1} of ${totalChunks}.`);
          }
        }

        bodyPayload = {
          teamCode: teamCode || activeTeam.code,
          fileName: file.name,
          mimeType: file.type,
          uploadId,
          totalChunks,
          trimStartSec: makingTrimStartSec,
          durationSec: dur,
          caption: projMakingCaption,
        };
      } else {
        setMakingUploadProgress('Uploading file...');
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read media file.'));
          reader.readAsDataURL(file);
        });
        bodyPayload = {
          teamCode: teamCode || activeTeam.code,
          fileName: file.name,
          mimeType: file.type,
          trimStartSec: makingTrimStartSec,
          durationSec: dur,
          caption: projMakingCaption,
          fileBase64: dataUrl,
        };
      }

      setMakingUploadProgress(`Converting to ${dur}s MP4 Reel...`);
      const resp = await fetch('/api/projects/upload-making', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyPayload),
      });
      if (resp.status === 401 || resp.status === 403) {
        throw new Error('Admin session expired or lacks upload permission. Please sign in again.');
      }
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json.ok || !json.mediaUrl) {
        throw new Error(json?.error || `Could not process ${dur}-second Making Reel.`);
      }

      const resolvedSourceKind = json.sourceKind === 'photo' ? 'photo' : 'video';
      const resolvedCaption = json.caption && !projMakingCaption.trim() ? String(json.caption) : projMakingCaption.trim();

      clearBrokenMediaUrl(json.mediaUrl);
      void prefetchVideoUrl(json.mediaUrl);
      setMakingPreviewFailed(false);
      setProjMakingMediaUrl(json.mediaUrl);
      setProjMakingSourceKind(resolvedSourceKind);
      if (resolvedCaption && !projMakingCaption.trim()) {
        setProjMakingCaption(resolvedCaption);
      }

      if (isMainAdmin) {
        await onUpdateTeam(activeTeam.id, {
          makingMediaUrl: json.mediaUrl,
          makingMediaType: 'video',
          makingSourceKind: resolvedSourceKind,
          makingDurationSec: dur,
          ...(resolvedCaption ? { makingCaption: resolvedCaption.slice(0, 160) } : {}),
        });
        showNotice('success', `Uploaded & saved ${file.name} permanently in Firebase as a ${dur}.0s MP4 Reel!`);
      } else {
        showNotice('success', `Converted ${file.name} to a ${dur}.0s MP4 Reel! Click Save below to submit.`);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : `${dur}s Making Reel conversion failed.`);
    } finally {
      setMakingUploadBusy(false);
      setMakingUploadProgress('');
    }
  };

  // Generate Dynamic-Duration MP4 Showcase Reel directly from Project Banner & Title via FFmpeg
  const handleAiGenerate5sVideo = async () => {
    if (!activeTeam || makingUploadBusy) return;
    const dur = Math.max(2, Math.min(30, Number(projMakingDurationSec) || 5));
    setMakingUploadBusy(true);
    setMakingUploadProgress(`Synthesizing ${dur}s MP4 reel...`);
    try {
      const json = await postAiJsonWithRetry<{
        ok: boolean;
        mediaUrl?: string;
        caption?: string;
      }>('/api/ai/video', {
        teamCode: teamCode || activeTeam.code,
        projectName: teamName || activeTeam.name,
        projectTitle: projTitle || activeTeam.title,
        caption: projMakingCaption.trim() || `${teamName || activeTeam.name} · ${dur}s Model Showcase`,
        durationSec: dur,
        imageDataUrl: projImageUrl.startsWith('data:image/') ? projImageUrl : undefined,
        imageUrl: projImageUrl.startsWith('/') ? projImageUrl : undefined,
      });
      if (!json.mediaUrl) {
        throw new Error(`Could not generate ${dur}-second showcase video.`);
      }
      clearBrokenMediaUrl(json.mediaUrl);
      void prefetchVideoUrl(json.mediaUrl);
      setMakingPreviewFailed(false);
      setProjMakingMediaUrl(json.mediaUrl);
      setProjMakingSourceKind('photo');
      const resolvedCaption = json.caption && !projMakingCaption.trim() ? String(json.caption) : projMakingCaption.trim();
      if (resolvedCaption && !projMakingCaption.trim()) {
        setProjMakingCaption(resolvedCaption);
      }

      if (isMainAdmin) {
        await onUpdateTeam(activeTeam.id, {
          makingMediaUrl: json.mediaUrl,
          makingMediaType: 'video',
          makingSourceKind: 'photo',
          makingDurationSec: dur,
          ...(resolvedCaption ? { makingCaption: resolvedCaption.slice(0, 160) } : {}),
        });
        showNotice('success', `Generated & stored ${dur}.0s MP4 showcase video permanently in Firebase!`);
      } else {
        showNotice('success', `Generated ${dur}.0-second MP4 showcase video! Click Save below to publish.`);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : `${dur}s AI video generation failed.`);
    } finally {
      setMakingUploadBusy(false);
      setMakingUploadProgress('');
    }
  };

  // Upload Student HTML App (Auto-converted to Android Studio WebView ZIP!) OR Signed Android APK
  const handleProjectAppFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'html' | 'apk'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeTeam) return;

    if (file.size > 18 * 1024 * 1024) {
      showNotice('error', 'App file must be under 18 MB.');
      return;
    }

    const token = localStorage.getItem('mvm_admin_session_token');
    if (!token) {
      showNotice('error', 'Admin session expired. Please sign in again.');
      return;
    }

    setAppUploadBusy(kind);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read selected file.'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch('/api/projects/upload-app', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          teamId: activeTeam.id,
          teamName: teamName || activeTeam.name,
          fileName: file.name,
          fileBase64: dataUrl,
          kind,
        }),
      });

      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        throw new Error(json.error || `Failed to upload ${kind.toUpperCase()} file.`);
      }

      if (kind === 'html') {
        setProjDemoHtmlUrl(json.fileUrl);
        setProjDemoHtmlName(json.fileName);
        if (json.androidZipUrl) {
          setProjDemoAndroidZipUrl(json.androidZipUrl);
        }
        showNotice(
          'success',
          `Attached "${json.fileName}" + built Android Studio APK source bundle! Click Save below to publish.`
        );
      } else {
        setProjDemoApkUrl(json.fileUrl);
        setProjDemoApkName(json.fileName);
        showNotice('success', `Attached Android APK "${json.fileName}"! Click Save below to publish.`);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'App upload failed.');
    } finally {
      setAppUploadBusy(null);
    }
  };

  // Build role-filtered Navigation Links
  const navLinks: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }[] = isPptViewer
    ? [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'ppt-control', label: 'Classroom PPT', icon: Presentation },
        { id: 'settings', label: 'Account', icon: Settings },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'projects', label: 'Teams & AI Copilot', icon: FolderKanban },
        { id: 'ppt-control', label: 'Classroom PPT', icon: Presentation },
        { id: 'app-cms', label: 'Home CMS', icon: Sliders },
        { id: 'ratings', label: 'Ratings & Reset', icon: Star },
        { id: 'results', label: 'Results', icon: Award },
        ...(isMainAdmin
          ? [
              {
                id: 'team-access' as AdminSection,
                label: 'Sub-Admins & Approvals',
                icon: UserCheck,
                badgeCount: pendingApprovals.length,
              },
            ]
          : []),
        { id: 'settings', label: 'Account & Sync', icon: Settings },
      ];

  return (
    <div className="fixed inset-0 z-50 bg-[#041B16] text-slate-100 flex flex-col lg:flex-row overflow-hidden animate-in fade-in duration-200">

      {/* LAPTOP / DESKTOP LEFT SIDEBAR (With Botanical Floral Framing) */}
      <aside className="hidden lg:flex relative w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-[#06241D] via-[#041C16] to-[#05201A] border-r border-emerald-400/25 p-5 overflow-hidden">
        <BotanicalLotusCorner className="absolute -bottom-8 -left-8 w-36 h-36 opacity-35 pointer-events-none" />
        <div className="relative z-10 space-y-5 overflow-y-auto pr-1">
          <div className="flex items-center gap-3 pb-4 border-b border-emerald-400/20">
            <MvmLogo size="sm" />
            <div className="leading-tight overflow-hidden">
              <div className="flex items-center gap-1.5">
                <p className="font-heading font-bold text-sm text-white truncate">MVM Admin Panel</p>
                <FloralRibbonAccent className="w-7 h-2.5" />
              </div>
              <p className="text-[11px] text-emerald-300 font-mono truncate">
                {getRoleBadgeLabel(adminRole)}
              </p>
            </div>
          </div>

          {/* 1-Click Projector PPT Launch */}
          <button
            type="button"
            onClick={onOpenPpt}
            className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 font-heading font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.35)] hover:shadow-[0_0_28px_rgba(16,185,129,0.6)] transition-all"
          >
            <Presentation className="w-4 h-4" />
            <span>Launch Classroom PPT</span>
          </button>

          <nav className="space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.18)]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold shrink-0">
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-2 shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {adminDisplayName || adminId || 'Admin'}
              </p>
              <p className="text-[10px] text-emerald-400 font-mono truncate">
                ID: {adminId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span>Back to Public App</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <div className="flex-1 flex flex-col overflow-hidden relative bg-gradient-to-br from-[#05231C] via-[#041B16] to-[#062229]">
        <BotanicalLotusCorner flipX className="absolute -top-6 -right-6 w-40 h-40 opacity-30 pointer-events-none z-0" />

        {/* Top Bar (Includes Botanical Garland, Visible Sign Out & PPT on Mobile & Desktop!) */}
        <header className="relative z-10 shrink-0 bg-[#051F19]/96 border-b border-emerald-400/25 px-3 sm:px-6 py-3 flex items-center justify-between gap-2 overflow-hidden">
          <LushFloralToran className="absolute top-0 inset-x-0 h-6 opacity-45 pointer-events-none" />
          <div className="relative z-10 flex items-center gap-2.5 overflow-hidden">
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl bg-white/5 text-slate-200 hover:bg-white/10 cursor-pointer shrink-0"
              aria-label="Back to exhibition"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <FloralRibbonAccent className="w-9 h-3.5 hidden sm:block" />
                <h1 className="font-heading font-extrabold text-sm sm:text-xl text-white truncate">
                  {navLinks.find(n => n.id === section)?.label}
                </h1>
                <span className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                  isMainAdmin
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : isSubAdmin
                    ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                    : 'bg-sky-500/15 border-sky-500/35 text-sky-300'
                }`}>
                  {getRoleBadgeLabel(adminRole)}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                {adminDisplayName || adminId} · {cmsSchoolName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPpt}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.3)]"
            >
              <Presentation className="w-4 h-4" />
              <span className="hidden md:inline">Launch Classroom PPT</span>
              <span className="md:hidden">PPT</span>
            </button>

            {!isPptViewer && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="px-2.5 sm:px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer"
                title="Add New Team"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Team</span>
              </button>
            )}

            {/* Always-Visible Sign Out Button (Crucial for Mobile / Tablet Admins!) */}
            <button
              type="button"
              onClick={onSignOut}
              className="px-2.5 sm:px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              title="Sign Out of Admin"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
              <span className="sm:hidden">Out</span>
            </button>
          </div>
        </header>

        {/* Sub-Admin Notice Banner */}
        {isSubAdmin && (
          <div className="shrink-0 px-4 sm:px-6 py-2 bg-amber-500/10 border-b border-amber-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-200">
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                <strong>Sub-Admin Mode:</strong> You can view Classroom PPT anytime. Team, AI, CMS &amp; Reset edits go to <strong>Main Admin (Sai Roshan.P)</strong> for approval before going live.
              </span>
            </span>
          </div>
        )}

        {/* Mobile/Tablet Section Switcher */}
        <div className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-[#0a1120]/60 border-b border-white/10 overflow-x-auto shrink-0">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold">
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Toast Notification */}
        {toast && (
          <div className="px-4 sm:px-6 pt-3 shrink-0">
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                toast.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        {/* Scrollable Workspace Content */}
        <div className="relative z-10 flex-1 overflow-y-auto overscroll-y-contain p-4 sm:p-6 space-y-6">
          {/* Botanical Floral Conservatory Strip Across Top of Active Admin Tab */}
          <div className="relative rounded-2xl px-4 py-2.5 bg-[#072B22]/90 border border-emerald-400/30 flex items-center justify-between gap-3 overflow-hidden">
            <BotanicalBouquetAccent className="w-12 h-12 -my-3 -ml-2 opacity-80 shrink-0" />
            <FloralGarlandBanner className="flex-1 h-7 opacity-85" />
            <BotanicalBouquetAccent flipX className="w-12 h-12 -my-3 -mr-2 opacity-80 shrink-0" />
          </div>

          {/* 1. DASHBOARD OVERVIEW */}
          {section === 'dashboard' && (
            <div className="space-y-6 max-w-6xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  onClick={() => !isPptViewer && setSection('projects')}
                  className={`glass-panel rounded-2xl p-5 border border-white/10 transition-all ${!isPptViewer ? 'hover:border-emerald-500/40 cursor-pointer' : ''}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Users className="w-6 h-6 text-emerald-400" />
                    <span className="text-xs text-slate-400 font-mono">{cmsClassBadge}</span>
                  </div>
                  <p className="text-3xl font-heading font-extrabold text-white tabular-nums">
                    {teams.length}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Teams in Web &amp; PPT Deck</p>
                </div>

                <div
                  onClick={() => !isPptViewer && setSection('ratings')}
                  className={`glass-panel rounded-2xl p-5 border border-white/10 transition-all ${!isPptViewer ? 'hover:border-amber-500/40 cursor-pointer' : ''}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                    <span className="text-xs text-slate-400 font-mono">Parent Votes</span>
                  </div>
                  <p className="text-3xl font-heading font-extrabold text-white tabular-nums">
                    {totalRatingsCount}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Submitted Ratings</p>
                </div>

                <div
                  onClick={() => !isPptViewer && setSection('results')}
                  className={`glass-panel rounded-2xl p-5 border border-white/10 transition-all ${!isPptViewer ? 'hover:border-teal-500/40 cursor-pointer' : ''}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Award className="w-6 h-6 text-teal-400" />
                    <span className="text-xs text-slate-400 font-mono">Score / 5.0</span>
                  </div>
                  <p className="text-3xl font-heading font-extrabold text-white tabular-nums">
                    {overallAverageRating.toFixed(1)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {totalRatingsCount === 0 ? 'Clean 0.0 Ready for Kickoff' : 'Average Project Rating'}
                  </p>
                </div>
              </div>

              {/* Pending Sub-Admin Approval Alert for Main Admin */}
              {isMainAdmin && pendingApprovals.length > 0 && (
                <div className="glass-panel-glow rounded-2xl p-4 sm:p-5 border border-amber-400/50 bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-heading font-bold text-amber-200 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span>{pendingApprovals.length} Sub-Admin Change{pendingApprovals.length > 1 ? 's' : ''} Awaiting Your Approval</span>
                    </p>
                    <p className="text-xs text-slate-300">
                      Review and approve proposed team updates, AI banners, or CMS edits before they go live.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('team-access')}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    Review Approval Queue
                  </button>
                </div>
              )}

              {/* Quick Actions */}
              <div className="space-y-3">
                <h2 className="font-heading font-bold text-sm uppercase tracking-wider text-slate-400">
                  Quick Organizer Actions
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={onOpenPpt}
                    className="glass-panel-glow rounded-2xl p-4 border border-amber-400/45 bg-amber-500/10 hover:bg-amber-500/20 transition-all text-left flex items-center gap-3 cursor-pointer"
                  >
                    <Presentation className="w-5 h-5 text-amber-300 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-white">Launch Classroom PPT</span>
                  </button>

                  {!isPptViewer && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSection('projects')}
                        className="glass-panel rounded-2xl p-4 border border-white/10 hover:border-emerald-400/50 hover:bg-emerald-500/10 transition-all text-left flex items-center gap-3 cursor-pointer"
                      >
                        <Bot className="w-5 h-5 text-emerald-400 shrink-0" />
                        <span className="text-xs sm:text-sm font-semibold text-white">AI Copilot Chat + Banner</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSection('app-cms')}
                        className="glass-panel rounded-2xl p-4 border border-white/10 hover:border-emerald-400/50 hover:bg-emerald-500/10 transition-all text-left flex items-center gap-3 cursor-pointer"
                      >
                        <Sliders className="w-5 h-5 text-teal-400 shrink-0" />
                        <span className="text-xs sm:text-sm font-semibold text-white">Edit Home Screen</span>
                      </button>

                      {isMainAdmin ? (
                        <button
                          type="button"
                          onClick={() => setSection('team-access')}
                          className="glass-panel rounded-2xl p-4 border border-white/10 hover:border-amber-400/50 hover:bg-amber-500/10 transition-all text-left flex items-center gap-3 cursor-pointer"
                        >
                          <UserCheck className="w-5 h-5 text-amber-400 shrink-0" />
                          <span className="text-xs sm:text-sm font-semibold text-white">
                            Sub-Admins ({adminAccounts.length})
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSection('ratings')}
                          className="glass-panel rounded-2xl p-4 border border-white/10 hover:border-amber-400/50 hover:bg-amber-500/10 transition-all text-left flex items-center gap-3 cursor-pointer"
                        >
                          <RotateCcw className="w-5 h-5 text-amber-400 shrink-0" />
                          <span className="text-xs sm:text-sm font-semibold text-white">Reset Scores (0.0)</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Sub-Admin Own Pending Proposals Status */}
              {isSubAdmin && myRecentRequests.length > 0 && (
                <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
                  <h3 className="font-heading font-bold text-sm text-white">
                    Your Recent Approval Submissions
                  </h3>
                  <div className="space-y-2">
                    {myRecentRequests.map((req) => (
                      <div key={req.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                        <span className="text-slate-200 truncate">{req.summary}</span>
                        <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase shrink-0 ${
                          req.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : req.status === 'rejected'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Voting Status & Results Status */}
              {!isPptViewer && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="glass-panel rounded-2xl p-5 border border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-slate-400 uppercase">Voting Status</p>
                      <p className={`text-base font-heading font-bold mt-0.5 ${settings.isVotingOpen ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {settings.isVotingOpen ? 'Ongoing · Open to Visitors' : 'Paused / Closed'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{settings.votingEndsLabel || 'Project Day Live'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => executeOrRequestChange({
                        actionType: 'update_settings',
                        targetId: 'settings',
                        summary: `${!settings.isVotingOpen ? 'Resume' : 'Pause'} Public Voting`,
                        payload: { isVotingOpen: !settings.isVotingOpen },
                        directCommit: () => onUpdateSettings({ isVotingOpen: !settings.isVotingOpen }),
                        directSuccessMessage: `Public voting ${!settings.isVotingOpen ? 'resumed' : 'paused'}!`,
                      })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        settings.isVotingOpen
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {settings.isVotingOpen ? 'Pause Voting' : 'Resume Voting'}
                    </button>
                  </div>

                  <div className="glass-panel rounded-2xl p-5 border border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-slate-400 uppercase">Results Status</p>
                      <p className={`text-base font-heading font-bold mt-0.5 ${settings.areResultsPublished ? 'text-amber-300' : 'text-slate-300'}`}>
                        {settings.areResultsPublished ? 'Published on Leaderboard' : 'Hidden (Draft Mode)'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Toggle anytime from Results tab</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => executeOrRequestChange({
                        actionType: 'update_settings',
                        targetId: 'settings',
                        summary: `${!settings.areResultsPublished ? 'Publish' : 'Unpublish'} Final Results`,
                        payload: { areResultsPublished: !settings.areResultsPublished },
                        directCommit: () => onUpdateSettings({ areResultsPublished: !settings.areResultsPublished }),
                        directSuccessMessage: `Final results ${!settings.areResultsPublished ? 'published' : 'hidden'}!`,
                      })}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        settings.areResultsPublished
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white/10 text-white hover:bg-white/15'
                      }`}
                    >
                      {settings.areResultsPublished ? 'Unpublish' : 'Publish Now'}
                    </button>
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
                <h3 className="font-heading font-bold text-sm text-white">
                  Recent Visitor Reviews
                </h3>
                {ratings.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Clean slate at 0.0! Live visitor reviews submitted on smartphones will stream here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-white/5">
                    {ratings.slice(-5).reverse().map((r) => {
                      const t = teams.find(x => x.id === r.teamId);
                      return (
                        <div key={r.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                          <div className="truncate">
                            <span className="font-semibold text-white">{r.attendeeName}</span>
                            <span className="text-slate-400"> rated </span>
                            <span className="text-emerald-300 font-medium">{t?.name || r.teamId}</span>
                            {r.feedback && <p className="text-slate-400 truncate mt-0.5">&ldquo;{r.feedback}&rdquo;</p>}
                          </div>
                          <span className="font-mono text-amber-300 font-bold shrink-0">★ {r.stars}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. UNIFIED EDITOR + CONVERSATIONAL AI COPILOT CHAT */}
          {section === 'projects' && !isPptViewer && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl">
              {/* Left Team Picker Column */}
              <div className="lg:col-span-4 space-y-2.5">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Find team, student or code..."
                    value={teamSearch}
                    onChange={(e) => setTeamSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-1.5 max-h-[68vh] overflow-y-auto pr-1">
                  {filteredEditorTeams.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTeamId(t.id)}
                      className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        activeTeam?.id === t.id
                          ? 'bg-emerald-500/20 border-emerald-400/55 text-white'
                          : 'bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold truncate">
                          #{t.number} · {t.name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {t.isDisplayOnly ? 'Display Showcase · ' : ''}
                          {t.members.map(m => m.name).join(' & ')}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                          t.isDisplayOnly
                            ? 'bg-amber-400/20 text-amber-200 border-amber-400/40'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {t.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Unified Workspace: AI Copilot Chat + Team Form */}
              {activeTeam && (
                <div className="lg:col-span-8 space-y-5">

                  {/* GOOGLE GEMINI MULTIMODAL COPILOT STUDIO */}
                  <div className="glass-panel-glow rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#07271F] via-[#051E19] to-[#041512] border border-emerald-400/40 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 via-teal-500/20 to-amber-500/15 border border-emerald-400/45 flex items-center justify-center shrink-0">
                          <GeminiLogo size={22} withGlow />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xs sm:text-sm font-heading font-extrabold text-white">
                              Google Gemini Site &amp; Project Studio
                            </h3>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-[9px] font-mono font-bold text-emerald-300">
                              Hydrogen + 3.1 Flash Lite
                            </span>
                            {aiStatus && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-[9px] font-mono text-amber-200">
                                {aiStatus.geminiConfigured ? 'Gemini Connected' : 'Offline Key Missing'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-emerald-300 font-mono">
                            Images · 5s Videos · Internet Search · Edit {activeTeam.name}, Build HTML Apps, or Update Website
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* Internet Web Search Toggle */}
                        <button
                          type="button"
                          onClick={() => setChatUseInternet((v) => !v)}
                          className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-all ${
                            chatUseInternet
                              ? 'bg-teal-400/20 border-teal-400/50 text-teal-200'
                              : 'bg-slate-950/80 border-white/10 text-slate-400'
                          }`}
                          title="Allow live Internet Search grounding (SDG facts, science data)"
                        >
                          <Globe2 className="w-3 h-3" />
                          <span>{chatUseInternet ? 'Web: ON' : 'Web: OFF'}</span>
                        </button>

                        {/* Target Scope Switcher */}
                        <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-white/10">
                          {[
                            { id: 'auto' as const, label: 'Auto' },
                            { id: 'project' as const, label: 'Project' },
                            { id: 'website' as const, label: 'Full Web' },
                          ].map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setChatScope(s.id)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                                chatScope === s.id
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'text-slate-300 hover:text-white'
                              }`}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Chat Thread */}
                    <div
                      ref={chatScrollRef}
                      className="space-y-3 max-h-80 overflow-y-auto pr-1"
                    >
                      {activeChatMessages.length === 0 ? (
                        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2 text-xs text-slate-300">
                          <div className="flex items-center gap-2 font-semibold text-sky-300">
                            <GeminiLogo size={16} />
                            <span>Command Gemini to edit &ldquo;{activeTeam.name}&rdquo; OR the Entire Front Website:</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Fast <strong>Gemini 3.1 Flash Lite</strong> responds in seconds. Attach images, PDFs, or HTML and say e.g. &ldquo;Update {activeTeam.name} &amp; generate a titled banner&rdquo; or switch to Full Web and say &ldquo;Edit Home highlight cards, tagline, and button labels&rdquo;.
                          </p>
                        </div>
                      ) : (
                        activeChatMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[95%] rounded-2xl p-3.5 text-xs space-y-2.5 ${
                                msg.role === 'user'
                                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                                  : 'bg-slate-900/95 border border-sky-400/35 text-slate-200 w-full'
                              }`}
                            >
                              {msg.role === 'assistant' && (
                                <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/5">
                                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-sky-300">
                                    <GeminiLogo size={14} />
                                    <span>Gemini</span>
                                  </span>
                                  {msg.modelUsed && (
                                    <span className="text-[9px] font-mono text-slate-400">
                                      {msg.modelUsed}
                                    </span>
                                  )}
                                </div>
                              )}

                              {msg.attachmentNames && msg.attachmentNames.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {msg.attachmentNames.map((n, i) => (
                                    <span key={i} className="px-2 py-0.5 rounded bg-black/25 text-[10px] font-mono">
                                      📎 {n}
                                    </span>
                                  ))}
                                </div>
                              )}
                              <p className={`leading-relaxed whitespace-pre-line ${msg.isError ? 'text-amber-200' : ''}`}>
                                {msg.text}
                              </p>

                              {msg.groundingSources && msg.groundingSources.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {msg.groundingSources.map((src, idx) => (
                                    <a
                                      key={idx}
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/30 text-[10px] text-sky-300 hover:underline max-w-[210px] truncate"
                                    >
                                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                      <span className="truncate">{src.title || src.url}</span>
                                    </a>
                                  ))}
                                </div>
                              )}

                              {msg.bannerNotice && (
                                <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-lg px-2.5 py-1.5">
                                  {msg.bannerNotice}
                                </p>
                              )}

                              {msg.isError && msg.retryPayload && (
                                <div className="pt-1 flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={chatBusy}
                                    onClick={() => executeAiCopilotTurn(msg.retryPayload!, { skipAppendUserBubble: true })}
                                    className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                  >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    <span>Retry Prompt</span>
                                  </button>
                                </div>
                              )}

                              {/* Structured Gemini Draft Preview */}
                              {msg.role === 'assistant' &&
                                (msg.proposedPatch ||
                                  msg.proposedSettingsPatch ||
                                  msg.generatedBannerUrl ||
                                  msg.generatedMakingVideoUrl ||
                                  msg.generatedAppUrls) && (
                                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2.5">
                                    {msg.generatedBannerUrl && (
                                      <div className="rounded-xl overflow-hidden border border-emerald-400/40 bg-slate-950">
                                        <img
                                          src={msg.generatedBannerUrl}
                                          alt="Gemini Generated Titled Banner Preview"
                                          className="w-full aspect-video object-cover"
                                        />
                                      </div>
                                    )}

                                    {msg.generatedMakingVideoUrl && (
                                      <div className="rounded-xl overflow-hidden border border-amber-400/45 bg-black space-y-1">
                                        <video
                                          src={msg.generatedMakingVideoUrl}
                                          autoPlay
                                          loop
                                          muted
                                          playsInline
                                          controls
                                          className="w-full aspect-video object-cover"
                                        />
                                        <p className="px-2.5 pb-1.5 text-[10px] font-mono text-amber-300">
                                          🎬 Generated 5s MP4 Showcase Reel{msg.videoCaption ? ` · ${msg.videoCaption}` : ''}
                                        </p>
                                      </div>
                                    )}

                                    {msg.proposedPatch && (
                                      <div className="space-y-1">
                                        <p className="text-[10px] font-mono uppercase text-emerald-300">
                                          Proposed SDG-3 Title (Team Name Kept: {activeTeam.name})
                                        </p>
                                        <p className="font-heading font-bold text-white text-xs sm:text-sm">
                                          {msg.proposedPatch.title}
                                        </p>
                                        <p className="text-[11px] text-slate-300 leading-relaxed">
                                          <strong>Solution:</strong> {msg.proposedPatch.solution}
                                        </p>
                                        {msg.proposedPatch.pptHeadline && (
                                          <p className="text-[11px] text-amber-300">
                                            <strong>PPT Headline:</strong> {msg.proposedPatch.pptHeadline}
                                          </p>
                                        )}
                                      </div>
                                    )}

                                    {msg.generatedAppUrls && (
                                      <div className="p-2.5 rounded-lg bg-sky-500/10 border border-sky-400/35 text-[11px] text-sky-200 flex flex-wrap items-center justify-between gap-2">
                                        <span>
                                          ⚡ Gemini built interactive app: <strong>{msg.generatedAppUrls.demoHtmlName}</strong> (+ Android Studio ZIP)
                                        </span>
                                      </div>
                                    )}

                                    {msg.proposedSettingsPatch && (
                                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-400/30 space-y-1 text-[11px]">
                                        <p className="text-[10px] font-mono uppercase text-emerald-300 font-bold flex items-center gap-1">
                                          <Globe2 className="w-3 h-3" />
                                          <span>Front Website / Home CMS Updates Proposed</span>
                                        </p>
                                        {Object.entries(msg.proposedSettingsPatch).map(([k, v]) => (
                                          <p key={k} className="text-slate-200 truncate">
                                            <span className="font-mono text-emerald-300">{k}:</span> {String(v)}
                                          </p>
                                        ))}
                                      </div>
                                    )}

                                    {msg.status === 'pending_confirmation' && (
                                      <div className="pt-2 border-t border-white/10 space-y-2">
                                        <p className="text-[11px] font-semibold text-emerald-300">
                                          {msg.confirmationPrompt}
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                          <button
                                            type="button"
                                            onClick={() => handleConfirmAiDraft(msg.id, false)}
                                            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                                          >
                                            <Check className="w-3.5 h-3.5" />
                                            <span>
                                              {isSubAdmin
                                                ? 'Confirm & Submit for Approval'
                                                : 'Confirm & Apply Live'}
                                            </span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleConfirmAiDraft(msg.id, true)}
                                            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-semibold text-[11px] cursor-pointer"
                                          >
                                            Load to Form Only
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDiscardAiDraft(msg.id)}
                                            className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-semibold text-[11px] cursor-pointer"
                                          >
                                            Discard
                                          </button>
                                        </div>
                                      </div>
                                    )}

                                    {msg.status === 'applied' && (
                                      <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1 pt-1">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>Confirmed &amp; Published Live!</span>
                                      </p>
                                    )}
                                    {msg.status === 'submitted_for_approval' && (
                                      <p className="text-[11px] font-bold text-amber-300 flex items-center gap-1 pt-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>Sent to Main Admin (Sai Roshan.P) for Approval!</span>
                                      </p>
                                    )}
                                    {msg.status === 'discarded' && (
                                      <p className="text-[11px] text-slate-400 italic pt-1">
                                        Draft discarded — describe any changes below to try again.
                                      </p>
                                    )}
                                  </div>
                                )}
                            </div>
                          </div>
                        ))
                      )}

                      {chatBusy && (
                        <div className="flex items-center gap-2.5 text-xs text-sky-200 bg-sky-500/10 px-3.5 py-2.5 rounded-xl border border-sky-400/30">
                          <GeminiLogo size={16} withGlow className="animate-pulse" />
                          <span>
                            {chatStatusNote ||
                              `Gemini (${chatSpeedMode === 'fast' ? '3.1 Flash Lite / Hydrogen' : 'Hydrogen'}) is processing...`}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Pending Attachments Bar */}
                    {chatAttachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {chatAttachments.map((att) => (
                          <span
                            key={att.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-[11px] text-emerald-200 font-mono"
                          >
                            <Paperclip className="w-3 h-3" />
                            <span className="max-w-[140px] truncate">{att.name}</span>
                            <button
                              type="button"
                              onClick={() => setChatAttachments(prev => prev.filter(x => x.id !== att.id))}
                              className="text-rose-300 hover:text-white cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Multimodal Chat Input + Attachment Trigger */}
                    <form onSubmit={handleSendAiChatMessage} className="flex flex-col sm:flex-row gap-2">
                      <div className="flex flex-1 gap-2">
                        <label
                          className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-emerald-300 flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0"
                          title="Attach Image, PDF, HTML, or Text spec (max 4 files)"
                        >
                          <Paperclip className="w-4 h-4" />
                          <span className="hidden sm:inline">Attach</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*,.pdf,.html,.htm,.txt,.md,.json"
                            onChange={handleAttachCopilotFiles}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          placeholder="Ask Gemini to edit this project, build an HTML app, generate banners, or update Home website..."
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          className="flex-1 min-w-0 px-3.5 py-2.5 bg-slate-950 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-sky-400"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={chatBusy || (!chatInput.trim() && chatAttachments.length === 0)}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 via-emerald-400 to-teal-300 text-slate-950 font-heading font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 shadow-[0_0_20px_rgba(56,189,248,0.3)]"
                      >
                        {chatBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        <span>Ask Gemini</span>
                      </button>
                    </form>
                  </div>

                  {/* TEAM, WEB DOSSIER & CLASSROOM PPT FORM */}
                  <form onSubmit={handleSaveUnifiedTeamAll} className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h3 className="font-heading font-bold text-base sm:text-lg text-white">
                          #{activeTeam.number} · {activeTeam.name}
                        </h3>
                        <p className="text-[11px] text-emerald-400 font-mono">
                          {isSubAdmin
                            ? 'Sub-Admin Edits go to Main Admin Approval Queue'
                            : 'Saving updates BOTH Visitor Website & Classroom PPT Slide live'}
                        </p>
                      </div>

                      {confirmDeleteTeamId === activeTeam.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-rose-300 font-semibold">Delete?</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await executeOrRequestChange({
                                actionType: 'delete_team',
                                targetId: activeTeam.id,
                                summary: `Delete Team #${activeTeam.number}: ${activeTeam.name}`,
                                payload: { teamId: activeTeam.id, name: activeTeam.name },
                                directCommit: () => onDeleteTeam(activeTeam.id),
                                directSuccessMessage: `Deleted team ${activeTeam.name}.`,
                              });
                              setConfirmDeleteTeamId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTeamId(null)}
                            className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTeamId(activeTeam.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>

                    {/* TEAM NUMBER, NAME & 4-LETTER CODE */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1">Team #</label>
                        <input
                          type="number"
                          value={teamNumber}
                          onChange={(e) => setTeamNumber(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-sm text-white focus:border-emerald-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1">Main Project / Team Name</label>
                        <input
                          type="text"
                          required
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-sm text-white focus:border-emerald-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-emerald-400 font-bold mb-1">4-Letter Booth Code</label>
                        <input
                          type="text"
                          maxLength={4}
                          required
                          value={teamCode}
                          onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                          className="w-full px-3 py-2 bg-slate-900 border border-emerald-500/50 rounded-xl text-sm font-mono font-bold text-center tracking-widest text-emerald-300 focus:border-emerald-400 outline-none uppercase"
                        />
                      </div>
                    </div>

                    {/* UNIFIED TITLE (WEBSITE + CLASSROOM PPT) & SUBDOMAIN */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1">
                          Project Headline &amp; SDG-3 Focus <span className="text-emerald-400">(Web + PPT)</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={projTitle}
                          onChange={(e) => setProjTitle(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-300 mb-1">SDG 3 Subdomain</label>
                        <select
                          value={projSubdomainId}
                          onChange={(e) => setProjSubdomainId(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none"
                        >
                          {SDG3_SUBDOMAINS.map(s => (
                            <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* EASY-TO-UNDERSTAND PROBLEM & SOLUTION + 1-CLICK SIMPLIFY */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-emerald-300 font-bold uppercase tracking-wider">
                          Plain Language Project Explanation (Simple for All Visitors)
                        </span>
                        <button
                          type="button"
                          disabled={aiBusyKey !== null}
                          onClick={async () => {
                            await handleAiPolishField('polish-prob', 'Very simple, clear 2-sentence health problem any visitor understands', projProblem, setProjProblem);
                            await handleAiPolishField('polish-sol', 'Very simple, clear 2-sentence solution explanation without jargon', projSolution, setProjSolution);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/35 text-[11px] font-bold text-emerald-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{aiBusyKey?.startsWith('polish-') ? 'Simplifying...' : '1-Click Simplify Both'}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-mono text-slate-300">Health Problem (Simple Words)</label>
                            <button
                              type="button"
                              disabled={aiBusyKey !== null}
                              onClick={() => handleAiPolishField('polish-prob', 'Simple 2-sentence Health Problem Statement', projProblem, setProjProblem)}
                              className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <Wand2 className="w-3 h-3" />
                              <span>{aiBusyKey === 'polish-prob' ? 'Polishing...' : 'AI Simplify'}</span>
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            value={projProblem}
                            onChange={(e) => setProjProblem(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none resize-none"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-mono text-slate-300">How Model Helps (Simple Words)</label>
                            <button
                              type="button"
                              disabled={aiBusyKey !== null}
                              onClick={() => handleAiPolishField('polish-sol', 'Simple 2-sentence Solution Explanation', projSolution, setProjSolution)}
                              className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <Wand2 className="w-3 h-3" />
                              <span>{aiBusyKey === 'polish-sol' ? 'Polishing...' : 'AI Simplify'}</span>
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            value={projSolution}
                            onChange={(e) => setProjSolution(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* UNIFIED KEY HIGHLIGHTS (AUTO-UPDATES WEBSITE LIST + TOP 3 CLASSROOM PPT BULLETS) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-mono text-slate-300">
                          Key Highlights (1 per line — updates Website &amp; top 3 PPT points)
                        </label>
                        <span className="text-[10px] font-mono text-emerald-400">Auto-Synced</span>
                      </div>
                      <textarea
                        rows={3}
                        value={projFeaturesText}
                        onChange={(e) => setProjFeaturesText(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none resize-none"
                      />
                    </div>

                    {/* COLLAPSIBLE OPTIONAL EXTRAS */}
                    <details className="rounded-xl bg-white/[0.02] border border-white/10 p-3">
                      <summary className="text-xs font-mono text-slate-300 cursor-pointer select-none hover:text-white">
                        Optional Extras (Real-World Use &amp; Format Label)
                      </summary>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        <div>
                          <label className="block text-xs font-mono text-slate-300 mb-1">Where It Helps (Applications)</label>
                          <input
                            type="text"
                            value={projApplications}
                            onChange={(e) => setProjApplications(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-slate-300 mb-1">Model Format Badge</label>
                          <input
                            type="text"
                            value={projDemoBadge}
                            onChange={(e) => setProjDemoBadge(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white focus:border-emerald-400 outline-none"
                          />
                        </div>
                      </div>
                    </details>

                    {/* PROJECT BANNER IMAGE / AI TITLED MODEL GENERATOR / ARTWORK PICKER */}
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-full sm:w-44 h-24 rounded-xl overflow-hidden bg-slate-900 border border-white/15 shrink-0">
                          {projImageUrl ? (
                            <img
                              src={projImageUrl}
                              alt="Project preview"
                              onError={(e) => {
                                const fallback = getFallbackTeamImageUrl(activeTeam);
                                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                              }}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">No Image</div>
                          )}
                        </div>
                        <div className="flex-1 space-y-2 w-full">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-white">Team Visual Cover (Web + PPT)</p>
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-[11px] font-semibold cursor-pointer">
                              {photoUploadBusy === 'project' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <Upload className="w-3.5 h-3.5 text-emerald-400" />}
                              <span>{photoUploadBusy === 'project' ? 'Uploading Photo...' : 'Upload Image'}</span>
                              <input type="file" accept="image/*,.heic,.heif,.webp,.jpg,.jpeg,.png" onChange={handleProjectImageUpload} className="hidden" />
                            </label>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              placeholder="AI banner model prompt (e.g. 3D stethoscope + ECG monitor model)"
                              value={aiVisualPrompt}
                              onChange={(e) => setAiVisualPrompt(e.target.value)}
                              className="flex-1 px-3 py-1.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                            />
                            <button
                              type="button"
                              disabled={aiBusyKey !== null}
                              onClick={handleAiGenerateProjectVisual}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                            >
                              {aiBusyKey === 'proj-image' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                              <span>AI Titled Banner</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {EXHIBITION_ARTWORK_LIBRARY.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => {
                              setProjImageUrl(art.url);
                              setProjBannerHasBakedTitle(false);
                            }}
                            className={`shrink-0 w-24 rounded-lg overflow-hidden border cursor-pointer transition-all ${
                              projImageUrl === art.url
                                ? 'border-emerald-400 ring-2 ring-emerald-400/35'
                                : 'border-white/10 opacity-75 hover:opacity-100'
                            }`}
                          >
                            <img src={art.url} alt={art.label} className="w-full h-12 object-cover" referrerPolicy="no-referrer" />
                            <p className="text-[9px] text-slate-200 truncate px-1 py-0.5 bg-slate-950/90">
                              {art.label}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* CONFIGURABLE DURATION MODEL MAKING VIDEO / PHOTO REEL STUDIO */}
                    <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-400/35 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Film className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <p className="text-xs font-heading font-bold text-white">
                              Model Making Video / Photo Studio ({projMakingDurationSec}s Reel)
                            </p>
                            <p className="text-[10px] text-slate-300">
                              Pick how many seconds the reel plays (2s–30s), upload any making video or photo, and save cleanly to Home &amp; PPT.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Admin Duration Picker (Seconds: 2..30s + Fast Presets) */}
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-emerald-400/25 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-[11px] font-mono font-bold text-emerald-300">
                            Model Reel Duration: <span className="text-amber-300">{projMakingDurationSec} seconds</span>
                          </label>
                          <div className="flex items-center gap-1">
                            {[5, 8, 10, 15].map((sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => setProjMakingDurationSec(sec)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                                  projMakingDurationSec === sec
                                    ? 'bg-emerald-400 text-slate-950'
                                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                                }`}
                              >
                                {sec}s
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          type="range"
                          min={2}
                          max={30}
                          value={projMakingDurationSec}
                          onChange={(e) => setProjMakingDurationSec(Number(e.target.value))}
                          className="w-full accent-emerald-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-300 mb-1">
                            Trim Start (Seconds)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={120}
                            step={0.5}
                            value={makingTrimStartSec}
                            onChange={(e) => setMakingTrimStartSec(Math.max(0, Number(e.target.value) || 0))}
                            className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-mono text-slate-300 mb-1">
                            Making Reel Caption (Optional)
                          </label>
                          <input
                            type="text"
                            maxLength={140}
                            placeholder="e.g. Soldering & testing prototype sensor assembly"
                            value={projMakingCaption}
                            onChange={(e) => setProjMakingCaption(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200 text-xs font-bold cursor-pointer">
                          {makingUploadBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
                          <span>
                            {makingUploadBusy
                              ? makingUploadProgress || `Processing ${projMakingDurationSec}s MP4...`
                              : `Upload Video or Photo → ${projMakingDurationSec}s Reel`}
                          </span>
                          <input
                            type="file"
                            accept="video/*,image/*,.mp4,.mov,.webm,.m4v,.3gp,.mkv,.heic,.heif,.jpg,.jpeg,.png,.webp"
                            onChange={handleProjectMakingFileUpload}
                            className="hidden"
                          />
                        </label>

                        <button
                          type="button"
                          disabled={makingUploadBusy}
                          onClick={handleAiGenerate5sVideo}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/45 text-amber-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          {makingUploadBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GeminiLogo size={14} />}
                          <span>Gemini Generate {projMakingDurationSec}s Video</span>
                        </button>

                        {projMakingMediaUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setProjMakingMediaUrl('');
                              setProjMakingSourceKind('');
                            }}
                            className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
                          >
                            Remove {projMakingDurationSec}s Video
                          </button>
                        )}
                      </div>

                      {projMakingMediaUrl && (() => {
                        const health = mediaHealthMap[projMakingMediaUrl];
                        const isCloudBacked = health?.ok && (health.source === 'firebase' || health.source === 'static');
                        const isMissingFromBackend = health && !health.ok;
                        return (
                          <div className="space-y-2 max-w-md">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                              {mediaCheckBusy && !health ? (
                                <span className="text-slate-300">Checking cloud backup...</span>
                              ) : isCloudBacked ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                                  <span>Stored Forever in Firebase ✓ ({Math.max(1, Math.round((health.bytes || 0) / 1024))} KB)</span>
                                </span>
                              ) : health?.ok ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-300" />
                                  <span>Saved on Server ({Math.max(1, Math.round((health.bytes || 0) / 1024))} KB)</span>
                                </span>
                              ) : isMissingFromBackend ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold">
                                  <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                                  <span>Pre-Cloud File Missing — Please Re-upload or Click Gemini Generate</span>
                                </span>
                              ) : null}
                            </div>

                            <div className="rounded-xl overflow-hidden border border-emerald-400/35 bg-black">
                              {makingPreviewFailed || isMissingFromBackend ? (
                                <div className="p-3.5 bg-amber-950/60 text-amber-200 text-xs space-y-2.5">
                                  <div className="flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                                    <span>
                                      {isMissingFromBackend
                                        ? 'This older pre-cloud video file is no longer in server storage. Upload a new video/photo or click Gemini Generate above — all new uploads are saved permanently in Firebase.'
                                        : 'This saved reel link could not be played right now. Retry load or click Gemini Generate to synthesize a fresh cloud-backed reel.'}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        clearBrokenMediaUrl(projMakingMediaUrl);
                                        setMakingPreviewFailed(false);
                                        void prefetchVideoUrl(projMakingMediaUrl);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-[11px] cursor-pointer"
                                    >
                                      Retry Load
                                    </button>
                                    <button
                                      type="button"
                                      disabled={makingUploadBusy}
                                      onClick={handleAiGenerate5sVideo}
                                      className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px] cursor-pointer disabled:opacity-50"
                                    >
                                      Gemini Generate {projMakingDurationSec}s
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProjMakingMediaUrl('');
                                        setProjMakingSourceKind('');
                                        setMakingPreviewFailed(false);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200 font-semibold text-[11px] cursor-pointer"
                                    >
                                      Clear Broken Link
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <video
                                  key={projMakingMediaUrl}
                                  src={projMakingMediaUrl}
                                  autoPlay
                                  loop
                                  muted
                                  playsInline
                                  controls
                                  onError={() => setMakingPreviewFailed(true)}
                                  onLoadedData={() => setMakingPreviewFailed(false)}
                                  className="w-full h-40 object-cover"
                                />
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* STUDENT INTERACTIVE HTML APP & ANDROID APK BUILDER PANEL */}
                    <div className="p-4 rounded-2xl bg-sky-950/20 border border-sky-400/35 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-sky-400 shrink-0" />
                          <div>
                            <p className="text-xs font-heading font-bold text-white">
                              Student Interactive App &amp; Android Build (.html / .apk)
                            </p>
                            <p className="text-[10px] text-slate-300">
                              Uploading an HTML app auto-hosts it live + converts it into a ready-to-build Android Studio WebView Project (.zip). Upload a compiled .apk for direct phone installation.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-sky-200 text-xs font-bold cursor-pointer">
                          {appUploadBusy === 'html' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileCode2 className="w-3.5 h-3.5" />}
                          <span>{appUploadBusy === 'html' ? 'Converting HTML -> Android...' : 'Attach .HTML + Auto-Convert Android'}</span>
                          <input
                            type="file"
                            accept=".html,.htm"
                            onChange={(e) => handleProjectAppFileUpload(e, 'html')}
                            className="hidden"
                          />
                        </label>

                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200 text-xs font-bold cursor-pointer">
                          {appUploadBusy === 'apk' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                          <span>{appUploadBusy === 'apk' ? 'Uploading APK...' : 'Upload Android Installer (.apk)'}</span>
                          <input
                            type="file"
                            accept=".apk"
                            onChange={(e) => handleProjectAppFileUpload(e, 'apk')}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {(projDemoHtmlUrl || projDemoAndroidZipUrl || projDemoApkUrl) && (
                        <div className="space-y-1.5 pt-1 text-[11px]">
                          {projDemoHtmlUrl && (
                            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-black/30 border border-white/10">
                              <a href={projDemoHtmlUrl} target="_blank" rel="noopener noreferrer" className="text-sky-300 hover:underline truncate flex items-center gap-1.5">
                                <Download className="w-3.5 h-3.5 shrink-0" />
                                <span>Live HTML App: {projDemoHtmlName || projDemoHtmlUrl}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  setProjDemoHtmlUrl('');
                                  setProjDemoHtmlName('');
                                  setProjDemoAndroidZipUrl('');
                                }}
                                className="text-rose-300 hover:text-white cursor-pointer shrink-0"
                              >
                                Remove
                              </button>
                            </div>
                          )}

                          {projDemoAndroidZipUrl && (
                            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-black/30 border border-white/10">
                              <a href={projDemoAndroidZipUrl} download className="text-amber-300 hover:underline truncate flex items-center gap-1.5">
                                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Android Studio APK Project Bundle (.zip) Ready</span>
                              </a>
                            </div>
                          )}

                          {projDemoApkUrl && (
                            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-black/30 border border-white/10">
                              <a href={projDemoApkUrl} download className="text-emerald-300 hover:underline truncate flex items-center gap-1.5">
                                <Download className="w-3.5 h-3.5 shrink-0" />
                                <span>Signed APK Ready: {projDemoApkName || projDemoApkUrl}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  setProjDemoApkUrl('');
                                  setProjDemoApkName('');
                                }}
                                className="text-rose-300 hover:text-white cursor-pointer shrink-0"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* STUDENT ROSTER (28 Students including Sarvesh V.) */}
                    <div className="space-y-3 pt-2 border-t border-white/10">
                      <label className="block text-xs font-mono text-slate-300 uppercase">
                        Student Members ({teamMembers.length})
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {teamMembers.map((m, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                            <div className="flex items-center gap-2.5 overflow-hidden">
                              <img
                                src={m.photoUrl}
                                alt={m.name}
                                onError={(e) => {
                                  const fallback = getFallbackMemberPhotoUrl(m.name, m.photoUrl);
                                  if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                                }}
                                className="w-10 h-10 rounded-full object-cover object-top border border-emerald-400/50 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div className="overflow-hidden">
                                <p className="text-xs font-bold text-white truncate">{m.name}</p>
                                <p className="text-[10px] text-slate-400 truncate">{m.role || 'Class 9-A'}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <label
                                className="px-2 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 flex items-center gap-1 cursor-pointer"
                                title={`Upload new face photo for ${m.name}`}
                              >
                                {photoUploadBusy === `member-${idx}` ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Upload className="w-3 h-3" />
                                )}
                                <span>Photo</span>
                                <input
                                  type="file"
                                  accept="image/*,.heic,.heif,.webp,.jpg,.jpeg,.png"
                                  onChange={(ev) => handleExistingMemberPhotoUpload(idx, ev)}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => setTeamMembers(prev => prev.filter((_, i) => i !== idx))}
                                className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg cursor-pointer"
                                title="Remove student"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div>
                        <p className="text-[11px] font-mono text-slate-400 mb-1.5">
                          Quick-Add from Class 9-A Roster ({ALL_STUDENT_CATALOG.length} Students):
                        </p>
                        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 rounded-xl bg-slate-900/70 border border-white/10">
                          {ALL_STUDENT_CATALOG.map((student) => {
                            const alreadyIn = teamMembers.some(m => m.name === student.name);
                            return (
                              <button
                                key={student.name}
                                type="button"
                                disabled={alreadyIn}
                                onClick={() => setTeamMembers(prev => [...prev, student])}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] border transition-all cursor-pointer ${
                                  alreadyIn
                                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 opacity-60 cursor-not-allowed'
                                    : 'bg-white/5 border-white/10 text-slate-200 hover:border-emerald-400/50'
                                }`}
                              >
                                <img
                                  src={student.photoUrl}
                                  alt={student.name}
                                  onError={(e) => {
                                    const fallback = getFallbackMemberPhotoUrl(student.name, student.photoUrl);
                                    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                                  }}
                                  className="w-5 h-5 rounded-full object-cover object-top"
                                  referrerPolicy="no-referrer"
                                />
                                <span>{student.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-2.5">
                        <p className="text-[11px] font-mono text-emerald-300 font-semibold">
                          Or Add Custom Student + Upload Photo
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Student Name"
                            value={customStudentName}
                            onChange={(e) => setCustomStudentName(e.target.value)}
                            className="px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                          />
                          <input
                            type="text"
                            placeholder="Role"
                            value={customStudentRole}
                            onChange={(e) => setCustomStudentRole(e.target.value)}
                            className="px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                          />
                          <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white font-medium flex items-center justify-center gap-1.5 cursor-pointer">
                            {photoUploadBusy === 'custom-student' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <Upload className="w-3.5 h-3.5 text-emerald-400" />}
                            <span>{photoUploadBusy === 'custom-student' ? 'Uploading...' : 'Upload Photo'}</span>
                            <input type="file" accept="image/*,.heic,.heif,.webp,.jpg,.jpeg,.png" onChange={handleStudentPhotoUpload} className="hidden" />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!customStudentName.trim()) return;
                            setTeamMembers(prev => [
                              ...prev,
                              {
                                name: customStudentName.trim(),
                                role: customStudentRole.trim() || 'Class 9-A Researcher',
                                photoUrl: customStudentPhoto,
                              },
                            ]);
                            setCustomStudentName('');
                            setCustomStudentRole('');
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 cursor-pointer"
                        >
                          + Add Student
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-heading font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {isSubAdmin
                          ? 'Submit Changes for Main Admin Approval'
                          : 'Save Team, Website & PPT Changes Live'}
                      </span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* 3. CLASSROOM PROJECTOR PPT DECK CONTROL */}
          {section === 'ppt-control' && (
            <div className="space-y-6 max-w-4xl">
              <div className="glass-panel-glow rounded-3xl p-6 border border-amber-400/35 bg-gradient-to-br from-emerald-950/30 to-slate-900/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="space-y-2 max-w-xl">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                    <Presentation className="w-4 h-4" />
                    <span>Classroom Screen Deck · Hidden From Parent Menu</span>
                  </span>
                  <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-white">
                    Live Projector Keynote ({teams.length + 5} Slides)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Displays Cover + What is SDG (17 Goals) + SDG History (1987–2015) + All 9 SDG 3 Subdomains + All {teams.length} Live Class 9-A Team Slides (with Student Faces &amp; Titled Model Banners) + Closing Slide.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenPpt}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-heading font-extrabold text-sm flex items-center gap-2 cursor-pointer shadow-[0_0_30px_rgba(245,158,11,0.35)] shrink-0"
                >
                  <Presentation className="w-5 h-5" />
                  <span>Open Fullscreen PPT</span>
                </button>
              </div>

              {!isPptViewer && (
                <form onSubmit={handleSavePptSettings} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
                  <h3 className="font-heading font-bold text-base text-white">
                    Projector Deck Settings
                  </h3>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Cover Slide Subtitle
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={pptSubtitle}
                      onChange={(e) => setPptSubtitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Auto-Advance Timer (Seconds per Slide: {pptAutoSeconds}s)
                    </label>
                    <input
                      type="range"
                      min={3}
                      max={30}
                      value={pptAutoSeconds}
                      onChange={(e) => setPptAutoSeconds(Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                  </div>

                  <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Music className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-white">Play Exhibition Song During Classroom PPT</p>
                        <p className="text-[11px] text-slate-400">Joins the acoustic instrumental theme song alongside 5-second student making reels.</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={pptEnableMusic}
                      onChange={(e) => setPptEnableMusic(e.target.checked)}
                      className="w-4 h-4 accent-emerald-400"
                    />
                  </label>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer hover:bg-emerald-400 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSubAdmin ? 'Submit PPT Settings for Approval' : 'Save PPT Preferences'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* 4. FULL FRONT WEBSITE & HOME CMS EDITOR */}
          {section === 'app-cms' && !isPptViewer && (
            <form onSubmit={handleSaveCmsSettings} className="space-y-6 max-w-5xl">
              <div className="glass-panel-glow rounded-2xl p-4 sm:p-5 border border-sky-400/35 bg-gradient-to-br from-sky-950/25 to-emerald-950/15 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GeminiLogo size={20} withGlow />
                    <h3 className="font-heading font-bold text-sm text-white">
                      Gemini Fast Home Website Copywriter
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-sky-300">Gemini 3.1 Flash Lite · Instant Draft</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    placeholder="Direction for front website (e.g. Highlight Class 9-A live health prototypes & mobile voting)"
                    value={aiCmsPrompt}
                    onChange={(e) => setAiCmsPrompt(e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    disabled={aiBusyKey !== null}
                    onClick={handleAiDraftCmsCopy}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {aiBusyKey === 'cms-copy' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GeminiLogo size={14} />}
                    <span>Gemini Draft Front Copy</span>
                  </button>
                </div>
              </div>

              {/* Card 1: Hero Headings & School Identity */}
              <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <h3 className="font-heading font-bold text-base text-white">
                    1. Hero Headline, Eyebrow &amp; Institutional Identity
                  </h3>
                  <button
                    type="button"
                    onClick={handleResetHomeDefaults}
                    className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-slate-300 cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Load Default Layout</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Main Hero Title</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={cmsAppTitle}
                      onChange={(e) => setCmsAppTitle(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white font-bold outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Class / Event Badge (Below Title)</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={cmsClassBadge}
                      onChange={(e) => setCmsClassBadge(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-emerald-300 font-bold outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-mono text-slate-300 mb-1">Top Hero Eyebrow Text</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={cmsHeroEyebrow}
                      onChange={(e) => setCmsHeroEyebrow(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">School Name</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={cmsSchoolName}
                      onChange={(e) => setCmsSchoolName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Location / Header Subtitle</label>
                    <input
                      type="text"
                      maxLength={160}
                      value={cmsSchoolLocation}
                      onChange={(e) => setCmsSchoolLocation(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">Exhibition Tagline / Motto</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={cmsTagline}
                    onChange={(e) => setCmsTagline(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-mono text-slate-300">Hero Welcome Description</label>
                    <button
                      type="button"
                      disabled={aiBusyKey !== null}
                      onClick={() => handleAiPolishField('polish-hero-sub', 'Hero Welcome Subtitle', cmsHeroSubtitle, setCmsHeroSubtitle)}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>{aiBusyKey === 'polish-hero-sub' ? 'Polishing...' : 'Gemini Polish'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={cmsHeroSubtitle}
                    onChange={(e) => setCmsHeroSubtitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400 resize-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-mono text-slate-300">Bottom Live Announcement Bar</label>
                    <button
                      type="button"
                      disabled={aiBusyKey !== null}
                      onClick={() => handleAiPolishField('polish-ann', 'Live Exhibition Announcement', announcement, setAnnouncement)}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>{aiBusyKey === 'polish-ann' ? 'Polishing...' : 'Gemini Polish'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400 resize-none"
                  />
                </div>
              </div>

              {/* Card 2: Highlight Feature Cards & Action Buttons */}
              <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
                <h3 className="font-heading font-bold text-base text-white border-b border-white/10 pb-2.5">
                  2. Front Feature Cards, SDG Badges &amp; Action Buttons
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-emerald-500/20 space-y-2.5">
                    <p className="text-[11px] font-mono text-emerald-300 font-bold">Left Highlight Card</p>
                    <input
                      type="text"
                      maxLength={80}
                      placeholder="Card 1 Heading"
                      value={cmsFeature1Title}
                      onChange={(e) => setCmsFeature1Title(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white font-semibold outline-none focus:border-emerald-400"
                    />
                    <textarea
                      rows={2}
                      maxLength={240}
                      placeholder="Card 1 Description"
                      value={cmsFeature1Desc}
                      onChange={(e) => setCmsFeature1Desc(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-slate-200 outline-none focus:border-emerald-400 resize-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-amber-400/20 space-y-2.5">
                    <p className="text-[11px] font-mono text-amber-300 font-bold">Right Highlight Card</p>
                    <input
                      type="text"
                      maxLength={80}
                      placeholder="Card 2 Heading"
                      value={cmsFeature2Title}
                      onChange={(e) => setCmsFeature2Title(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white font-semibold outline-none focus:border-emerald-400"
                    />
                    <textarea
                      rows={2}
                      maxLength={240}
                      placeholder="Card 2 Description"
                      value={cmsFeature2Desc}
                      onChange={(e) => setCmsFeature2Desc(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-slate-200 outline-none focus:border-emerald-400 resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-300 mb-1">Primary Team Code Button</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={cmsCtaCodeLabel}
                      onChange={(e) => setCmsCtaCodeLabel(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-300 mb-1">Projects Button Label</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={cmsCtaProjectsLabel}
                      onChange={(e) => setCmsCtaProjectsLabel(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-300 mb-1">SDG Explorer Button</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={cmsCtaSdgLabel}
                      onChange={(e) => setCmsCtaSdgLabel(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-300 mb-1">Header 17 SDGs Pill</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={cmsSdg17Label}
                      onChange={(e) => setCmsSdg17Label(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-300 mb-1">Header Goal 3 Pill</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={cmsSdg3Label}
                      onChange={(e) => setCmsSdg3Label(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-slate-300 mb-1">
                      Team Card Cycle Speed: <strong className="text-emerald-300">{cmsHomeCycleSeconds}s</strong>
                    </label>
                    <input
                      type="range"
                      min={2}
                      max={15}
                      value={cmsHomeCycleSeconds}
                      onChange={(e) => setCmsHomeCycleSeconds(Number(e.target.value))}
                      className="w-full accent-emerald-400 mt-2"
                    />
                  </div>
                </div>

                {/* Colourful Festival Theme Picker */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <p className="text-[11px] font-mono uppercase text-amber-300 font-bold">
                    Website Colourful Theme Palette
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'emerald-conservatory', label: 'Tropical Blossom Festival', desc: 'Vibrant Emerald, Rose, Gold & Cyan', swatch: 'from-emerald-400 via-rose-400 to-amber-300' },
                      { id: 'sunrise-marigold', label: 'Sunrise Marigold & Teal', desc: 'Warm Coral, Amber & Ocean Teal', swatch: 'from-amber-400 via-rose-500 to-teal-400' },
                      { id: 'royal-peacock', label: 'Royal Peacock & Orchid', desc: 'Violet, Turquoise & Hibiscus Pink', swatch: 'from-violet-400 via-cyan-400 to-pink-400' },
                    ].map((themeOpt) => (
                      <button
                        key={themeOpt.id}
                        type="button"
                        onClick={() => setCmsThemeVariant(themeOpt.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          cmsThemeVariant === themeOpt.id
                            ? 'bg-emerald-500/20 border-amber-300 ring-1 ring-amber-300/40'
                            : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className={`h-2.5 w-full rounded-full bg-gradient-to-r ${themeOpt.swatch} mb-2`} />
                        <p className="text-xs font-bold text-white">{themeOpt.label}</p>
                        <p className="text-[10px] text-slate-300 mt-0.5">{themeOpt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section Visibility Switches */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
                  {[
                    { label: 'Highlight Cards', val: cmsShowFeatureCards, set: setCmsShowFeatureCards },
                    { label: 'Next-Up Queue', val: cmsShowUpcomingQueue, set: setCmsShowUpcomingQueue },
                    { label: 'Announcement Bar', val: cmsShowAnnouncementBar, set: setCmsShowAnnouncementBar },
                    { label: 'Developer Credit', val: cmsShowDevCredit, set: setCmsShowDevCredit },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => item.set(!item.val)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        item.val
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                          : 'bg-white/[0.03] border-white/10 text-slate-400'
                      }`}
                    >
                      <p className="text-[10px] font-mono uppercase">{item.val ? 'Visible' : 'Hidden'}</p>
                      <p className="text-xs font-bold mt-0.5">{item.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Card 3: Home Hero Visual Backdrop */}
              <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
                <h3 className="font-heading font-bold text-base text-white">
                  3. Home Hero Visual Backdrop
                </h3>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-56 h-32 rounded-2xl overflow-hidden border border-white/15 bg-slate-900 shrink-0">
                    <img
                      src={cmsHeroBannerUrl || EXHIBITION_HERO_IMAGE}
                      alt="Home Backdrop Preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 space-y-2.5 w-full">
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer">
                        {photoUploadBusy === 'hero' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <Upload className="w-3.5 h-3.5 text-emerald-400" />}
                        <span>{photoUploadBusy === 'hero' ? 'Uploading Photo...' : 'Upload Banner Image'}</span>
                        <input type="file" accept="image/*,.heic,.heif,.webp,.jpg,.jpeg,.png" onChange={handleHeroBannerUpload} className="hidden" />
                      </label>
                      {cmsHeroBannerUrl && (
                        <button
                          type="button"
                          onClick={() => setCmsHeroBannerUrl('')}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 cursor-pointer"
                        >
                          Use Default Showcase
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Gemini banner prompt (e.g. Emerald glowing DNA + Earth pulse wave)"
                        value={aiCmsVisualPrompt}
                        onChange={(e) => setAiCmsVisualPrompt(e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        disabled={aiBusyKey !== null}
                        onClick={handleAiGenerateHeroVisual}
                        className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {aiBusyKey === 'cms-image' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GeminiLogo size={14} />}
                        <span>Gemini Backdrop</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-2">
                  {EXHIBITION_ARTWORK_LIBRARY.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => setCmsHeroBannerUrl(art.url)}
                      className={`shrink-0 w-28 rounded-xl overflow-hidden border transition-all cursor-pointer text-left ${
                        cmsHeroBannerUrl === art.url
                          ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                          : 'border-white/10 hover:border-white/30 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img src={art.url} alt={art.label} className="w-full h-16 object-cover" referrerPolicy="no-referrer" />
                      <p className="text-[10px] text-slate-200 truncate px-1.5 py-1 bg-slate-950/90">
                        {art.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-heading font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(16,185,129,0.35)]"
              >
                <Save className="w-4 h-4" />
                <span>{isSubAdmin ? 'Submit Full Home CMS for Approval' : 'Save Entire Front Website Live'}</span>
              </button>
            </form>
          )}

          {/* 5. RATINGS & CLEAN 0.0 RESET */}
          {section === 'ratings' && !isPptViewer && (
            <div className="space-y-4 max-w-6xl">
              <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-amber-500/35 bg-amber-950/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading font-bold text-sm text-amber-200 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-amber-400" />
                    <span>Project Day Kickoff: Reset Leaderboard to 0.0</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Clears all previous test scores and resets every team back to <span className="font-mono text-white">0.0 (0 votes)</span> before visitors start voting.
                  </p>
                </div>

                {confirmResetRatings ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isResettingRatings}
                      onClick={handleConfirmResetAllRatings}
                      className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isResettingRatings ? 'Resetting...' : isSubAdmin ? 'Request 0.0 Reset' : 'Yes, Reset Everything to 0.0'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetRatings(false)}
                      className="px-3 py-2 rounded-xl bg-white/10 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetRatings(true)}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All Ratings (0.0)</span>
                  </button>
                )}
              </div>

              {/* Sub-tab Switcher: Project Booth Ratings vs Website App Ratings */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRatingTab('projects')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    ratingTab === 'projects'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  Project Booth Ratings ({ratings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRatingTab('app')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    ratingTab === 'app'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  Website App Ratings · Sai Roshan.P ({appRatings.length})
                </button>
              </div>

              {ratingTab === 'projects' ? (
                <>
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search reviewer name, parent-of student, or feedback..."
                        value={ratingSearch}
                        onChange={(e) => setRatingSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                    <select
                      value={ratingFilterTeamId}
                      onChange={(e) => setRatingFilterTeamId(e.target.value)}
                      className="px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    >
                      <option value="all">All Teams ({ratings.length} reviews)</option>
                      {teams.map(t => (
                        <option key={t.id} value={t.id}>#{t.number} {t.name}</option>
                      ))}
                    </select>
                  </div>

                  {filteredRatings.length === 0 ? (
                    <div className="glass-panel rounded-2xl p-8 text-center border border-white/10 text-xs text-slate-400">
                      No project booth reviews recorded yet. All teams start cleanly at 0.0!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {filteredRatings.map((r) => {
                        const targetTeam = teams.find(t => t.id === r.teamId);
                        const roleBadge =
                          r.raterRole === 'parent' && r.parentOfStudent
                            ? `Parent of ${r.parentOfStudent}`
                            : r.raterRole === 'parent'
                            ? 'Parent'
                            : r.raterRole === 'teacher'
                            ? 'Teacher'
                            : r.raterRole === 'student'
                            ? 'Student'
                            : 'Guest';
                        return (
                          <div key={r.id} className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-col justify-between gap-3">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-heading font-bold text-sm text-white">
                                  {targetTeam ? `#${targetTeam.number} ${targetTeam.name}` : r.teamId}
                                </span>
                                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                                  ★ {r.stars} / 5
                                </span>
                              </div>
                              <p className="text-xs text-emerald-300 font-medium">
                                {r.attendeeName} <span className="text-rose-300 font-mono">· {roleBadge}</span>
                              </p>
                              {r.feedback && (
                                <p className="text-xs text-slate-200 leading-relaxed bg-white/[0.03] p-2.5 rounded-xl border border-white/5">
                                  &ldquo;{r.feedback}&rdquo;
                                </p>
                              )}
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-white/10">
                              <span className="text-[10px] font-mono text-slate-400">
                                Device: {r.deviceId}
                              </span>
                              {isMainAdmin && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteRating(r.id, r.teamId);
                                    showNotice('success', 'Review deleted and team average recalculated.');
                                  }}
                                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-amber-300/35 flex items-center gap-4">
                    <img
                      src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
                      alt="Sai Roshan.P"
                      className="w-14 h-14 rounded-full object-cover object-top border-2 border-amber-300 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-bold text-sm text-white">
                        Science Expo 9-A Website — Created By Sai Roshan.P
                      </p>
                      <p className="text-xs text-amber-300 font-mono font-bold tabular-nums mt-0.5">
                        ★ {appRatingSummary.average.toFixed(1)} / 5 ({appRatingSummary.count} website {appRatingSummary.count === 1 ? 'rating' : 'ratings'})
                      </p>
                    </div>
                  </div>

                  {appRatings.length === 0 ? (
                    <div className="glass-panel rounded-2xl p-8 text-center border border-white/10 text-xs text-slate-400">
                      No website ratings submitted yet. Visitors can rate from the Home &amp; Results pages.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {appRatings.map((r) => {
                        const roleBadge =
                          r.raterRole === 'parent' && r.parentOfStudent
                            ? `Parent of ${r.parentOfStudent}`
                            : r.raterRole === 'parent'
                            ? 'Parent'
                            : r.raterRole === 'teacher'
                            ? 'Teacher'
                            : r.raterRole === 'student'
                            ? 'Student'
                            : 'Guest';
                        return (
                          <div key={r.id} className="glass-panel rounded-2xl p-4 border border-amber-400/20 flex flex-col justify-between gap-3">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-white">
                                  {r.attendeeName} <span className="text-rose-300 font-mono">· {roleBadge}</span>
                                </span>
                                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                                  ★ {r.stars} / 5
                                </span>
                              </div>
                              {r.feedback && (
                                <p className="text-xs text-slate-200 leading-relaxed bg-white/[0.03] p-2.5 rounded-xl border border-white/5">
                                  &ldquo;{r.feedback}&rdquo;
                                </p>
                              )}
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-white/10">
                              <span className="text-[10px] font-mono text-slate-400">Device: {r.deviceId}</span>
                              {isMainAdmin && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteAppRating(r.id);
                                    showNotice('success', 'Website rating removed.');
                                  }}
                                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 6. RESULTS & PODIUM PUBLISHING */}
          {section === 'results' && !isPptViewer && (
            <div className="space-y-6 max-w-4xl">
              <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-heading font-bold text-base text-white">
                      Publish Final Results Banner
                    </h3>
                    <p className="text-xs text-slate-400">
                      When published, the top 3 winning teams and your announcement appear on the public Leaderboard.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResultsPublished(!resultsPublished)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                      resultsPublished
                        ? 'bg-amber-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {resultsPublished ? 'RESULTS PUBLISHED' : 'PUBLISH RESULTS'}
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-mono text-slate-300">
                      Official Winner / Exhibition Announcement
                    </label>
                    <button
                      type="button"
                      disabled={aiBusyKey !== null}
                      onClick={() => handleAiPolishField('polish-res-ann', 'Official Exhibition Winner Announcement', announcement, setAnnouncement)}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>{aiBusyKey === 'polish-res-ann' ? 'Polishing...' : 'AI Polish'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400 resize-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => executeOrRequestChange({
                    actionType: 'update_settings',
                    targetId: 'settings',
                    summary: `Save Results Status (published=${resultsPublished})`,
                    payload: { areResultsPublished: resultsPublished, announcement: announcement.trim() },
                    directCommit: () => onUpdateSettings({ areResultsPublished: resultsPublished, announcement: announcement.trim() }),
                    directSuccessMessage: 'Official results configuration saved!',
                  })}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer hover:bg-emerald-400"
                >
                  {isSubAdmin ? 'Submit Results Config for Approval' : 'Save Results Configuration'}
                </button>
              </div>

              {/* Website App Rating Summary inside Admin Results */}
              <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-amber-300/35 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
                    alt="Sai Roshan.P"
                    className="w-12 h-12 rounded-full object-cover object-top border-2 border-amber-300 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-mono text-amber-300 font-bold">APP RATING</p>
                    <p className="text-sm font-heading font-bold text-white">
                      Science Expo 9-A Website Created By Sai Roshan.P
                    </p>
                  </div>
                </div>
                <div className="text-right font-mono shrink-0 tabular-nums">
                  <p className="text-base font-extrabold text-amber-300">★ {appRatingSummary.average.toFixed(1)}</p>
                  <p className="text-[11px] text-slate-400">({appRatingSummary.count} ratings)</p>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
                <h3 className="font-heading font-bold text-sm text-white">
                  Current Live Standings (All {rankedEntries.length} Competing Booths · Tie-Aware)
                </h3>
                {rankedEntries.map(({ team: t, rank }) => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono font-bold text-sm text-amber-300 w-7 shrink-0 tabular-nums">#{rank}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{t.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{t.members.map(m => m.name).join(' & ')}</p>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs shrink-0 tabular-nums">
                      <span className="text-amber-300 font-bold">★ {t.ratingAverage.toFixed(1)}</span>
                      <span className="text-slate-400 ml-2">({t.ratingCount})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. MAIN ADMIN EXCLUSIVE: SUB-ADMINS, ROLE ASSIGNMENT & APPROVAL QUEUE */}
          {section === 'team-access' && isMainAdmin && (
            <div className="space-y-6 max-w-5xl">

              {/* A. PENDING APPROVAL QUEUE */}
              <div className="glass-panel-glow rounded-2xl p-5 sm:p-6 border border-amber-400/35 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-heading font-bold text-base text-white flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-400" />
                      <span>Sub-Admin Approval Queue ({pendingApprovals.length} Pending)</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Main Admin (Sai Roshan.P) reviews major Sub-Admin edits before publishing live to Web &amp; PPT.
                    </p>
                  </div>
                </div>

                {pendingApprovals.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">
                    All caught up! No pending Sub-Admin edit proposals right now.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingApprovals.map((req) => (
                      <div key={req.id} className="p-4 rounded-xl bg-slate-900/90 border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-mono text-[10px] font-bold uppercase">
                              {req.actionType.replace('_', ' ')}
                            </span>
                            <span className="text-xs font-bold text-white truncate">
                              By {req.requestedByName} ({req.requestedByAdminId})
                            </span>
                          </div>
                          <p className="text-xs text-slate-200">{req.summary}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={reviewBusyId === req.id}
                            onClick={async () => {
                              setReviewBusyId(req.id);
                              await onReviewApprovalRequest(req.id, 'approved');
                              setReviewBusyId(null);
                              showNotice('success', `Approved & published live: ${req.summary}`);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve &amp; Publish</span>
                          </button>
                          <button
                            type="button"
                            disabled={reviewBusyId === req.id}
                            onClick={async () => {
                              setReviewBusyId(req.id);
                              await onReviewApprovalRequest(req.id, 'rejected');
                              setReviewBusyId(null);
                              showNotice('success', 'Proposal rejected.');
                            }}
                            className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/35 text-rose-300 font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* B. CREATE SUB-ADMIN / ASSIGN ROLE */}
              <form onSubmit={handleCreateSubAdminSubmit} className="glass-panel rounded-2xl p-5 sm:p-6 border border-emerald-500/30 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h3 className="font-heading font-bold text-base text-white flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-emerald-400" />
                    <span>Create Sub-Admin or PPT Viewer Account</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Assign ID, Password &amp; Role. Sub-Admins can view Classroom PPT &amp; draft changes that require your approval.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Display Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Coordinator Priya"
                      value={newSubAdminName}
                      onChange={(e) => setNewSubAdminName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Login ID</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      maxLength={64}
                      placeholder="e.g. SubMVM01"
                      value={newSubAdminId}
                      onChange={(e) => setNewSubAdminId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Password (min 6)</label>
                    <input
                      type="text"
                      required
                      minLength={6}
                      maxLength={64}
                      placeholder="Set initial password"
                      value={newSubAdminPass}
                      onChange={(e) => setNewSubAdminPass(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Assigned Role</label>
                    <select
                      value={newSubAdminRole}
                      onChange={(e) => setNewSubAdminRole(e.target.value as AdminRole)}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    >
                      <option value="sub_admin">Sub-Admin (Needs Approval + View PPT)</option>
                      <option value="ppt_viewer">PPT Viewer Only (Projector Access)</option>
                      <option value="main_admin">Co-Main Admin (Full Access)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={subAdminBusy}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-heading font-extrabold text-xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {subAdminBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  <span>Create Team Account</span>
                </button>
              </form>

              {/* C. EXISTING ACCOUNTS DIRECTORY & LIVE ROLE SWITCHER */}
              <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
                <h3 className="font-heading font-bold text-base text-white">
                  Registered Admin Team ({adminAccounts.length})
                </h3>
                <div className="space-y-3">
                  {adminAccounts.map((acc) => {
                    const isPrimary = acc.docKey === 'primary';
                    return (
                      <div
                        key={acc.docKey}
                        className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-heading font-bold text-white">
                              {acc.displayName}
                            </p>
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-emerald-300">
                              ID: {acc.adminId}
                            </span>
                            {isPrimary && (
                              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold">
                                OWNER
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">
                            Status: <span className={acc.status === 'active' ? 'text-emerald-400' : 'text-rose-400'}>{acc.status.toUpperCase()}</span> · Created by {acc.createdBy}
                          </p>
                        </div>

                        {!isPrimary && (
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={acc.role}
                              onChange={async (e) => {
                                const nextRole = e.target.value as AdminRole;
                                const res = await onUpdateSubAdmin(acc.docKey, { role: nextRole });
                                if (res.ok) showNotice('success', `Updated ${acc.displayName} role to ${getRoleBadgeLabel(nextRole)}.`);
                                else showNotice('error', res.error || 'Failed to assign role.');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white outline-none focus:border-emerald-400"
                            >
                              <option value="sub_admin">Sub-Admin</option>
                              <option value="ppt_viewer">PPT Viewer</option>
                              <option value="main_admin">Main Admin</option>
                            </select>

                            <button
                              type="button"
                              onClick={async () => {
                                const nextStatus = acc.status === 'active' ? 'disabled' : 'active';
                                const res = await onUpdateSubAdmin(acc.docKey, { status: nextStatus });
                                if (res.ok) showNotice('success', `${acc.displayName} is now ${nextStatus}.`);
                              }}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                acc.status === 'active'
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              }`}
                            >
                              {acc.status === 'active' ? 'Pause' : 'Activate'}
                            </button>

                            {resetPassDocKey === acc.docKey ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder="New pass (6+)"
                                  value={resetPassValue}
                                  onChange={(e) => setResetPassValue(e.target.value)}
                                  className="w-28 px-2 py-1 rounded bg-slate-900 border border-white/20 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (resetPassValue.trim().length < 6) {
                                      showNotice('error', 'Password needs 6+ characters.');
                                      return;
                                    }
                                    const res = await onUpdateSubAdmin(acc.docKey, { newPassword: resetPassValue.trim() });
                                    if (res.ok) {
                                      showNotice('success', `Password updated for ${acc.displayName}.`);
                                      setResetPassDocKey(null);
                                      setResetPassValue('');
                                    }
                                  }}
                                  className="px-2 py-1 rounded bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setResetPassDocKey(null)}
                                  className="px-2 py-1 rounded bg-white/10 text-xs text-slate-300 cursor-pointer"
                                >
                                  X
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setResetPassDocKey(acc.docKey);
                                  setResetPassValue('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 cursor-pointer"
                              >
                                Reset Pass
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={async () => {
                                const res = await onDeleteSubAdmin(acc.docKey);
                                if (res.ok) showNotice('success', `Removed Sub-Admin ${acc.displayName}.`);
                                else showNotice('error', res.error || 'Could not delete account.');
                              }}
                              className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                              title="Delete Sub-Admin"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 8. ACCOUNT CREDENTIALS (CHANGE ID & PASSWORD), VOTING & SYNC */}
          {section === 'settings' && (
            <div className="space-y-6 max-w-2xl">
              {/* Change Own ID & Password */}
              <form onSubmit={handleUpdateCredentials} className="glass-panel-glow rounded-2xl p-5 sm:p-6 border border-emerald-500/30 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                  <KeyRound className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-heading font-bold text-base text-white">
                      Change Your ID &amp; Password
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Signed in as <span className="font-mono text-emerald-300 font-semibold">{adminDisplayName} ({adminId})</span>
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={credCurrentPass}
                    onChange={(e) => setCredCurrentPass(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">New Login ID</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={64}
                    value={credNewId}
                    onChange={(e) => setCredNewId(e.target.value)}
                    placeholder="Enter new ID"
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">New Password (min 6 chars)</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      maxLength={64}
                      value={credNewPass}
                      onChange={(e) => setCredNewPass(e.target.value)}
                      placeholder="New password"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      maxLength={64}
                      value={credConfirmPass}
                      onChange={(e) => setCredConfirmPass(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={credBusy}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {credBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Update ID &amp; Password</span>
                </button>
              </form>

              {/* Exhibition Voting Control */}
              {!isPptViewer && (
                <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-4">
                  <h3 className="font-heading font-bold text-base text-white">
                    Exhibition Voting Settings
                  </h3>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                    <div>
                      <p className="text-xs font-bold text-white">Accept Public Visitor Ratings</p>
                      <p className="text-[11px] text-slate-400">Allow visitors and guests to submit 5-star scores</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVotingOpen(!votingOpen)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        votingOpen ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {votingOpen ? 'OPEN' : 'CLOSED'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Voting Window Label</label>
                    <input
                      type="text"
                      value={votingEndsLabel}
                      onChange={(e) => setVotingEndsLabel(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => executeOrRequestChange({
                      actionType: 'update_settings',
                      targetId: 'settings',
                      summary: `Update voting window (${votingOpen ? 'OPEN' : 'CLOSED'})`,
                      payload: { isVotingOpen: votingOpen, votingEndsLabel },
                      directCommit: () => onUpdateSettings({ isVotingOpen: votingOpen, votingEndsLabel }),
                      directSuccessMessage: 'Exhibition voting settings saved.',
                    })}
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer hover:bg-emerald-400"
                  >
                    {isSubAdmin ? 'Submit Voting Settings for Approval' : 'Save Voting Settings'}
                  </button>
                </div>
              )}

              {/* Database Sync (Main Admin Only) */}
              {isMainAdmin && (
                <div className="glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 space-y-3">
                  <h3 className="font-heading font-bold text-sm text-white">
                    Database Synchronization
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Push all 16 official Class 9-A booths + 2 collective display showcases (all 28 students, unique 3D model images, SDG-3 subtitles, and codes) cleanly at 0.0 to Firestore cloud storage.
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSeedCloud(true);
                      showNotice('success', 'All 16 official Class 9-A teams + 2 display showcases synced cleanly!');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-emerald-400" />
                    <span>Sync Official 16 Teams + 2 Displays</span>
                  </button>
                </div>
              )}

              {/* Prominent Session Sign Out Card */}
              <div className="glass-panel rounded-2xl p-5 border border-rose-500/25 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading font-bold text-sm text-white">Session Sign Out</h3>
                  <p className="text-xs text-slate-400">Lock Organizer Panel cleanly on this device.</p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out Now</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ADD NEW TEAM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form onSubmit={handleCreateNewTeam} className="w-full max-w-md glass-panel-glow rounded-3xl p-6 border border-emerald-500/35 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-lg text-white">Add New Team</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">Main Team Name</label>
              <input
                type="text"
                required
                placeholder="e.g. BioGuard"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-emerald-400 font-bold mb-1">Assign 4-Letter Code</label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="e.g. BIOG"
                value={newTeamCode}
                onChange={(e) => setNewTeamCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 bg-slate-900 border border-emerald-500/40 rounded-xl text-sm font-mono font-bold tracking-widest text-center text-emerald-300 outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">SDG-3 Exhibition Subtitle</label>
              <input
                type="text"
                placeholder="e.g. SDG 3.8 · Smart Biosensor"
                value={newTeamTitle}
                onChange={(e) => setNewTeamTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">SDG 3 Subdomain</label>
              <select
                value={newTeamSubdomainId}
                onChange={(e) => setNewTeamSubdomainId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-xl text-xs text-white outline-none focus:border-emerald-400"
              >
                {SDG3_SUBDOMAINS.map(s => (
                  <option key={s.id} value={s.id} className="bg-slate-900">{s.name}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
              >
                {isSubAdmin ? 'Submit for Approval' : 'Create Team'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
