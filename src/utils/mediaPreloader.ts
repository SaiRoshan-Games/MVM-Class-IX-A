import {
  ProjectTeam,
  INITIAL_PROJECT_TEAMS,
  ALL_STUDENT_CATALOG,
  EXHIBITION_HERO_IMAGE,
} from '../data/projectsData';

const brokenMediaUrls = new Set<string>();
const warmedVideoUrls = new Set<string>();
const inflightVideoWarm = new Map<string, Promise<void>>();
const warmedImageUrls = new Set<string>();

const MAX_CONCURRENT_VIDEO_PREFETCH = 2;
let activeVideoPrefetches = 0;
const videoPrefetchQueue: Array<() => void> = [];

function runWithVideoPrefetchSlot(task: () => Promise<void>): Promise<void> {
  return new Promise<void>((resolve) => {
    const start = () => {
      activeVideoPrefetches += 1;
      void task().finally(() => {
        activeVideoPrefetches = Math.max(0, activeVideoPrefetches - 1);
        const next = videoPrefetchQueue.shift();
        if (next) next();
        resolve();
      });
    };
    if (activeVideoPrefetches < MAX_CONCURRENT_VIDEO_PREFETCH) {
      start();
    } else {
      videoPrefetchQueue.push(start);
    }
  });
}

export function markBrokenMediaUrl(url: string | undefined): void {
  if (!url) return;
  brokenMediaUrls.add(url);
}

export function clearBrokenMediaUrl(url: string | undefined): void {
  if (!url) return;
  brokenMediaUrls.delete(url);
  warmedVideoUrls.delete(url);
  warmedImageUrls.delete(url);
}

export function isKnownBrokenMediaUrl(url: string | undefined): boolean {
  if (!url) return false;
  return brokenMediaUrls.has(url);
}

export function getFallbackTeamImageUrl(team: ProjectTeam | undefined): string {
  if (!team) return EXHIBITION_HERO_IMAGE;
  const matched =
    INITIAL_PROJECT_TEAMS.find((t) => t.id === team.id) ||
    INITIAL_PROJECT_TEAMS.find((t) => t.code === team.code);
  return matched?.imageUrl || EXHIBITION_HERO_IMAGE;
}

export function getFallbackMemberPhotoUrl(name: string | undefined, failedUrl?: string): string {
  if (name && /team\s*ix-a/i.test(name)) {
    return '/assets/aistudio/MVM_Logo_96b45af2.png';
  }
  if (name) {
    const norm = name.trim().toLowerCase();
    const match = ALL_STUDENT_CATALOG.find(
      (s) => s.name.toLowerCase() === norm || norm.includes(s.name.toLowerCase().split('.')[0])
    );
    if (match && match.photoUrl !== failedUrl) {
      return match.photoUrl;
    }
  }
  return '/assets/aistudio/MVM_Logo_96b45af2.png';
}

export function prefetchImageUrl(url: string | undefined): void {
  if (!url || brokenMediaUrls.has(url) || warmedImageUrls.has(url)) return;
  warmedImageUrls.add(url);
  if (typeof Image === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.src = url;
}

export function prefetchVideoUrl(url: string | undefined): Promise<void> {
  if (!url || brokenMediaUrls.has(url) || warmedVideoUrls.has(url)) {
    return Promise.resolve();
  }
  const existing = inflightVideoWarm.get(url);
  if (existing) return existing;

  const task = runWithVideoPrefetchSlot(async () => {
    try {
      const resp = await fetch(url, { credentials: 'same-origin' });
      const contentType = (resp.headers.get('content-type') || '').toLowerCase();
      if (resp.status === 404 || resp.status === 410) {
        brokenMediaUrls.add(url);
        return;
      }
      if (!resp.ok || (!contentType.includes('video/') && !contentType.includes('application/octet-stream'))) {
        return;
      }
      // Drain body into browser HTTP cache (serves immutable Range/play instantaneously)
      const buf = await resp.arrayBuffer();
      if (buf.byteLength < 128) {
        brokenMediaUrls.add(url);
        return;
      }
      warmedVideoUrls.add(url);
    } catch {
      // Transient network errors won't permanently blacklist unless media tag itself fails
    } finally {
      inflightVideoWarm.delete(url);
    }
  });

  inflightVideoWarm.set(url, task);
  return task;
}

export function prefetchTeamMedia(team: ProjectTeam | undefined): void {
  if (!team) return;
  if (team.imageUrl) prefetchImageUrl(team.imageUrl);
  for (const m of team.members) {
    if (m.photoUrl) prefetchImageUrl(m.photoUrl);
  }
  if (team.makingMediaUrl && !brokenMediaUrls.has(team.makingMediaUrl)) {
    void prefetchVideoUrl(team.makingMediaUrl);
  }
}
