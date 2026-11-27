import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  writeBatch,
  serverTimestamp,
  query,
  where
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ProjectTeam, INITIAL_PROJECT_TEAMS } from '../data/projectsData';

const ADMIN_TOKEN_STORAGE_KEY = 'mvm_admin_session_token';

export type AdminRole = 'main_admin' | 'sub_admin' | 'ppt_viewer';
export type RaterRole = 'parent' | 'guest' | 'teacher' | 'student';

export interface AdminAccountSummary {
  docKey: string;
  adminId: string;
  displayName: string;
  role: AdminRole;
  status: 'active' | 'disabled';
  createdBy: string;
  updatedAt: string;
}

export type ApprovalActionType =
  | 'update_team'
  | 'add_team'
  | 'delete_team'
  | 'update_settings'
  | 'reset_ratings';

export interface ApprovalRequestRecord {
  id: string;
  requestedByAdminId: string;
  requestedByName: string;
  requestedByRole: string;
  actionType: ApprovalActionType;
  targetId: string;
  summary: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface RatingRecord {
  id: string;
  teamId: string;
  stars: number;
  feedback?: string;
  attendeeName: string;
  raterRole?: RaterRole;
  parentOfStudent?: string;
  deviceId: string;
  createdAt?: unknown;
}

export interface AppRatingRecord {
  id: string;
  stars: number;
  feedback?: string;
  attendeeName: string;
  raterRole?: RaterRole;
  parentOfStudent?: string;
  deviceId: string;
  createdAt?: unknown;
}

export interface ExhibitionSettings {
  isVotingOpen: boolean;
  areResultsPublished: boolean;
  votingEndsLabel?: string;
  announcement?: string;
  appTitle?: string;
  classBadge?: string;
  heroEyebrow?: string;
  schoolName?: string;
  schoolLocation?: string;
  tagline?: string;
  heroSubtitle?: string;
  heroBannerUrl?: string;
  sdg17BadgeLabel?: string;
  sdg3BadgeLabel?: string;
  feature1Title?: string;
  feature1Desc?: string;
  feature2Title?: string;
  feature2Desc?: string;
  ctaCodeLabel?: string;
  ctaProjectsLabel?: string;
  ctaSdgLabel?: string;
  homeCycleSeconds?: number;
  showAnnouncementBar?: boolean;
  showDevCredit?: boolean;
  showFeatureCards?: boolean;
  showUpcomingQueue?: boolean;
  pptSubtitle?: string;
  pptAutoAdvanceSeconds?: number;
  enablePptMusic?: boolean;
  themeVariant?: string;
}

export const DEFAULT_EXHIBITION_SETTINGS: ExhibitionSettings = {
  isVotingOpen: true,
  areResultsPublished: false,
  votingEndsLabel: 'Project Day Exhibition Live',
  announcement: 'Welcome to MVM Project Day Class 9-A! Enter any 4-letter team code or explore all 16 science projects & 2 Class IX-A displays.',
  appTitle: 'MVM PROJECT DAY',
  classBadge: 'CLASS 9-A',
  heroEyebrow: '28 STUDENT INNOVATORS · UN SDG 3 SHOWCASE',
  schoolName: 'Maharishi Vidya Mandir',
  schoolLocation: 'Pondicherry · Science & Health Exhibition',
  tagline: 'Small Ideas. Big Changes.',
  heroSubtitle: 'Discover 16 live student healthcare innovations & 2 Class IX-A special displays built to advance UN Sustainable Development Goal 3.',
  heroBannerUrl: '',
  sdg17BadgeLabel: '17 UN SDGs',
  sdg3BadgeLabel: 'Good Health',
  feature1Title: 'Live Student Prototypes',
  feature1Desc: 'Unlock any booth’s model, scientific story, and team faces using their 4-letter pass.',
  feature2Title: 'Celebrate With Your Vote',
  feature2Desc: 'Share 5-star encouragement & feedback directly from your device to cheer Class 9-A on.',
  ctaCodeLabel: 'Enter 4-Letter Team Code',
  ctaProjectsLabel: 'Browse All Projects',
  ctaSdgLabel: 'SDG 3 Explorer',
  homeCycleSeconds: 5,
  showAnnouncementBar: true,
  showDevCredit: true,
  showFeatureCards: false,
  showUpcomingQueue: false,
  pptSubtitle: 'UN Sustainable Development Goals & Class 9-A Live Exhibition Deck',
  pptAutoAdvanceSeconds: 7,
  enablePptMusic: true,
  themeVariant: 'emerald-conservatory',
};

export function getOrCreateDeviceId(): string {
  let deviceId = localStorage.getItem('mvm_visitor_device_id');
  if (!deviceId) {
    deviceId = 'dev_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
    localStorage.setItem('mvm_visitor_device_id', deviceId);
  }
  return deviceId;
}

export interface RankedTeamEntry {
  team: ProjectTeam;
  rank: number;
}

/**
 * Deterministic competition ranking (1, 1, 3...) by exact ratingAverage -> ratingCount -> team number.
 */
export function calculateTieAwareRanks(teamList: ProjectTeam[]): RankedTeamEntry[] {
  const sorted = [...teamList].sort((a, b) => {
    if ((b.ratingAverage || 0) !== (a.ratingAverage || 0)) {
      return (b.ratingAverage || 0) - (a.ratingAverage || 0);
    }
    if ((b.ratingCount || 0) !== (a.ratingCount || 0)) {
      return (b.ratingCount || 0) - (a.ratingCount || 0);
    }
    return a.number - b.number;
  });

  let currentRank = 1;
  return sorted.map((team, idx) => {
    if (idx > 0) {
      const prev = sorted[idx - 1];
      const sameScore =
        (prev.ratingAverage || 0) === (team.ratingAverage || 0) &&
        (prev.ratingCount || 0) === (team.ratingCount || 0);
      if (!sameScore) {
        currentRank = idx + 1;
      }
    }
    return { team, rank: currentRank };
  });
}

function stripUndefinedFields<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

function getSortableMillis(createdAt: unknown): number {
  if (!createdAt) return 0;
  if (typeof createdAt === 'object' && createdAt !== null && 'toMillis' in createdAt) {
    const fn = (createdAt as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  if (typeof createdAt === 'string') {
    const t = Date.parse(createdAt);
    return Number.isNaN(t) ? 0 : t;
  }
  return 0;
}

// Heal stale Vite-hashed paths or legacy shared stock URLs so all 16 teams show their unique 3D model imagery
function resolveStableImageUrl(
  rawUrl: string | undefined,
  fallbackUrl?: string,
  upgradeLegacyTeamStock = false
): string | undefined {
  if (!rawUrl || !rawUrl.trim()) return fallbackUrl;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/src/assets/images/')) {
    const clean = trimmed.replace('/src/assets/images/', '/assets/images/');
    if (upgradeLegacyTeamStock && /_(179457711|179477439|179477440)/.test(clean) && fallbackUrl) {
      return fallbackUrl;
    }
    return clean;
  }
  const hashedMatch = trimmed.match(/^\/assets\/((?:hero_|home_|project_|team_)[a-zA-Z0-9_]+)-[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i);
  if (hashedMatch) {
    const clean = `/assets/images/${hashedMatch[1]}.${hashedMatch[2]}`;
    if (upgradeLegacyTeamStock && /_(179457711|179477439|179477440)/.test(clean) && fallbackUrl) {
      return fallbackUrl;
    }
    return clean;
  }
  if (
    upgradeLegacyTeamStock &&
    fallbackUrl &&
    /^\/assets\/images\/(?:project_|home_showcase_).*(179457711|179477439|179477440)/.test(trimmed)
  ) {
    return fallbackUrl;
  }
  return trimmed;
}

export function useExhibitionData() {
  const [rawTeams, setRawTeams] = useState<ProjectTeam[]>(INITIAL_PROJECT_TEAMS);
  const [ratings, setRatings] = useState<RatingRecord[]>([]);
  const [appRatings, setAppRatings] = useState<AppRatingRecord[]>([]);
  const [settings, setSettings] = useState<ExhibitionSettings>(DEFAULT_EXHIBITION_SETTINGS);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequestRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Admin & Sub-Admin Session State
  const [isAdminUser, setIsAdminUser] = useState<boolean>(false);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [adminDisplayName, setAdminDisplayName] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [adminAccounts, setAdminAccounts] = useState<AdminAccountSummary[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!token) {
      setIsAdminUser(false);
      setAdminId(null);
      setAdminRole(null);
      setAdminDisplayName(null);
      return;
    }

    fetch('/api/admin/session', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && data.adminId) {
          setIsAdminUser(true);
          setAdminId(data.adminId);
          setAdminDisplayName(data.displayName || data.adminId);
          setAdminRole((data.role as AdminRole) || 'main_admin');
          setAdminToken(token);
        } else {
          localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
          setIsAdminUser(false);
          setAdminId(null);
          setAdminDisplayName(null);
          setAdminRole(null);
          setAdminToken(null);
        }
      })
      .catch(() => {
        // Keep safely on transient offline state
      });
  }, []);

  // Fetch Sub-Admin Directory when Main Admin is authenticated
  const fetchAdminAccounts = useCallback(async () => {
    const token = adminToken || localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!token || adminRole !== 'main_admin') return;
    try {
      const resp = await fetch('/api/admin/accounts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await resp.json();
      if (resp.ok && data.ok && Array.isArray(data.accounts)) {
        setAdminAccounts(data.accounts);
      }
    } catch {
      // Ignore transient network errors
    }
  }, [adminToken, adminRole]);

  useEffect(() => {
    if (isAdminUser && adminRole === 'main_admin') {
      void fetchAdminAccounts();
    } else {
      setAdminAccounts([]);
    }
  }, [isAdminUser, adminRole, fetchAdminAccounts]);

  // Real-time Firestore Listeners
  useEffect(() => {
    const teamsColl = collection(db, 'teams');
    const ratingsColl = collection(db, 'ratings');
    const appRatingsColl = collection(db, 'appRatings');
    const settingsDoc = doc(db, 'exhibition', 'settings');
    const approvalsColl = query(
      collection(db, 'approvalRequests'),
      where('status', 'in', ['pending', 'approved', 'rejected'])
    );

    const syncedDisplayIds = new Set<string>();

    const unsubTeams = onSnapshot(teamsColl, (snap) => {
      if (!snap.empty) {
        const loadedTeams: ProjectTeam[] = [];
        snap.forEach((d) => {
          const data = d.data() as ProjectTeam;
          const fallback = INITIAL_PROJECT_TEAMS.find(t => t.id === data.id);
          const sanitizedApkUrl =
            data.demoApkUrl && !data.demoApkUrl.includes('eyeshield__1__mwl37kei.apk')
              ? data.demoApkUrl
              : fallback?.demoApkUrl;
          const normalizedMembers = (data.members || []).map((m) =>
            m.photoUrl?.includes('SAI_ROSHAN_3053a30e') || /sai\s*roshan/i.test(m.name || '')
              ? { ...m, photoUrl: '/assets/aistudio/SaiRoshanMVM_220b6317.jpg' }
              : m
          );
          loadedTeams.push({
            ...data,
            isDisplayOnly: data.isDisplayOnly ?? fallback?.isDisplayOnly,
            members: normalizedMembers,
            imageUrl: resolveStableImageUrl(data.imageUrl, fallback?.imageUrl, true),
            demoBadge: data.demoBadge || fallback?.demoBadge,
            demoHtmlUrl: (data.demoHtmlUrl && data.demoHtmlUrl.trim()) ? data.demoHtmlUrl : fallback?.demoHtmlUrl,
            demoHtmlName: (data.demoHtmlName && data.demoHtmlName.trim()) ? data.demoHtmlName : fallback?.demoHtmlName,
            demoAndroidZipUrl: (data.demoAndroidZipUrl && data.demoAndroidZipUrl.trim()) ? data.demoAndroidZipUrl : fallback?.demoAndroidZipUrl,
            demoApkUrl: sanitizedApkUrl,
            demoApkName: sanitizedApkUrl ? (data.demoApkName || fallback?.demoApkName) : '',
            pptHeadline: (data.pptHeadline && data.pptHeadline.trim()) ? data.pptHeadline : (data.title || fallback?.pptHeadline),
            pptBullets:
              data.pptBullets && data.pptBullets.length > 0
                ? data.pptBullets
                : data.features && data.features.length > 0
                  ? data.features.slice(0, 3)
                  : fallback?.pptBullets,
            makingCaption: (data.makingCaption && data.makingCaption.trim()) ? data.makingCaption : fallback?.makingCaption,
            makingDurationSec:
              typeof data.makingDurationSec === 'number' && data.makingDurationSec > 0
                ? data.makingDurationSec
                : data.makingMediaUrl
                  ? 5
                  : 0,
            ratingCount: typeof data.ratingCount === 'number' ? data.ratingCount : 0,
            ratingAverage: typeof data.ratingAverage === 'number' ? data.ratingAverage : 0,
          });
        });

        // Ensure new collective display-only showcases exist seamlessly alongside existing student booths
        const loadedIds = new Set(loadedTeams.map((t) => t.id));
        for (const defaultDisplay of INITIAL_PROJECT_TEAMS.filter((t) => t.isDisplayOnly)) {
          if (!loadedIds.has(defaultDisplay.id)) {
            loadedTeams.push(defaultDisplay);
            if (!syncedDisplayIds.has(defaultDisplay.id)) {
              syncedDisplayIds.add(defaultDisplay.id);
              void setDoc(
                doc(db, 'teams', defaultDisplay.id),
                stripUndefinedFields({
                  ...defaultDisplay,
                  ratingCount: 0,
                  ratingAverage: 0,
                  updatedAt: new Date().toISOString(),
                })
              ).catch(() => {
                // Non-fatal if rule/network blocks auto-insert; still visible locally
              });
            }
          }
        }

        loadedTeams.sort((a, b) => a.number - b.number);
        setRawTeams(loadedTeams);
      } else {
        setRawTeams(INITIAL_PROJECT_TEAMS);
      }
      setLoading(false);
    }, (err) => {
      console.warn('Teams snapshot notice:', err);
      setLoading(false);
    });

    const unsubRatings = onSnapshot(ratingsColl, (snap) => {
      const loadedRatings: RatingRecord[] = [];
      snap.forEach((d) => {
        loadedRatings.push({ id: d.id, ...d.data() } as RatingRecord);
      });
      loadedRatings.sort((a, b) => getSortableMillis(b.createdAt) - getSortableMillis(a.createdAt));
      setRatings(loadedRatings);
    }, (err) => {
      console.warn('Ratings snapshot notice:', err);
    });

    const unsubAppRatings = onSnapshot(appRatingsColl, (snap) => {
      const loadedAppRatings: AppRatingRecord[] = [];
      snap.forEach((d) => {
        loadedAppRatings.push({ id: d.id, ...d.data() } as AppRatingRecord);
      });
      loadedAppRatings.sort((a, b) => getSortableMillis(b.createdAt) - getSortableMillis(a.createdAt));
      setAppRatings(loadedAppRatings);
    }, (err) => {
      console.warn('AppRatings snapshot notice:', err);
    });

    const unsubSettings = onSnapshot(settingsDoc, (snap) => {
      if (snap.exists()) {
        const rawSettings = snap.data() as Partial<ExhibitionSettings>;
        const cleanedAnnouncement =
          rawSettings.announcement && /\bparents\b/i.test(rawSettings.announcement)
            ? DEFAULT_EXHIBITION_SETTINGS.announcement
            : rawSettings.announcement;
        setSettings({
          ...DEFAULT_EXHIBITION_SETTINGS,
          ...rawSettings,
          ...(cleanedAnnouncement ? { announcement: cleanedAnnouncement } : {}),
          heroBannerUrl: resolveStableImageUrl(rawSettings.heroBannerUrl, ''),
        });
      }
    }, (err) => {
      console.warn('Settings snapshot notice:', err);
    });

    const unsubApprovals = onSnapshot(approvalsColl, (snap) => {
      const list: ApprovalRequestRecord[] = [];
      snap.forEach((d) => {
        list.push(d.data() as ApprovalRequestRecord);
      });
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setApprovalRequests(list);
    }, (err) => {
      console.warn('Approvals snapshot notice:', err);
    });

    return () => {
      unsubTeams();
      unsubRatings();
      unsubAppRatings();
      unsubSettings();
      unsubApprovals();
    };
  }, []);

  // Reconcile team ratingCount & ratingAverage directly against live `ratings` docs so rankings are 100% accurate
  const teams = useMemo(() => {
    const byTeam = new Map<string, { count: number; total: number }>();
    for (const r of ratings) {
      const curr = byTeam.get(r.teamId) || { count: 0, total: 0 };
      curr.count += 1;
      curr.total += Number(r.stars) || 0;
      byTeam.set(r.teamId, curr);
    }
    return rawTeams.map((t) => {
      const live = byTeam.get(t.id);
      const count = live ? live.count : 0;
      const average = live && live.count > 0 ? Math.round((live.total / live.count) * 10) / 10 : 0;
      return {
        ...t,
        ratingCount: count,
        ratingAverage: average,
      };
    });
  }, [rawTeams, ratings]);

  const appRatingSummary = useMemo(() => {
    const count = appRatings.length;
    if (count === 0) return { count: 0, average: 0 };
    const total = appRatings.reduce((acc, r) => acc + (Number(r.stars) || 0), 0);
    return {
      count,
      average: Math.round((total / count) * 10) / 10,
    };
  }, [appRatings]);

  // Seed initial 16 teams (all cleanly at 0.0 + unique newly generated model art + Sarvesh V.)
  const seedExhibitionToCloud = useCallback(async (forceReset = false) => {
    try {
      const snap = await getDocs(collection(db, 'teams'));
      if (snap.empty || forceReset) {
        const batch = writeBatch(db);
        for (const team of INITIAL_PROJECT_TEAMS) {
          batch.set(doc(db, 'teams', team.id), stripUndefinedFields({
            ...team,
            ratingCount: 0,
            ratingAverage: 0,
            updatedAt: new Date().toISOString()
          }));
        }
        batch.set(doc(db, 'exhibition', 'settings'), {
          ...DEFAULT_EXHIBITION_SETTINGS,
        }, { merge: true });
        await batch.commit();
      }
    } catch (err) {
      console.error('Error seeding exhibition:', err);
      handleFirestoreError(err, OperationType.WRITE, 'teams');
    }
  }, []);

  // Auto-seed if Admin logs in and Firestore is completely empty
  useEffect(() => {
    if (isAdminUser && adminRole === 'main_admin') {
      getDocs(collection(db, 'teams')).then((snap) => {
        if (snap.empty) {
          seedExhibitionToCloud(false).catch(console.error);
        }
      }).catch(console.error);
    }
  }, [isAdminUser, adminRole, seedExhibitionToCloud]);

  // Admin & Sub-Admin Login with ID & Password
  const signInAdminWithCredentials = useCallback(async (
    inputId: string,
    inputPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: inputId.trim(), password: inputPassword }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok || !data.token) {
        return { ok: false, error: data.error || 'Invalid Admin ID or Password.' };
      }
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, data.token);
      setAdminToken(data.token);
      setAdminId(data.adminId);
      setAdminDisplayName(data.displayName || data.adminId);
      setAdminRole((data.role as AdminRole) || 'main_admin');
      setIsAdminUser(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error verifying credentials.' };
    }
  }, []);

  // Change Own Admin ID & Password
  const changeAdminCredentials = useCallback(async (
    currentPassword: string,
    newAdminId: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const token = adminToken || localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!token) return { ok: false, error: 'Not authenticated.' };

    try {
      const resp = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newAdminId: newAdminId.trim(),
          newPassword,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok || !data.token) {
        return { ok: false, error: data.error || 'Could not update credentials.' };
      }
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, data.token);
      setAdminToken(data.token);
      setAdminId(data.adminId);
      setAdminDisplayName(data.displayName || data.adminId);
      setAdminRole((data.role as AdminRole) || adminRole);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error updating credentials.' };
    }
  }, [adminToken, adminRole]);

  const signOutAdmin = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    setAdminToken(null);
    setAdminId(null);
    setAdminDisplayName(null);
    setAdminRole(null);
    setAdminAccounts([]);
    setIsAdminUser(false);
  }, []);

  // Main Admin Role & Sub-Admin Account Controls
  const createAdminAccount = useCallback(async (input: {
    adminId: string;
    displayName: string;
    password: string;
    role: AdminRole;
  }): Promise<{ ok: boolean; error?: string }> => {
    const token = adminToken || localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!token) return { ok: false, error: 'Not authenticated.' };
    try {
      const resp = await fetch('/api/admin/accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        return { ok: false, error: data.error || 'Failed to create account.' };
      }
      await fetchAdminAccounts();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error creating sub-admin.' };
    }
  }, [adminToken, fetchAdminAccounts]);

  const updateAdminAccount = useCallback(async (
    docKey: string,
    patch: { role?: AdminRole; status?: 'active' | 'disabled'; displayName?: string; newPassword?: string }
  ): Promise<{ ok: boolean; error?: string }> => {
    const token = adminToken || localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!token) return { ok: false, error: 'Not authenticated.' };
    try {
      const resp = await fetch(`/api/admin/accounts/${encodeURIComponent(docKey)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        return { ok: false, error: data.error || 'Failed to update account.' };
      }
      await fetchAdminAccounts();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error updating sub-admin.' };
    }
  }, [adminToken, fetchAdminAccounts]);

  const deleteAdminAccount = useCallback(async (docKey: string): Promise<{ ok: boolean; error?: string }> => {
    const token = adminToken || localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (!token) return { ok: false, error: 'Not authenticated.' };
    try {
      const resp = await fetch(`/api/admin/accounts/${encodeURIComponent(docKey)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        return { ok: false, error: data.error || 'Failed to delete account.' };
      }
      await fetchAdminAccounts();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error deleting sub-admin.' };
    }
  }, [adminToken, fetchAdminAccounts]);

  // Submit visitor rating (accurate live Firestore aggregation + raterRole + parentOfStudent)
  const submitRating = useCallback(async (
    teamId: string,
    stars: number,
    feedback: string,
    attendeeName: string,
    raterRole: RaterRole = 'parent',
    parentOfStudent = ''
  ): Promise<{ success: boolean; message: string }> => {
    if (!settings.isVotingOpen) {
      return { success: false, message: 'Voting is currently closed by the exhibition organizers.' };
    }

    const cleanFeedback = feedback.trim();
    const cleanName = attendeeName.trim();
    const cleanParentOf = raterRole === 'parent' ? parentOfStudent.trim() : '';

    if (!cleanName) {
      return { success: false, message: 'Please enter your name before submitting.' };
    }
    if (raterRole === 'parent' && !cleanParentOf) {
      return { success: false, message: 'Please enter or select your child’s name under "Parent of".' };
    }
    if (!cleanFeedback) {
      return { success: false, message: 'Please write at least a word of feedback before submitting.' };
    }

    const deviceId = getOrCreateDeviceId();

    try {
      localStorage.setItem('mvm_visitor_name', cleanName);
      localStorage.setItem('mvm_visitor_role', raterRole);
      if (cleanParentOf) localStorage.setItem('mvm_parent_of_student', cleanParentOf);
    } catch {
      // ignore storage errors
    }

    try {
      // Check live Firestore ratings for this team to guarantee duplicate check & exact math
      const liveSnap = await getDocs(query(collection(db, 'ratings'), where('teamId', '==', teamId)));
      const liveRatings: RatingRecord[] = [];
      let alreadyVoted = false;
      liveSnap.forEach((d) => {
        const rec = { id: d.id, ...d.data() } as RatingRecord;
        liveRatings.push(rec);
        if (rec.deviceId === deviceId) {
          alreadyVoted = true;
        }
      });

      if (alreadyVoted) {
        return { success: false, message: 'You have already rated this project from this device.' };
      }

      const ratingId = `rate_${teamId}_${deviceId.substring(0, 10)}_${Date.now()}`;
      const safeStars = Math.max(1, Math.min(5, Math.round(stars)));

      const firestorePayload: Record<string, unknown> = {
        id: ratingId,
        teamId,
        stars: safeStars,
        feedback: cleanFeedback.slice(0, 1000),
        attendeeName: cleanName.slice(0, 100),
        raterRole,
        deviceId,
        createdAt: serverTimestamp(),
      };
      if (cleanParentOf) {
        firestorePayload.parentOfStudent = cleanParentOf.slice(0, 100);
      }

      await setDoc(doc(db, 'ratings', ratingId), firestorePayload);

      const allForTeam = [
        ...liveRatings,
        {
          id: ratingId,
          teamId,
          stars: safeStars,
          feedback: cleanFeedback.slice(0, 1000),
          attendeeName: cleanName.slice(0, 100),
          raterRole,
          ...(cleanParentOf ? { parentOfStudent: cleanParentOf.slice(0, 100) } : {}),
          deviceId,
        } as RatingRecord,
      ];

      const newCount = allForTeam.length;
      const totalStars = allForTeam.reduce((acc, c) => acc + (Number(c.stars) || 0), 0);
      const newAverage = Math.round((totalStars / newCount) * 10) / 10;

      // Update ONLY the 3 allowed aggregate keys on the team document (matches minimal update rule!)
      await setDoc(doc(db, 'teams', teamId), {
        ratingCount: newCount,
        ratingAverage: newAverage,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      return { success: true, message: `Thank you, ${cleanName}! Your ${safeStars}★ rating is saved.` };
    } catch (err) {
      console.error('Error submitting rating:', err);
      handleFirestoreError(err, OperationType.CREATE, `ratings/${teamId}`);
      return { success: false, message: 'Could not save rating right now. Please try again.' };
    }
  }, [settings.isVotingOpen]);

  // Submit Website / App Rating for Science Expo 9-A Website Created By Sai Roshan.P
  const submitAppRating = useCallback(async (
    stars: number,
    feedback: string,
    attendeeName: string,
    raterRole: RaterRole = 'parent',
    parentOfStudent = ''
  ): Promise<{ success: boolean; message: string }> => {
    const cleanFeedback = feedback.trim();
    const cleanName = attendeeName.trim();
    const cleanParentOf = raterRole === 'parent' ? parentOfStudent.trim() : '';

    if (!cleanName) {
      return { success: false, message: 'Please enter your name before submitting.' };
    }
    if (raterRole === 'parent' && !cleanParentOf) {
      return { success: false, message: 'Please enter or select your child’s name under "Parent of".' };
    }
    if (!cleanFeedback) {
      return { success: false, message: 'Please write at least a word of feedback before submitting.' };
    }

    const deviceId = getOrCreateDeviceId();

    try {
      localStorage.setItem('mvm_visitor_name', cleanName);
      localStorage.setItem('mvm_visitor_role', raterRole);
      if (cleanParentOf) localStorage.setItem('mvm_parent_of_student', cleanParentOf);
    } catch {
      // ignore storage errors
    }

    try {
      const existingSnap = await getDocs(
        query(collection(db, 'appRatings'), where('deviceId', '==', deviceId))
      );
      if (!existingSnap.empty) {
        return { success: false, message: 'You have already rated the Science Expo Website from this device.' };
      }

      const ratingId = `apprate_${deviceId.substring(0, 10)}_${Date.now()}`;
      const safeStars = Math.max(1, Math.min(5, Math.round(stars)));

      const firestorePayload: Record<string, unknown> = {
        id: ratingId,
        stars: safeStars,
        feedback: cleanFeedback.slice(0, 1000),
        attendeeName: cleanName.slice(0, 100),
        raterRole,
        deviceId,
        createdAt: serverTimestamp(),
      };
      if (cleanParentOf) {
        firestorePayload.parentOfStudent = cleanParentOf.slice(0, 100);
      }

      await setDoc(doc(db, 'appRatings', ratingId), firestorePayload);

      return {
        success: true,
        message: `Thank you, ${cleanName}! Your ${safeStars}★ rating for Sai Roshan.P’s Science Expo Website is saved.`,
      };
    } catch (err) {
      console.error('Error submitting app rating:', err);
      handleFirestoreError(err, OperationType.CREATE, 'appRatings');
      return { success: false, message: 'Could not save website rating right now. Please try again.' };
    }
  }, []);

  // Direct Admin Actions (Main Admin applies immediately; Sub-Admins submit to Approval Queue!)
  const adminUpdateTeam = useCallback(async (teamId: string, updatedFields: Partial<ProjectTeam>) => {
    try {
      const cleanPayload = stripUndefinedFields({
        ...updatedFields,
        updatedAt: new Date().toISOString()
      });
      await setDoc(doc(db, 'teams', teamId), cleanPayload, { merge: true });

      setRawTeams(prev => prev.map(t => (t.id === teamId ? { ...t, ...updatedFields } : t)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `teams/${teamId}`);
      throw err;
    }
  }, []);

  const adminAddTeam = useCallback(async (newTeam: ProjectTeam) => {
    try {
      const cleanPayload = stripUndefinedFields({
        ...newTeam,
        updatedAt: new Date().toISOString()
      });
      await setDoc(doc(db, 'teams', newTeam.id), cleanPayload);
      setRawTeams(prev => [...prev, newTeam].sort((a, b) => a.number - b.number));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `teams/${newTeam.id}`);
      throw err;
    }
  }, []);

  const adminDeleteTeam = useCallback(async (teamId: string) => {
    try {
      await deleteDoc(doc(db, 'teams', teamId));
      setRawTeams(prev => prev.filter(t => t.id !== teamId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `teams/${teamId}`);
      throw err;
    }
  }, []);

  const adminDeleteRating = useCallback(async (ratingId: string, teamId: string) => {
    try {
      await deleteDoc(doc(db, 'ratings', ratingId));
      const liveSnap = await getDocs(query(collection(db, 'ratings'), where('teamId', '==', teamId)));
      let count = 0;
      let total = 0;
      liveSnap.forEach((d) => {
        if (d.id !== ratingId) {
          count += 1;
          total += Number(d.data().stars) || 0;
        }
      });
      const newAverage = count > 0 ? Math.round((total / count) * 10) / 10 : 0;

      await setDoc(doc(db, 'teams', teamId), {
        ratingCount: count,
        ratingAverage: newAverage,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `ratings/${ratingId}`);
    }
  }, []);

  const adminDeleteAppRating = useCallback(async (ratingId: string) => {
    try {
      await deleteDoc(doc(db, 'appRatings', ratingId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `appRatings/${ratingId}`);
    }
  }, []);

  const adminResetAllRatings = useCallback(async () => {
    try {
      const ratingsSnap = await getDocs(collection(db, 'ratings'));
      const teamsSnap = await getDocs(collection(db, 'teams'));

      const batch = writeBatch(db);
      ratingsSnap.forEach((rDoc) => {
        batch.delete(doc(db, 'ratings', rDoc.id));
      });
      teamsSnap.forEach((tDoc) => {
        batch.set(doc(db, 'teams', tDoc.id), {
          ratingCount: 0,
          ratingAverage: 0,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      });
      await batch.commit();

      setRatings([]);
      setRawTeams(prev => prev.map(t => ({ ...t, ratingCount: 0, ratingAverage: 0 })));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'ratings');
    }
  }, []);

  const adminUpdateSettings = useCallback(async (newSettings: Partial<ExhibitionSettings>) => {
    try {
      const cleanPayload = stripUndefinedFields(newSettings as Record<string, unknown>);
      await setDoc(doc(db, 'exhibition', 'settings'), cleanPayload, { merge: true });
      setSettings(prev => ({ ...prev, ...newSettings }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'exhibition/settings');
      throw err;
    }
  }, []);

  // Sub-Admin Approval Request Submission
  const submitApprovalRequest = useCallback(async (input: {
    actionType: ApprovalActionType;
    targetId: string;
    summary: string;
    payload: Record<string, unknown>;
  }) => {
    const reqId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const record: ApprovalRequestRecord = {
      id: reqId,
      requestedByAdminId: adminId || 'sub_admin',
      requestedByName: adminDisplayName || adminId || 'Sub-Admin',
      requestedByRole: adminRole || 'sub_admin',
      actionType: input.actionType,
      targetId: input.targetId,
      summary: input.summary.slice(0, 290),
      payload: input.payload,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'approvalRequests', reqId), record);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `approvalRequests/${reqId}`);
    }
  }, [adminId, adminDisplayName, adminRole]);

  // Main Admin Approves or Rejects Pending Sub-Admin Requests
  const reviewApprovalRequest = useCallback(async (
    requestId: string,
    decision: 'approved' | 'rejected'
  ) => {
    const req = approvalRequests.find((r) => r.id === requestId);
    if (!req) return;

    try {
      if (decision === 'approved') {
        if (req.actionType === 'update_team' && req.targetId) {
          await adminUpdateTeam(req.targetId, req.payload as Partial<ProjectTeam>);
        } else if (req.actionType === 'add_team') {
          await adminAddTeam(req.payload as unknown as ProjectTeam);
        } else if (req.actionType === 'delete_team' && req.targetId) {
          await adminDeleteTeam(req.targetId);
        } else if (req.actionType === 'update_settings') {
          await adminUpdateSettings(req.payload as Partial<ExhibitionSettings>);
        } else if (req.actionType === 'reset_ratings') {
          await adminResetAllRatings();
        }
      }

      await setDoc(doc(db, 'approvalRequests', requestId), {
        status: decision,
        reviewedBy: adminId || 'RoshanMVM',
        reviewedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `approvalRequests/${requestId}`);
    }
  }, [approvalRequests, adminId, adminUpdateTeam, adminAddTeam, adminDeleteTeam, adminUpdateSettings, adminResetAllRatings]);

  return {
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
    fetchAdminAccounts,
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
  };
}
