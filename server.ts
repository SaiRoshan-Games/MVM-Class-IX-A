import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';
import { promisify } from 'util';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, type Firestore } from 'firebase/firestore';

dotenv.config();

const execFileAsync = promisify(execFile);

async function execMediaCommand(cmd: string, args: string[], timeoutMs = 180_000) {
  return execFileAsync(cmd, args, {
    maxBuffer: 64 * 1024 * 1024,
    timeout: timeoutMs,
  });
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_STORE_PATH = path.resolve(__dirname, '.mvm-admin.json');
const FIREBASE_CONFIG_PATH = path.resolve(__dirname, 'firebase-applet-config.json');

const DEFAULT_ADMIN_ID = 'RoshanMVM';
const DEFAULT_ADMIN_PASS = 'MVMSR123';
const DEFAULT_ADMIN_NAME = 'Sai Roshan.P';

export type AdminRole = 'main_admin' | 'sub_admin' | 'ppt_viewer';

interface StoredAdminAccount {
  docKey: string; // 'primary' or safe doc ID
  adminId: string;
  displayName: string;
  role: AdminRole;
  status: 'active' | 'disabled';
  createdBy: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface StoredAdminStore {
  sessionSecret: string;
  accounts: Record<string, StoredAdminAccount>;
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex');
}

function toSafeDocKey(rawId: string): string {
  const cleaned = rawId.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return `sub_${cleaned.slice(0, 60)}`;
}

function readFirebaseProjectConfig(): { projectId: string; firestoreDatabaseId: string; apiKey: string } | null {
  try {
    if (!fs.existsSync(FIREBASE_CONFIG_PATH)) return null;
    const raw = fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed.projectId && parsed.firestoreDatabaseId) {
      return {
        projectId: parsed.projectId,
        firestoreDatabaseId: parsed.firestoreDatabaseId,
        apiKey: parsed.apiKey || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function createDefaultPrimaryAccount(): StoredAdminAccount {
  const salt = crypto.randomBytes(16).toString('hex');
  return {
    docKey: 'primary',
    adminId: DEFAULT_ADMIN_ID,
    displayName: DEFAULT_ADMIN_NAME,
    role: 'main_admin',
    status: 'active',
    createdBy: 'system',
    salt,
    passwordHash: hashPassword(DEFAULT_ADMIN_PASS, salt),
    updatedAt: new Date().toISOString(),
  };
}

let cachedAdminStore!: StoredAdminStore;

function saveLocalAdminStore(nextStore: StoredAdminStore) {
  cachedAdminStore = nextStore;
  try {
    fs.writeFileSync(ADMIN_STORE_PATH, JSON.stringify(nextStore, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only filesystems; stays in memory
  }
}

function getLocalAdminStore(): StoredAdminStore {
  try {
    if (fs.existsSync(ADMIN_STORE_PATH)) {
      const raw = fs.readFileSync(ADMIN_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoredAdminStore> & Partial<StoredAdminAccount>;

      // Modern multi-admin format
      if (parsed.sessionSecret && parsed.accounts && parsed.accounts.primary) {
        return {
          sessionSecret: parsed.sessionSecret,
          accounts: parsed.accounts,
        };
      }

      // Migrate legacy single-admin store seamlessly without losing customized password
      if (parsed.adminId && parsed.salt && parsed.passwordHash && parsed.sessionSecret) {
        const migrated: StoredAdminStore = {
          sessionSecret: parsed.sessionSecret,
          accounts: {
            primary: {
              docKey: 'primary',
              adminId: parsed.adminId,
              displayName: DEFAULT_ADMIN_NAME,
              role: 'main_admin',
              status: 'active',
              createdBy: 'system',
              salt: parsed.salt,
              passwordHash: parsed.passwordHash,
              updatedAt: parsed.updatedAt || new Date().toISOString(),
            },
          },
        };
        saveLocalAdminStore(migrated);
        return migrated;
      }
    }
  } catch {
    // Re-initialize cleanly below
  }

  const initial: StoredAdminStore = {
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    accounts: {
      primary: createDefaultPrimaryAccount(),
    },
  };
  saveLocalAdminStore(initial);
  return initial;
}

cachedAdminStore = getLocalAdminStore();

async function fetchRemoteAdminDoc(docKey: string): Promise<StoredAdminAccount | null> {
  const fb = readFirebaseProjectConfig();
  if (!fb) return null;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/${fb.firestoreDatabaseId}/documents/adminAccounts/${docKey}`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json() as { fields?: Record<string, { stringValue?: string }> };
    const f = data.fields;
    if (!f?.adminId?.stringValue || !f?.salt?.stringValue || !f?.passwordHash?.stringValue) {
      return null;
    }
    const roleRaw = f.role?.stringValue;
    const role: AdminRole =
      docKey === 'primary'
        ? 'main_admin'
        : roleRaw === 'main_admin' || roleRaw === 'ppt_viewer' || roleRaw === 'sub_admin'
          ? roleRaw
          : 'sub_admin';

    return {
      docKey,
      adminId: f.adminId.stringValue,
      displayName: f.displayName?.stringValue || (docKey === 'primary' ? DEFAULT_ADMIN_NAME : f.adminId.stringValue),
      role,
      status: f.status?.stringValue === 'disabled' ? 'disabled' : 'active',
      createdBy: f.createdBy?.stringValue || DEFAULT_ADMIN_ID,
      salt: f.salt.stringValue,
      passwordHash: f.passwordHash.stringValue,
      updatedAt: f.updatedAt?.stringValue || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function fetchRemoteAdminIndex(): Promise<string[]> {
  const fb = readFirebaseProjectConfig();
  if (!fb) return [];
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/${fb.firestoreDatabaseId}/documents/adminAccounts/index`;
    const resp = await fetch(url);
    if (!resp.ok) return [];
    const data = await resp.json() as {
      fields?: { accountIds?: { arrayValue?: { values?: Array<{ stringValue?: string }> } } };
    };
    const vals = data.fields?.accountIds?.arrayValue?.values || [];
    return vals.map((v) => v.stringValue).filter((s): s is string => Boolean(s));
  } catch {
    return [];
  }
}

async function syncAllAccountsFromRemote(): Promise<void> {
  const keys = new Set<string>(['primary', ...(await fetchRemoteAdminIndex())]);
  const updatedAccounts: Record<string, StoredAdminAccount> = { ...cachedAdminStore.accounts };
  let changed = false;

  for (const key of keys) {
    const remote = await fetchRemoteAdminDoc(key);
    if (remote) {
      updatedAccounts[key] = remote;
      changed = true;
    }
  }

  if (changed) {
    saveLocalAdminStore({
      ...cachedAdminStore,
      accounts: updatedAccounts,
    });
  }
}

async function syncRemoteAdminDoc(acc: StoredAdminAccount): Promise<void> {
  const fb = readFirebaseProjectConfig();
  if (!fb) return;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/${fb.firestoreDatabaseId}/documents/adminAccounts/${acc.docKey}`;
    await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          adminId: { stringValue: acc.adminId },
          displayName: { stringValue: acc.displayName },
          role: { stringValue: acc.role },
          status: { stringValue: acc.status },
          createdBy: { stringValue: acc.createdBy },
          salt: { stringValue: acc.salt },
          passwordHash: { stringValue: acc.passwordHash },
          updatedAt: { stringValue: acc.updatedAt },
        },
      }),
    });
  } catch {
    // Non-fatal
  }
}

async function syncRemoteAdminIndex(accounts: Record<string, StoredAdminAccount>): Promise<void> {
  const fb = readFirebaseProjectConfig();
  if (!fb) return;
  try {
    const subKeys = Object.keys(accounts).filter((k) => k !== 'primary' && k !== 'index');
    const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/${fb.firestoreDatabaseId}/documents/adminAccounts/index`;
    await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          accountIds: {
            arrayValue: {
              values: subKeys.map((k) => ({ stringValue: k })),
            },
          },
        },
      }),
    });
  } catch {
    // Non-fatal
  }
}

async function deleteRemoteAdminDoc(docKey: string): Promise<void> {
  const fb = readFirebaseProjectConfig();
  if (!fb || docKey === 'primary' || docKey === 'index') return;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/${fb.firestoreDatabaseId}/documents/adminAccounts/${docKey}`;
    await fetch(url, { method: 'DELETE' });
  } catch {
    // Non-fatal
  }
}

function signAdminSessionToken(acc: StoredAdminAccount, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      docKey: acc.docKey,
      adminId: acc.adminId,
      role: acc.role,
      displayName: acc.displayName,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminSessionToken(
  token: string | undefined,
  secret: string
): { valid: boolean; docKey?: string; adminId?: string; role?: AdminRole; displayName?: string } {
  if (!token || !token.includes('.')) return { valid: false };
  const [payloadB64, sig] = token.split('.');
  if (!payloadB64 || !sig) return { valid: false };
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return { valid: false };
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      docKey?: string;
      adminId: string;
      role?: AdminRole;
      displayName?: string;
      exp: number;
    };
    if (!parsed.adminId || Date.now() > parsed.exp) return { valid: false };

    // Resolve live account state (handles legacy token or role updates/disabling)
    const liveAcc =
      (parsed.docKey && cachedAdminStore.accounts[parsed.docKey]) ||
      Object.values(cachedAdminStore.accounts).find((a) => a.adminId === parsed.adminId);

    if (liveAcc && liveAcc.status === 'disabled') {
      return { valid: false };
    }

    return {
      valid: true,
      docKey: liveAcc?.docKey || parsed.docKey || 'primary',
      adminId: liveAcc?.adminId || parsed.adminId,
      role: liveAcc?.role || parsed.role || 'main_admin',
      displayName: liveAcc?.displayName || parsed.displayName || parsed.adminId,
    };
  } catch {
    return { valid: false };
  }
}

function extractBearerToken(req: express.Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return undefined;
}

function sanitizeAccount(acc: StoredAdminAccount) {
  return {
    docKey: acc.docKey,
    adminId: acc.adminId,
    displayName: acc.displayName,
    role: acc.role,
    status: acc.status,
    createdBy: acc.createdBy,
    updatedAt: acc.updatedAt,
  };
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const UPLOADS_APPS_DIR = path.resolve(__dirname, 'public/uploads/apps');
const UPLOADS_MAKING_DIR = path.resolve(__dirname, 'public/uploads/making');
const UPLOADS_PHOTOS_DIR = path.resolve(__dirname, 'public/uploads/photos');
const DEFAULT_APPS_DIR = path.resolve(__dirname, 'public/assets/apps');
const CHUNKS_TEMP_DIR = '/tmp/mvm_making_chunks';
const ANDROID_PACKAGER_SCRIPT = path.resolve(__dirname, 'scripts/html_to_android_zip.py');

function purgeCorruptUploadFiles() {
  const targets: Array<{ dir: string; minBytes: number }> = [
    { dir: UPLOADS_MAKING_DIR, minBytes: 128 },
    { dir: UPLOADS_PHOTOS_DIR, minBytes: 128 },
    { dir: UPLOADS_APPS_DIR, minBytes: 32 },
  ];
  for (const { dir, minBytes } of targets) {
    if (!fs.existsSync(dir)) continue;
    try {
      for (const entry of fs.readdirSync(dir)) {
        const full = path.join(dir, entry);
        try {
          const st = fs.statSync(full);
          if (st.isFile() && st.size < minBytes) {
            fs.unlinkSync(full);
            console.warn(`Purged corrupt upload stub (${st.size}B): ${full}`);
          }
        } catch {
          // ignore per-file error
        }
      }
    } catch {
      // ignore readdir error
    }
  }
}

function ensureAppDirectories() {
  fs.mkdirSync(UPLOADS_APPS_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_MAKING_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_PHOTOS_DIR, { recursive: true });
  fs.mkdirSync(DEFAULT_APPS_DIR, { recursive: true });
  fs.mkdirSync(CHUNKS_TEMP_DIR, { recursive: true });
}

function sanitizeUploadFilename(raw: string, expectedExt: string): string {
  const base = path.basename(raw || 'student_app', path.extname(raw || '')).replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanBase = base.slice(0, 48) || 'student_app';
  return `${cleanBase}_${Date.now().toString(36)}${expectedExt}`;
}

function resolveConfinedPath(baseDir: string, unsafeSegment: string): string | null {
  const cleaned = path.basename(unsafeSegment).replace(/[^a-zA-Z0-9_.-]/g, '');
  if (!cleaned) return null;
  const resolved = path.resolve(baseDir, cleaned);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

async function packageHtmlToAndroidZip(
  htmlFilePath: string,
  zipOutPath: string,
  appLabel: string
): Promise<{ ok: boolean; permissions?: Record<string, boolean> }> {
  try {
    const { stdout } = await execFileAsync('python3', [
      ANDROID_PACKAGER_SCRIPT,
      htmlFilePath,
      zipOutPath,
      appLabel,
    ]);
    const parsed = JSON.parse((stdout || '{}').trim());
    return { ok: Boolean(parsed.ok), permissions: parsed.permissions };
  } catch (err) {
    console.warn('Android WebView packager warning:', err);
    return { ok: false };
  }
}

async function ensureDefaultBlinkwiseAndroidZip() {
  const srcHtml = path.resolve(__dirname, 'public/assets/aistudio/EyeShield_Final_2cca68c6.html');
  const destZip = path.resolve(DEFAULT_APPS_DIR, 'EyeShield_AndroidStudio_Project.zip');
  if (fs.existsSync(srcHtml) && !fs.existsSync(destZip)) {
    await packageHtmlToAndroidZip(srcHtml, destZip, 'EyeShield');
  }
}

type MediaFolder = 'making' | 'photos' | 'apps';
const MEDIA_CHUNK_RAW_BYTES = 450 * 1024; // ~600 KB base64 per doc (well under 1MB Firestore limit)
const MAX_MEDIA_CHUNKS = 55; // ~24.7 MB max persisted binary asset
let cachedServerFirestore: Firestore | null | undefined;
const inflightMediaRestores = new Map<string, Promise<boolean>>();
const missingMediaCache = new Map<string, number>();

function getServerFirestore(): Firestore | null {
  if (cachedServerFirestore !== undefined) return cachedServerFirestore;
  try {
    if (!fs.existsSync(FIREBASE_CONFIG_PATH)) {
      cachedServerFirestore = null;
      return null;
    }
    const rawConfig = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf-8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
      apiKey?: string;
      appId?: string;
      authDomain?: string;
      storageBucket?: string;
      messagingSenderId?: string;
    };
    if (!rawConfig.projectId || !rawConfig.firestoreDatabaseId || !rawConfig.apiKey) {
      cachedServerFirestore = null;
      return null;
    }
    const app = getApps().length > 0 ? getApp() : initializeApp(rawConfig);
    cachedServerFirestore = getFirestore(app, rawConfig.firestoreDatabaseId);
    return cachedServerFirestore;
  } catch (err) {
    console.warn('Could not initialize server Firestore media client:', err);
    cachedServerFirestore = null;
    return null;
  }
}

function toMediaFileKey(folder: MediaFolder, fileName: string): string {
  const safeName = path.basename(fileName).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  return `${folder}__${safeName}`;
}

function detectMediaMimeType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'text/html';
  if (lower.endsWith('.zip')) return 'application/zip';
  if (lower.endsWith('.apk')) return 'application/vnd.android.package-archive';
  return 'application/octet-stream';
}

function getMediaDirForFolder(folder: MediaFolder): string {
  if (folder === 'making') return UPLOADS_MAKING_DIR;
  if (folder === 'photos') return UPLOADS_PHOTOS_DIR;
  return UPLOADS_APPS_DIR;
}

function getMinValidBytesForFolder(folder: MediaFolder): number {
  return folder === 'apps' ? 32 : 128;
}

async function persistFileToFirestore(
  folder: MediaFolder,
  filePath: string,
  mimeType?: string
): Promise<boolean> {
  const dbClient = getServerFirestore();
  if (!dbClient || !fs.existsSync(filePath)) return false;

  const fileName = path.basename(filePath);
  const fileKey = toMediaFileKey(folder, fileName);
  const minBytes = getMinValidBytesForFolder(folder);
  missingMediaCache.delete(fileKey);

  try {
    const buffer = fs.readFileSync(filePath);
    if (buffer.length < minBytes || buffer.length > MEDIA_CHUNK_RAW_BYTES * MAX_MEDIA_CHUNKS) {
      console.warn(`Skipping Firestore media persistence for ${fileName}: size ${buffer.length} out of bounds.`);
      return false;
    }

    const totalChunks = Math.max(1, Math.ceil(buffer.length / MEDIA_CHUNK_RAW_BYTES));
    const resolvedMime = mimeType || detectMediaMimeType(fileName);
    const createdAt = new Date().toISOString();

    const writeChunk = async (chunkIndex: number) => {
      const start = chunkIndex * MEDIA_CHUNK_RAW_BYTES;
      const end = Math.min(buffer.length, start + MEDIA_CHUNK_RAW_BYTES);
      const dataBase64 = buffer.subarray(start, end).toString('base64');
      const chunkId = `${fileKey}__${chunkIndex}`;
      let lastErr: unknown = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          await setDoc(doc(dbClient, 'mediaChunks', chunkId), {
            fileKey,
            folder,
            fileName: fileName.slice(0, 180),
            mimeType: resolvedMime.slice(0, 100),
            chunkIndex,
            totalChunks,
            byteSize: buffer.length,
            dataBase64,
            createdAt,
          });
          return;
        } catch (err) {
          lastErr = err;
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, 150 * attempt));
          }
        }
      }
      throw lastErr;
    };

    const batchSize = 4;
    for (let i = 0; i < totalChunks; i += batchSize) {
      const batch: Promise<void>[] = [];
      for (let j = i; j < Math.min(totalChunks, i + batchSize); j++) {
        batch.push(writeChunk(j));
      }
      await Promise.all(batch);
    }

    // Verify chunk 0 readback so we guarantee durable persistence
    const verifySnap = await getDoc(doc(dbClient, 'mediaChunks', `${fileKey}__0`));
    if (!verifySnap.exists()) {
      console.warn(`Firestore readback verification failed for ${fileName}`);
      return false;
    }
    const vd = verifySnap.data() as { totalChunks?: number; byteSize?: number };
    if (Number(vd.totalChunks) !== totalChunks || Number(vd.byteSize) !== buffer.length) {
      console.warn(`Firestore readback metadata mismatch for ${fileName}`);
      return false;
    }

    return true;
  } catch (err) {
    console.warn(`Firestore media backup warning (${fileName}):`, err instanceof Error ? err.message : err);
    return false;
  }
}

async function restoreFileFromFirestore(
  folder: MediaFolder,
  fileName: string,
  destPath: string
): Promise<boolean> {
  const minBytes = getMinValidBytesForFolder(folder);
  if (fs.existsSync(destPath)) {
    try {
      if (fs.statSync(destPath).size >= minBytes) {
        return true;
      }
      fs.unlinkSync(destPath);
    } catch {
      // fall through to Firestore restore
    }
  }

  const fileKey = toMediaFileKey(folder, fileName);
  const cachedMissingUntil = missingMediaCache.get(fileKey) || 0;
  if (cachedMissingUntil > Date.now()) {
    return false;
  }

  const existingPromise = inflightMediaRestores.get(fileKey);
  if (existingPromise) {
    return existingPromise;
  }

  const task = (async () => {
    const dbClient = getServerFirestore();
    if (!dbClient) return false;

    try {
      const snap0 = await getDoc(doc(dbClient, 'mediaChunks', `${fileKey}__0`));
      if (!snap0.exists()) {
        missingMediaCache.set(fileKey, Date.now() + 3_000);
        return false;
      }

      const d0 = snap0.data() as { totalChunks?: number; dataBase64?: string };
      const totalChunks = Math.max(1, Math.min(MAX_MEDIA_CHUNKS, Number(d0.totalChunks) || 1));
      const chunkBuffers: Buffer[] = new Array<Buffer>(totalChunks);
      chunkBuffers[0] = Buffer.from(d0.dataBase64 || '', 'base64');

      if (totalChunks > 1) {
        const rest = await Promise.all(
          Array.from({ length: totalChunks - 1 }, async (_, offset) => {
            const idx = offset + 1;
            const snap = await getDoc(doc(dbClient, 'mediaChunks', `${fileKey}__${idx}`));
            if (!snap.exists()) {
              throw new Error(`Missing chunk ${idx}`);
            }
            const d = snap.data() as { dataBase64?: string };
            return { idx, buf: Buffer.from(d.dataBase64 || '', 'base64') };
          })
        );
        for (const item of rest) {
          chunkBuffers[item.idx] = item.buf;
        }
      }

      const fullBuffer = Buffer.concat(chunkBuffers);
      if (fullBuffer.length < minBytes) return false;

      ensureAppDirectories();
      const tmpDest = `${destPath}.tmp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      fs.writeFileSync(tmpDest, fullBuffer);
      fs.renameSync(tmpDest, destPath);
      missingMediaCache.delete(fileKey);
      return true;
    } catch {
      return false;
    } finally {
      inflightMediaRestores.delete(fileKey);
    }
  })();

  inflightMediaRestores.set(fileKey, task);
  return task;
}

function parseUploadMediaPath(rawUrl: string): { folder: MediaFolder; fileName: string; confined: string } | null {
  const cleanPath = rawUrl.split('?')[0].trim();
  const match = cleanPath.match(/^\/uploads\/(making|photos|apps)\/([^/]+)$/);
  if (!match) return null;
  const folder = match[1] as MediaFolder;
  const confined = resolveConfinedPath(getMediaDirForFolder(folder), match[2]);
  if (!confined) return null;
  return { folder, fileName: path.basename(confined), confined };
}

async function prewarmExhibitionMediaFromFirestore(): Promise<void> {
  const dbClient = getServerFirestore();
  if (!dbClient) return;
  try {
    const urls = new Set<string>();
    const [teamsSnap, settingsSnap] = await Promise.all([
      getDocs(collection(dbClient, 'teams')),
      getDoc(doc(dbClient, 'exhibition', 'settings')),
    ]);

    teamsSnap.forEach((d) => {
      const t = d.data() as {
        imageUrl?: string;
        makingMediaUrl?: string;
        demoHtmlUrl?: string;
        demoApkUrl?: string;
        demoAndroidZipUrl?: string;
        members?: Array<{ photoUrl?: string }>;
      };
      for (const u of [t.makingMediaUrl, t.imageUrl, t.demoHtmlUrl, t.demoApkUrl, t.demoAndroidZipUrl]) {
        if (typeof u === 'string' && u.startsWith('/uploads/')) urls.add(u);
      }
      if (Array.isArray(t.members)) {
        for (const m of t.members) {
          if (typeof m?.photoUrl === 'string' && m.photoUrl.startsWith('/uploads/')) {
            urls.add(m.photoUrl);
          }
        }
      }
    });

    if (settingsSnap.exists()) {
      const s = settingsSnap.data() as { heroBannerUrl?: string };
      if (typeof s.heroBannerUrl === 'string' && s.heroBannerUrl.startsWith('/uploads/')) {
        urls.add(s.heroBannerUrl);
      }
    }

    const targets = Array.from(urls)
      .map((u) => parseUploadMediaPath(u))
      .filter((x): x is { folder: MediaFolder; fileName: string; confined: string } => Boolean(x));

    let restoredCount = 0;
    const concurrency = 3;
    for (let i = 0; i < targets.length; i += concurrency) {
      const slice = targets.slice(i, i + concurrency);
      const results = await Promise.all(
        slice.map((item) => restoreFileFromFirestore(item.folder, item.fileName, item.confined))
      );
      restoredCount += results.filter(Boolean).length;
    }
    if (targets.length > 0) {
      console.log(`Exhibition media pre-warm complete: ${restoredCount}/${targets.length} upload(s) ready on disk.`);
    }
  } catch (err) {
    console.warn('Media pre-warm notice:', err instanceof Error ? err.message : err);
  }
}

async function startServer() {
  ensureAppDirectories();
  purgeCorruptUploadFiles();
  await ensureDefaultBlinkwiseAndroidZip();

  const app = express();
  app.use(express.json({ limit: '160mb' }));

  const applyMediaHeaders = (res: express.Response, filePath: string, isImmutable: boolean) => {
    const lower = filePath.toLowerCase();
    if (lower.endsWith('.apk')) {
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    } else if (lower.endsWith('.mp4')) {
      res.setHeader('Content-Type', 'video/mp4');
    } else if (lower.endsWith('.webm')) {
      res.setHeader('Content-Type', 'video/webm');
    } else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
      res.setHeader('Content-Type', 'image/jpeg');
    } else if (lower.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png');
    } else if (lower.endsWith('.webp')) {
      res.setHeader('Content-Type', 'image/webp');
    } else if (lower.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
    }
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader(
      'Cache-Control',
      isImmutable ? 'public, max-age=31536000, immutable' : 'public, max-age=86400'
    );
  };

  // Guard static /uploads against corrupt <minBytes stubs so missing/corrupt files seamlessly restore from Firestore
  app.use('/uploads/:folder/:filename', (req, _res, next) => {
    const rawFolder = req.params.folder;
    if (rawFolder === 'making' || rawFolder === 'photos' || rawFolder === 'apps') {
      const confined = resolveConfinedPath(getMediaDirForFolder(rawFolder), req.params.filename || '');
      if (confined && fs.existsSync(confined)) {
        try {
          if (fs.statSync(confined).size < getMinValidBytesForFolder(rawFolder)) {
            fs.unlinkSync(confined);
          }
        } catch {
          // ignore
        }
      }
    }
    next();
  });

  // Serve cached local /uploads immediately; lazily restore from Firestore mediaChunks on miss; crisp 404 (never HTML fallback!)
  app.use('/uploads', express.static(path.resolve(__dirname, 'public/uploads'), {
    maxAge: '365d',
    immutable: true,
    setHeaders: (res, filePath) => applyMediaHeaders(res, filePath, true),
  }));

  app.get('/uploads/:folder/:filename', async (req, res) => {
    const rawFolder = req.params.folder;
    if (rawFolder !== 'making' && rawFolder !== 'photos' && rawFolder !== 'apps') {
      return res.status(404).end();
    }
    const baseDir = getMediaDirForFolder(rawFolder);
    const confined = resolveConfinedPath(baseDir, req.params.filename || '');
    if (!confined) {
      return res.status(404).end();
    }
    const safeName = path.basename(confined);
    const restored = await restoreFileFromFirestore(rawFolder, safeName, confined);
    if (!restored || !fs.existsSync(confined)) {
      return res.status(404).type('text/plain').send('Media not found');
    }
    applyMediaHeaders(res, confined, true);
    return res.sendFile(confined);
  });

  app.use('/uploads', (_req, res) => {
    res.status(404).end();
  });

  // Admin Media Health & Persistence Check
  app.post('/api/media/check', async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role === 'ppt_viewer') {
        return res.status(403).json({ ok: false, error: 'Admin authentication required.' });
      }

      const rawUrls = Array.isArray((req.body as { urls?: unknown })?.urls)
        ? ((req.body as { urls: unknown[] }).urls.filter((u): u is string => typeof u === 'string' && u.trim().length > 0).slice(0, 40))
        : [];

      const dbClient = getServerFirestore();
      const publicRoot = path.resolve(__dirname, 'public');
      const results: Record<string, { ok: boolean; source: 'disk' | 'firebase' | 'static' | 'missing'; bytes?: number }> = {};

      await Promise.all(
        rawUrls.map(async (url) => {
          const trimmed = url.trim();
          if (trimmed.startsWith('data:image/')) {
            results[url] = { ok: trimmed.length > 64, source: trimmed.length > 64 ? 'firebase' : 'missing' };
            return;
          }
          if (trimmed.startsWith('/assets/')) {
            const cleanRel = trimmed.split('?')[0].replace(/^\/+/, '');
            const candidate = path.resolve(publicRoot, cleanRel);
            if (candidate.startsWith(publicRoot + path.sep) && fs.existsSync(candidate)) {
              const sz = fs.statSync(candidate).size;
              results[url] = sz >= 32 ? { ok: true, source: 'static', bytes: sz } : { ok: false, source: 'missing' };
            } else {
              results[url] = { ok: false, source: 'missing' };
            }
            return;
          }
          const parsed = parseUploadMediaPath(trimmed);
          if (!parsed) {
            results[url] = { ok: false, source: 'missing' };
            return;
          }
          const minBytes = getMinValidBytesForFolder(parsed.folder);
          if (fs.existsSync(parsed.confined)) {
            const sz = fs.statSync(parsed.confined).size;
            if (sz >= minBytes) {
              // Confirm if Firebase backup doc 0 also exists so Admin sees durable cloud badge
              let cloudBacked = false;
              if (dbClient) {
                try {
                  const snap0 = await getDoc(doc(dbClient, 'mediaChunks', `${toMediaFileKey(parsed.folder, parsed.fileName)}__0`));
                  cloudBacked = snap0.exists();
                } catch {
                  // ignore lookup error
                }
              }
              results[url] = { ok: true, source: cloudBacked ? 'firebase' : 'disk', bytes: sz };
              return;
            }
          }
          if (dbClient) {
            try {
              const snap0 = await getDoc(doc(dbClient, 'mediaChunks', `${toMediaFileKey(parsed.folder, parsed.fileName)}__0`));
              if (snap0.exists()) {
                const d0 = snap0.data() as { byteSize?: number };
                results[url] = { ok: true, source: 'firebase', bytes: Number(d0.byteSize) || undefined };
                return;
              }
            } catch {
              // ignore lookup error
            }
          }
          results[url] = { ok: false, source: 'missing' };
        })
      );

      return res.json({ ok: true, results });
    } catch (err) {
      console.error('Media check error:', err);
      return res.status(500).json({ ok: false, error: 'Failed to inspect media status.' });
    }
  });

  app.use('/assets', express.static(path.resolve(__dirname, 'public/assets'), {
    maxAge: '1d',
    setHeaders: (res, filePath) => applyMediaHeaders(res, filePath, false),
  }));

  app.use('/assets', (_req, res) => {
    res.status(404).end();
  });

  // Sync admin & sub-admin accounts with Firestore on startup
  await syncAllAccountsFromRemote();
  if (cachedAdminStore.accounts.primary) {
    void syncRemoteAdminDoc(cachedAdminStore.accounts.primary);
  }

  // 1. Admin & Sub-Admin Login (Strict ID + Password, No Email)
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { adminId, password } = req.body as { adminId?: string; password?: string };
      const cleanId = (adminId || '').trim();
      const rawPassword = password || '';

      if (!cleanId || !rawPassword) {
        return res.status(400).json({ ok: false, error: 'Please enter both Admin ID and Password.' });
      }

      await syncAllAccountsFromRemote();

      const matchedAccount = Object.values(cachedAdminStore.accounts).find(
        (acc) => acc.adminId.toLowerCase() === cleanId.toLowerCase()
      );

      if (!matchedAccount) {
        return res.status(401).json({ ok: false, error: 'Invalid Admin ID or Password.' });
      }
      if (matchedAccount.status === 'disabled') {
        return res.status(403).json({ ok: false, error: 'This Sub-Admin account has been paused by Main Admin.' });
      }

      const incomingHash = hashPassword(rawPassword, matchedAccount.salt);
      const hashMatches = crypto.timingSafeEqual(
        Buffer.from(incomingHash, 'hex'),
        Buffer.from(matchedAccount.passwordHash, 'hex')
      );

      if (!hashMatches) {
        return res.status(401).json({ ok: false, error: 'Invalid Admin ID or Password.' });
      }

      const token = signAdminSessionToken(matchedAccount, cachedAdminStore.sessionSecret);
      return res.json({
        ok: true,
        token,
        adminId: matchedAccount.adminId,
        displayName: matchedAccount.displayName,
        role: matchedAccount.role,
      });
    } catch (error) {
      console.error('Admin login error:', error);
      return res.status(500).json({ ok: false, error: 'Unable to verify admin credentials.' });
    }
  });

  // 2. Verify Current Session
  app.get('/api/admin/session', async (req, res) => {
    await syncAllAccountsFromRemote();
    const token = extractBearerToken(req);
    const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
    if (!check.valid) {
      return res.status(401).json({ ok: false });
    }
    return res.json({
      ok: true,
      adminId: check.adminId,
      displayName: check.displayName,
      role: check.role,
    });
  });

  // 3. Change Own Admin ID & Password
  app.post('/api/admin/change-credentials', async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || !check.docKey) {
        return res.status(401).json({ ok: false, error: 'Session expired. Please sign in again.' });
      }

      const currentAccount = cachedAdminStore.accounts[check.docKey];
      if (!currentAccount) {
        return res.status(404).json({ ok: false, error: 'Account record not found.' });
      }

      const { currentPassword, newAdminId, newPassword } = req.body as {
        currentPassword?: string;
        newAdminId?: string;
        newPassword?: string;
      };

      const cleanNewId = (newAdminId || '').trim();
      if (!currentPassword || !cleanNewId || !newPassword) {
        return res.status(400).json({ ok: false, error: 'All fields are required.' });
      }
      if (cleanNewId.length < 3 || cleanNewId.length > 64) {
        return res.status(400).json({ ok: false, error: 'New Admin ID must be 3–64 characters.' });
      }
      if (newPassword.length < 6 || newPassword.length > 64) {
        return res.status(400).json({ ok: false, error: 'New Password must be 6–64 characters.' });
      }

      const collision = Object.values(cachedAdminStore.accounts).find(
        (a) => a.docKey !== currentAccount.docKey && a.adminId.toLowerCase() === cleanNewId.toLowerCase()
      );
      if (collision) {
        return res.status(409).json({ ok: false, error: `ID "${cleanNewId}" is already assigned to another admin.` });
      }

      const currentHash = hashPassword(currentPassword, currentAccount.salt);
      const validCurrent = crypto.timingSafeEqual(
        Buffer.from(currentHash, 'hex'),
        Buffer.from(currentAccount.passwordHash, 'hex')
      );
      if (!validCurrent) {
        return res.status(403).json({ ok: false, error: 'Current password is incorrect.' });
      }

      const nextSalt = crypto.randomBytes(16).toString('hex');
      const nextAccount: StoredAdminAccount = {
        ...currentAccount,
        adminId: cleanNewId,
        salt: nextSalt,
        passwordHash: hashPassword(newPassword, nextSalt),
        updatedAt: new Date().toISOString(),
      };

      const nextStore: StoredAdminStore = {
        ...cachedAdminStore,
        accounts: {
          ...cachedAdminStore.accounts,
          [currentAccount.docKey]: nextAccount,
        },
      };

      saveLocalAdminStore(nextStore);
      await syncRemoteAdminDoc(nextAccount);

      const nextToken = signAdminSessionToken(nextAccount, nextStore.sessionSecret);
      return res.json({
        ok: true,
        token: nextToken,
        adminId: nextAccount.adminId,
        displayName: nextAccount.displayName,
        role: nextAccount.role,
      });
    } catch (error) {
      console.error('Change credentials error:', error);
      return res.status(500).json({ ok: false, error: 'Failed to update admin credentials.' });
    }
  });

  // 4. Main Admin Only: List All Admin & Sub-Admin Accounts
  app.get('/api/admin/accounts', async (req, res) => {
    const token = extractBearerToken(req);
    const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
    if (!check.valid || check.role !== 'main_admin') {
      return res.status(403).json({ ok: false, error: 'Only Main Admin (Sai Roshan.P) can view team access accounts.' });
    }
    await syncAllAccountsFromRemote();
    const list = Object.values(cachedAdminStore.accounts).map(sanitizeAccount);
    return res.json({ ok: true, accounts: list });
  });

  // 5. Main Admin Only: Create Sub-Admin / PPT Viewer Account
  app.post('/api/admin/accounts', async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role !== 'main_admin') {
        return res.status(403).json({ ok: false, error: 'Only Main Admin can create Sub-Admin accounts.' });
      }

      const { adminId, displayName, password, role } = req.body as {
        adminId?: string;
        displayName?: string;
        password?: string;
        role?: AdminRole;
      };

      const cleanId = (adminId || '').trim();
      const cleanName = (displayName || cleanId).trim().slice(0, 100);
      const assignedRole: AdminRole =
        role === 'ppt_viewer' || role === 'sub_admin' || role === 'main_admin' ? role : 'sub_admin';

      if (cleanId.length < 3 || cleanId.length > 64) {
        return res.status(400).json({ ok: false, error: 'Sub-Admin ID must be 3–64 characters.' });
      }
      if (!password || password.length < 6 || password.length > 64) {
        return res.status(400).json({ ok: false, error: 'Password must be 6–64 characters.' });
      }

      const duplicate = Object.values(cachedAdminStore.accounts).find(
        (a) => a.adminId.toLowerCase() === cleanId.toLowerCase()
      );
      if (duplicate) {
        return res.status(409).json({ ok: false, error: `ID "${cleanId}" already exists.` });
      }

      const docKey = toSafeDocKey(cleanId);
      const salt = crypto.randomBytes(16).toString('hex');
      const newAcc: StoredAdminAccount = {
        docKey,
        adminId: cleanId,
        displayName: cleanName || cleanId,
        role: assignedRole,
        status: 'active',
        createdBy: check.adminId || DEFAULT_ADMIN_ID,
        salt,
        passwordHash: hashPassword(password, salt),
        updatedAt: new Date().toISOString(),
      };

      const nextAccounts = {
        ...cachedAdminStore.accounts,
        [docKey]: newAcc,
      };
      saveLocalAdminStore({ ...cachedAdminStore, accounts: nextAccounts });
      await syncRemoteAdminDoc(newAcc);
      await syncRemoteAdminIndex(nextAccounts);

      return res.json({ ok: true, account: sanitizeAccount(newAcc) });
    } catch (error) {
      console.error('Create sub-admin error:', error);
      return res.status(500).json({ ok: false, error: 'Could not create Sub-Admin account.' });
    }
  });

  // 6. Main Admin Only: Update Sub-Admin Role / Status / Password
  app.patch('/api/admin/accounts/:docKey', async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role !== 'main_admin') {
        return res.status(403).json({ ok: false, error: 'Only Main Admin can assign or modify roles.' });
      }

      const { docKey } = req.params;
      const existingAcc = cachedAdminStore.accounts[docKey];
      if (!existingAcc) {
        return res.status(404).json({ ok: false, error: 'Account not found.' });
      }

      const { role, status, displayName, newPassword } = req.body as {
        role?: AdminRole;
        status?: 'active' | 'disabled';
        displayName?: string;
        newPassword?: string;
      };

      if (docKey === 'primary' && (role && role !== 'main_admin')) {
        return res.status(400).json({ ok: false, error: 'Primary Main Admin role cannot be downgraded.' });
      }
      if (docKey === 'primary' && status === 'disabled') {
        return res.status(400).json({ ok: false, error: 'Primary Main Admin account cannot be disabled.' });
      }

      let salt = existingAcc.salt;
      let passwordHash = existingAcc.passwordHash;
      if (newPassword && newPassword.trim().length >= 6) {
        salt = crypto.randomBytes(16).toString('hex');
        passwordHash = hashPassword(newPassword.trim(), salt);
      }

      const updated: StoredAdminAccount = {
        ...existingAcc,
        role: docKey === 'primary' ? 'main_admin' : role || existingAcc.role,
        status: docKey === 'primary' ? 'active' : status || existingAcc.status,
        displayName: displayName ? displayName.trim().slice(0, 100) : existingAcc.displayName,
        salt,
        passwordHash,
        updatedAt: new Date().toISOString(),
      };

      const nextAccounts = {
        ...cachedAdminStore.accounts,
        [docKey]: updated,
      };
      saveLocalAdminStore({ ...cachedAdminStore, accounts: nextAccounts });
      await syncRemoteAdminDoc(updated);

      return res.json({ ok: true, account: sanitizeAccount(updated) });
    } catch (error) {
      console.error('Update sub-admin error:', error);
      return res.status(500).json({ ok: false, error: 'Could not update account role.' });
    }
  });

  // 7. Main Admin Only: Delete Sub-Admin Account
  app.delete('/api/admin/accounts/:docKey', async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role !== 'main_admin') {
        return res.status(403).json({ ok: false, error: 'Only Main Admin can remove Sub-Admin accounts.' });
      }

      const { docKey } = req.params;
      if (docKey === 'primary' || docKey === 'index') {
        return res.status(400).json({ ok: false, error: 'Primary Main Admin cannot be removed.' });
      }

      const nextAccounts = { ...cachedAdminStore.accounts };
      delete nextAccounts[docKey];
      saveLocalAdminStore({ ...cachedAdminStore, accounts: nextAccounts });
      await deleteRemoteAdminDoc(docKey);
      await syncRemoteAdminIndex(nextAccounts);

      return res.json({ ok: true });
    } catch (error) {
      console.error('Delete sub-admin error:', error);
      return res.status(500).json({ ok: false, error: 'Failed to remove Sub-Admin account.' });
    }
  });

  // 7b. Upload & Package Interactive Student App (.html -> HTML + Android Studio WebView ZIP, or direct .apk installer)
  app.post('/api/projects/upload-app', async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role === 'ppt_viewer') {
        return res.status(403).json({ ok: false, error: 'Admin or Sub-Admin authentication required to upload project apps.' });
      }

      const { teamName, fileName, fileBase64, kind } = req.body as {
        teamId?: string;
        teamName?: string;
        fileName?: string;
        fileBase64?: string;
        kind?: 'html' | 'apk';
      };

      if (!fileName || !fileBase64) {
        return res.status(400).json({ ok: false, error: 'Missing file name or file data.' });
      }

      const ext = path.extname(fileName).toLowerCase();
      const detectedKind: 'html' | 'apk' =
        kind === 'apk' || ext === '.apk' ? 'apk' : 'html';

      if (detectedKind === 'html' && ext !== '.html' && ext !== '.htm') {
        return res.status(400).json({ ok: false, error: 'Please upload a valid .html or .htm file.' });
      }
      if (detectedKind === 'apk' && ext !== '.apk') {
        return res.status(400).json({ ok: false, error: 'Please upload a valid .apk file.' });
      }

      const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',').pop() || '' : fileBase64;
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.length === 0 || buffer.length > 18 * 1024 * 1024) {
        return res.status(400).json({ ok: false, error: 'File must be between 1 byte and 18 MB.' });
      }

      ensureAppDirectories();

      if (detectedKind === 'apk') {
        // Verify authentic Android APK ZIP header (PK\x03\x04)
        if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
          return res.status(400).json({ ok: false, error: 'Uploaded APK appears invalid or corrupted (missing ZIP/APK signature).' });
        }
        const safeApkName = sanitizeUploadFilename(fileName, '.apk');
        const destPath = path.join(UPLOADS_APPS_DIR, safeApkName);
        fs.writeFileSync(destPath, buffer);
        const apkPersisted = await persistFileToFirestore('apps', destPath, 'application/vnd.android.package-archive');
        if (!apkPersisted) {
          return res.status(500).json({ ok: false, error: 'Failed to permanently store APK in Firebase cloud database. Please retry.' });
        }
        return res.json({
          ok: true,
          kind: 'apk',
          persisted: true,
          fileUrl: `/uploads/apps/${safeApkName}`,
          fileName: path.basename(fileName),
        });
      }

      // HTML upload: save standalone HTML & build ready-to-compile Android Studio WebView ZIP
      const safeHtmlName = sanitizeUploadFilename(fileName, '.html');
      const htmlDestPath = path.join(UPLOADS_APPS_DIR, safeHtmlName);
      fs.writeFileSync(htmlDestPath, buffer);
      const htmlPersisted = await persistFileToFirestore('apps', htmlDestPath, 'text/html');
      if (!htmlPersisted) {
        return res.status(500).json({ ok: false, error: 'Failed to permanently store HTML app in Firebase cloud database. Please retry.' });
      }

      const zipName = safeHtmlName.replace(/\.html?$/i, '_AndroidStudio.zip');
      const zipDestPath = path.join(UPLOADS_APPS_DIR, zipName);
      const packRes = await packageHtmlToAndroidZip(
        htmlDestPath,
        zipDestPath,
        teamName || path.basename(fileName, ext)
      );
      let zipPersisted = false;
      if (packRes.ok && fs.existsSync(zipDestPath)) {
        zipPersisted = await persistFileToFirestore('apps', zipDestPath, 'application/zip');
      }

      return res.json({
        ok: true,
        kind: 'html',
        persisted: true,
        fileUrl: `/uploads/apps/${safeHtmlName}`,
        fileName: path.basename(fileName),
        androidZipUrl: packRes.ok && zipPersisted ? `/uploads/apps/${zipName}` : undefined,
        detectedPermissions: packRes.permissions || {},
      });
    } catch (error) {
      console.error('Upload project app error:', error);
      return res.status(500).json({ ok: false, error: 'Failed to store uploaded app file.' });
    }
  });

  // 7b-2. Upload & Optimize Student / Project / Hero Photo to /uploads/photos/*
  app.post('/api/projects/upload-photo', async (req, res) => {
    let tempInputPath = '';
    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role === 'ppt_viewer') {
        return res.status(403).json({
          ok: false,
          error: 'Admin or Sub-Admin authentication required to upload photos.',
        });
      }

      const { fileName, fileBase64, mimeType, prefix } = req.body as {
        fileName?: string;
        fileBase64?: string;
        mimeType?: string;
        prefix?: string;
      };

      if (!fileBase64) {
        return res.status(400).json({ ok: false, error: 'Missing image file payload.' });
      }

      const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',').pop() || '' : fileBase64;
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.length === 0 || buffer.length > 20 * 1024 * 1024) {
        return res.status(400).json({ ok: false, error: 'Photo must be between 1 byte and 20 MB.' });
      }

      ensureAppDirectories();
      const rawExt = path.extname(fileName || '').toLowerCase();
      const lowerMime = (mimeType || '').toLowerCase();
      const cleanPrefix = (prefix || 'photo').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'photo';

      const isJpegBytes = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
      const isPngBytes =
        buffer.length >= 4 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47;
      const isWebpBytes =
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP';

      const outName = `${cleanPrefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}.jpg`;
      const outPath = resolveConfinedPath(UPLOADS_PHOTOS_DIR, outName);
      if (!outPath) {
        return res.status(400).json({ ok: false, error: 'Invalid output photo path.' });
      }

      if (isJpegBytes && buffer.length <= 450 * 1024) {
        fs.writeFileSync(outPath, buffer);
        const persisted = await persistFileToFirestore('photos', outPath, 'image/jpeg');
        if (!persisted) {
          return res.status(500).json({ ok: false, error: 'Photo saved locally but cloud backup to Firebase failed. Please retry.' });
        }
        return res.json({ ok: true, persisted: true, photoUrl: `/uploads/photos/${outName}` });
      }

      // Normalize PNG / WebP / HEIC / oversized JPEG via FFmpeg to crisp fast-loading JPEG
      const inExt =
        rawExt && /^\.[a-z0-9]{2,5}$/.test(rawExt)
          ? rawExt
          : isPngBytes
            ? '.png'
            : isWebpBytes
              ? '.webp'
              : lowerMime.includes('heic') || lowerMime.includes('heif')
                ? '.heic'
                : '.jpg';
      tempInputPath = path.join('/tmp', `mvm_photo_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${inExt}`);
      fs.writeFileSync(tempInputPath, buffer);

      try {
        await execMediaCommand('ffmpeg', [
          '-nostdin',
          '-loglevel',
          'error',
          '-y',
          '-i',
          tempInputPath,
          '-vf',
          "scale='min(1400,iw)':'min(1400,ih)':force_original_aspect_ratio=decrease",
          '-q:v',
          '3',
          outPath,
        ], 90_000);
      } catch (ffmpegErr) {
        // Fallback: if standard JPEG/PNG/WebP failed ffmpeg (rare), save native buffer directly with matching ext
        if (isPngBytes || isWebpBytes || isJpegBytes) {
          const fallbackExt = isPngBytes ? '.png' : isWebpBytes ? '.webp' : '.jpg';
          const fallbackName = `${cleanPrefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}${fallbackExt}`;
          const fallbackPath = resolveConfinedPath(UPLOADS_PHOTOS_DIR, fallbackName);
          if (fallbackPath) {
            fs.writeFileSync(fallbackPath, buffer);
            const persisted = await persistFileToFirestore('photos', fallbackPath);
            if (!persisted) {
              return res.status(500).json({ ok: false, error: 'Photo saved locally but cloud backup to Firebase failed. Please retry.' });
            }
            return res.json({ ok: true, persisted: true, photoUrl: `/uploads/photos/${fallbackName}` });
          }
        }
        throw ffmpegErr;
      }

      if (!fs.existsSync(outPath) || fs.statSync(outPath).size < 128) {
        return res.status(400).json({ ok: false, error: 'Could not decode uploaded photo format.' });
      }

      const persisted = await persistFileToFirestore('photos', outPath, 'image/jpeg');
      if (!persisted) {
        return res.status(500).json({ ok: false, error: 'Photo saved locally but cloud backup to Firebase failed. Please retry.' });
      }
      return res.json({ ok: true, persisted: true, photoUrl: `/uploads/photos/${outName}` });
    } catch (error) {
      console.error('Upload photo error:', error);
      return res.status(500).json({
        ok: false,
        error: 'Failed to process uploaded photo. Please try a JPG, PNG, or WebP image.',
      });
    } finally {
      if (tempInputPath && fs.existsSync(tempInputPath)) {
        try {
          fs.unlinkSync(tempInputPath);
        } catch {
          // ignore
        }
      }
    }
  });

  // 7b-3. Chunked Raw Binary Upload for Large Phone Videos (bypasses Cloud Run 32MB HTTP request cap)
  app.post(
    '/api/uploads/making-chunk',
    express.raw({ type: '*/*', limit: '6mb' }),
    async (req, res) => {
      try {
        const token = extractBearerToken(req);
        const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
        if (!check.valid || check.role === 'ppt_viewer') {
          return res.status(403).json({
            ok: false,
            error: 'Admin or Sub-Admin authentication required.',
          });
        }

        const rawUploadId = String(req.headers['x-upload-id'] || req.query.uploadId || '').replace(/[^a-zA-Z0-9_-]/g, '');
        const chunkIndex = Number(req.headers['x-chunk-index'] ?? req.query.chunkIndex ?? -1);
        const totalChunks = Number(req.headers['x-total-chunks'] ?? req.query.totalChunks ?? 0);

        if (
          !rawUploadId ||
          rawUploadId.length < 6 ||
          !Number.isInteger(chunkIndex) ||
          chunkIndex < 0 ||
          totalChunks < 1 ||
          totalChunks > 450 ||
          chunkIndex >= totalChunks
        ) {
          return res.status(400).json({ ok: false, error: 'Invalid upload chunk metadata.' });
        }

        const chunkBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (chunkBuffer.length === 0 || chunkBuffer.length > 6 * 1024 * 1024) {
          return res.status(400).json({ ok: false, error: 'Chunk payload must be between 1 byte and 6 MB.' });
        }

        ensureAppDirectories();
        const uploadDir = resolveConfinedPath(CHUNKS_TEMP_DIR, rawUploadId);
        if (!uploadDir) {
          return res.status(400).json({ ok: false, error: 'Invalid upload directory.' });
        }
        fs.mkdirSync(uploadDir, { recursive: true });
        const partPath = resolveConfinedPath(uploadDir, `part_${String(chunkIndex).padStart(4, '0')}.bin`);
        if (!partPath) {
          return res.status(400).json({ ok: false, error: 'Invalid chunk path.' });
        }
        fs.writeFileSync(partPath, chunkBuffer);

        return res.json({ ok: true, uploadId: rawUploadId, chunkIndex });
      } catch (error) {
        console.error('Chunk upload error:', error);
        return res.status(500).json({ ok: false, error: 'Failed to store video upload chunk.' });
      }
    }
  );

  // 7c. Model Making Showcase Studio: Supports chunked uploadId OR base64; multi-tier FFmpeg MP4 Reel conversion
  app.post('/api/projects/upload-making', async (req, res) => {
    let tempInputPath = '';
    let chunkDirToClean = '';
    let outPath = '';
    let outputCompleted = false;

    const safeRemovePartialOut = () => {
      if (outPath && fs.existsSync(outPath)) {
        try {
          fs.unlinkSync(outPath);
        } catch {
          // ignore
        }
      }
    };

    const hasValidOut = () => Boolean(outPath && fs.existsSync(outPath) && fs.statSync(outPath).size >= 1000);

    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role === 'ppt_viewer') {
        return res.status(403).json({
          ok: false,
          error: 'Admin or Sub-Admin authentication required to upload model making media.',
        });
      }

      const { teamCode, fileName, mimeType, fileBase64, uploadId, totalChunks, trimStartSec, durationSec, caption } = req.body as {
        teamCode?: string;
        fileName?: string;
        mimeType?: string;
        fileBase64?: string;
        uploadId?: string;
        totalChunks?: number;
        trimStartSec?: number;
        durationSec?: number;
        caption?: string;
      };

      if (!fileName || (!fileBase64 && !uploadId)) {
        return res.status(400).json({ ok: false, error: 'Missing file name or media payload.' });
      }

      const ext = path.extname(fileName).toLowerCase();
      const lowerMime = (mimeType || '').toLowerCase();
      const imageExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.jfif', '.bmp', '.gif', '.heic', '.heif', '.avif']);
      const videoExts = new Set(['.mp4', '.mov', '.webm', '.m4v', '.avi', '.mkv', '.3gp', '.3g2', '.ts', '.mts', '.mpeg', '.mpg', '.wmv', '.flv', '.ogv']);
      const isImage = imageExts.has(ext) || lowerMime.startsWith('image/');
      const isVideo = videoExts.has(ext) || lowerMime.startsWith('video/');

      if (!isImage && !isVideo) {
        return res.status(400).json({
          ok: false,
          error: 'Unsupported format. Please upload a video (.mp4, .mov, .webm, .3gp) or photo (.jpg, .png, .webp).',
        });
      }

      ensureAppDirectories();
      const safeExt = ext && /^\.[a-z0-9]{2,5}$/.test(ext) ? ext : isImage ? '.jpg' : '.mp4';
      tempInputPath = path.join('/tmp', `mvm_making_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${safeExt}`);

      if (uploadId) {
        const cleanUploadId = String(uploadId).replace(/[^a-zA-Z0-9_-]/g, '');
        const uploadDir = resolveConfinedPath(CHUNKS_TEMP_DIR, cleanUploadId);
        if (!uploadDir || !fs.existsSync(uploadDir)) {
          return res.status(400).json({ ok: false, error: 'Uploaded video chunks expired or missing. Please re-upload.' });
        }
        chunkDirToClean = uploadDir;
        const expectedCount = Math.max(1, Math.min(450, Number(totalChunks) || 1));
        const fd = fs.openSync(tempInputPath, 'w');
        let totalWritten = 0;
        try {
          for (let i = 0; i < expectedCount; i++) {
            const partPath = resolveConfinedPath(uploadDir, `part_${String(i).padStart(4, '0')}.bin`);
            if (!partPath || !fs.existsSync(partPath)) {
              return res.status(400).json({ ok: false, error: `Missing chunk ${i + 1} of ${expectedCount}. Please retry.` });
            }
            const partBuf = fs.readFileSync(partPath);
            totalWritten += partBuf.length;
            if (totalWritten > 220 * 1024 * 1024) {
              return res.status(400).json({ ok: false, error: 'Media file exceeds 220 MB limit.' });
            }
            fs.writeSync(fd, partBuf);
          }
        } finally {
          fs.closeSync(fd);
        }
      } else if (fileBase64) {
        const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',').pop() || '' : fileBase64;
        const buffer = Buffer.from(cleanBase64, 'base64');
        if (buffer.length === 0 || buffer.length > 150 * 1024 * 1024) {
          return res.status(400).json({ ok: false, error: 'Media file must be under 150 MB.' });
        }
        fs.writeFileSync(tempInputPath, buffer);
      }

      if (!fs.existsSync(tempInputPath) || fs.statSync(tempInputPath).size < 64) {
        return res.status(400).json({ ok: false, error: 'Uploaded media file appears empty. Please select the file again.' });
      }

      const targetDur = Math.max(2, Math.min(30, Math.round(Number(durationSec) || 5)));
      const cleanCode = (teamCode || 'TEAM').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'TEAM';
      let finalOutName = `${cleanCode}_making_${targetDur}s_${Date.now().toString(36)}.mp4`;
      const initialOutPath = resolveConfinedPath(UPLOADS_MAKING_DIR, finalOutName);
      if (!initialOutPath) {
        return res.status(400).json({ ok: false, error: 'Invalid output video path.' });
      }
      outPath = initialOutPath;

      let startSec = Math.max(0, Math.min(600, Number(trimStartSec) || 0));

      if (isVideo) {
        try {
          const { stdout: probeOut } = await execMediaCommand(
            'ffprobe',
            [
              '-v',
              'error',
              '-show_entries',
              'format=duration',
              '-of',
              'default=noprint_wrappers=1:nokey=1',
              tempInputPath,
            ],
            20_000
          );
          const clipDur = parseFloat((probeOut || '').trim());
          if (Number.isFinite(clipDur) && clipDur > 0 && startSec >= clipDur - 0.5) {
            startSec = 0;
          }
        } catch {
          // Proceed cleanly if ffprobe cannot inspect container metadata
        }

        const runTier1 = async (seekSec: number) => {
          safeRemovePartialOut();
          await execMediaCommand('ffmpeg', [
            '-nostdin',
            '-loglevel',
            'error',
            '-y',
            ...(seekSec > 0 ? ['-ss', String(seekSec)] : []),
            '-i',
            tempInputPath,
            '-map',
            '0:v:0',
            '-t',
            String(targetDur),
            '-vf',
            'scale=960:540:force_original_aspect_ratio=decrease:flags=fast_bilinear,pad=960:540:trunc((ow-iw)/2):trunc((oh-ih)/2):color=0x031612,setsar=1,fps=24,format=yuv420p',
            '-c:v',
            'libx264',
            '-profile:v',
            'main',
            '-level',
            '4.0',
            '-preset',
            'fast',
            '-crf',
            '26',
            '-maxrate',
            '950k',
            '-bufsize',
            '1900k',
            '-g',
            '24',
            '-keyint_min',
            '24',
            '-pix_fmt',
            'yuv420p',
            '-an',
            '-movflags',
            '+faststart',
            outPath,
          ]);
        };

        // Tier 1: Compact lagless 960x540 H.264 Main@L4.0 faststart encode
        try {
          await runTier1(startSec);
          if (!hasValidOut() && startSec > 0) {
            await runTier1(0);
          }
        } catch (tier1Err) {
          console.warn('Video tier-1 transcode fallback triggered:', tier1Err instanceof Error ? tier1Err.message : tier1Err);
          if (startSec > 0) {
            try {
              await runTier1(0);
            } catch {
              // continue to tier 2
            }
          }
        }

        // Tier 2: Even-dimension scale + CFR resample (handles exotic SAR / VFR phone video)
        if (!hasValidOut()) {
          try {
            safeRemovePartialOut();
            await execMediaCommand('ffmpeg', [
              '-nostdin',
              '-loglevel',
              'error',
              '-y',
              '-i',
              tempInputPath,
              '-map',
              '0:v:0',
              '-t',
              String(targetDur),
              '-vf',
              "scale='trunc(iw*min(960/iw,540/ih)/2)*2':'trunc(ih*min(960/iw,540/ih)/2)*2',format=yuv420p",
              '-c:v',
              'libx264',
              '-profile:v',
              'main',
              '-level',
              '4.0',
              '-preset',
              'fast',
              '-crf',
              '27',
              '-maxrate',
              '950k',
              '-bufsize',
              '1900k',
              '-pix_fmt',
              'yuv420p',
              '-vsync',
              'cfr',
              '-r',
              '24',
              '-an',
              '-movflags',
              '+faststart',
              outPath,
            ]);
          } catch (tier2Err) {
            console.warn('Video tier-2 transcode fallback triggered:', tier2Err instanceof Error ? tier2Err.message : tier2Err);
          }
        }

        // Tier 3: Ultra-compatible recovery transcode ignoring stream corruption
        if (!hasValidOut()) {
          try {
            safeRemovePartialOut();
            await execMediaCommand('ffmpeg', [
              '-nostdin',
              '-loglevel',
              'error',
              '-err_detect',
              'ignore_err',
              '-y',
              '-i',
              tempInputPath,
              '-t',
              String(targetDur),
              '-vf',
              "scale='min(854,iw)':-2,format=yuv420p",
              '-c:v',
              'libx264',
              '-profile:v',
              'main',
              '-level',
              '4.0',
              '-preset',
              'veryfast',
              '-crf',
              '27',
              '-maxrate',
              '900k',
              '-bufsize',
              '1800k',
              '-pix_fmt',
              'yuv420p',
              '-vsync',
              'cfr',
              '-r',
              '24',
              '-an',
              '-movflags',
              '+faststart',
              outPath,
            ]);
          } catch (tier3Err) {
            console.warn('Video tier-3 transcode fallback triggered:', tier3Err instanceof Error ? tier3Err.message : tier3Err);
          }
        }

        // Tier 4: Stream copy remux or direct native browser MP4/WebM copy if transcoding fails
        if (!hasValidOut()) {
          try {
            safeRemovePartialOut();
            await execMediaCommand('ffmpeg', [
              '-nostdin',
              '-loglevel',
              'error',
              '-y',
              '-i',
              tempInputPath,
              '-map',
              '0:v:0',
              '-t',
              String(targetDur),
              '-c:v',
              'copy',
              '-an',
              '-movflags',
              '+faststart',
              outPath,
            ], 60_000);
          } catch {
            // Fall through to native container copy check below
          }
        }

        if (!hasValidOut() && (safeExt === '.mp4' || safeExt === '.m4v' || safeExt === '.webm') && fs.statSync(tempInputPath).size >= 1000) {
          safeRemovePartialOut();
          const nativeExt = safeExt === '.webm' ? '.webm' : '.mp4';
          finalOutName = `${cleanCode}_making_${targetDur}s_${Date.now().toString(36)}${nativeExt}`;
          const nativeOutPath = resolveConfinedPath(UPLOADS_MAKING_DIR, finalOutName);
          if (nativeOutPath) {
            outPath = nativeOutPath;
            fs.copyFileSync(tempInputPath, outPath);
          }
        }
      } else {
        const frameCount = targetDur * 24;
        try {
          safeRemovePartialOut();
          await execMediaCommand('ffmpeg', [
            '-nostdin',
            '-loglevel',
            'error',
            '-y',
            '-loop',
            '1',
            '-i',
            tempInputPath,
            '-t',
            String(targetDur),
            '-vf',
            `scale=1200:675:force_original_aspect_ratio=increase,crop=1200:675,zoompan=z='min(zoom+0.0014,1.15)':d=${frameCount}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=960x540:fps=24,format=yuv420p`,
            '-c:v',
            'libx264',
            '-profile:v',
            'main',
            '-level',
            '4.0',
            '-preset',
            'fast',
            '-crf',
            '26',
            '-maxrate',
            '900k',
            '-bufsize',
            '1800k',
            '-pix_fmt',
            'yuv420p',
            '-an',
            '-movflags',
            '+faststart',
            outPath,
          ]);
        } catch {
          safeRemovePartialOut();
          try {
            await execMediaCommand('ffmpeg', [
              '-nostdin',
              '-loglevel',
              'error',
              '-y',
              '-loop',
              '1',
              '-i',
              tempInputPath,
              '-t',
              String(targetDur),
              '-vf',
              'scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:trunc((ow-iw)/2):trunc((oh-ih)/2):color=0x031612,setsar=1,fps=24,format=yuv420p',
              '-c:v',
              'libx264',
              '-profile:v',
              'main',
              '-level',
              '4.0',
              '-preset',
              'fast',
              '-crf',
              '26',
              '-maxrate',
              '900k',
              '-bufsize',
              '1800k',
              '-pix_fmt',
              'yuv420p',
              '-an',
              '-movflags',
              '+faststart',
              outPath,
            ]);
          } catch {
            safeRemovePartialOut();
            await execMediaCommand('ffmpeg', [
              '-nostdin',
              '-loglevel',
              'error',
              '-y',
              '-loop',
              '1',
              '-i',
              tempInputPath,
              '-t',
              String(targetDur),
              '-vf',
              "scale='min(854,iw)':-2,fps=24,format=yuv420p",
              '-c:v',
              'libx264',
              '-profile:v',
              'main',
              '-level',
              '4.0',
              '-preset',
              'veryfast',
              '-crf',
              '27',
              '-maxrate',
              '900k',
              '-bufsize',
              '1800k',
              '-pix_fmt',
              'yuv420p',
              '-an',
              '-movflags',
              '+faststart',
              outPath,
            ]);
          }
        }
      }

      if (!hasValidOut()) {
        safeRemovePartialOut();
        return res.status(400).json({
          ok: false,
          error: 'Could not convert this video/photo into an MP4 reel. Try trimming from 0s or recording as MP4.',
        });
      }

      const persisted = await persistFileToFirestore('making', outPath, 'video/mp4');
      if (!persisted) {
        safeRemovePartialOut();
        return res.status(500).json({
          ok: false,
          error: 'Video converted cleanly, but permanent Firebase backup failed. Please try again.',
        });
      }
      outputCompleted = true;
      return res.json({
        ok: true,
        persisted: true,
        mediaUrl: `/uploads/making/${finalOutName}`,
        mediaType: 'video',
        sourceKind: isImage ? 'photo' : 'video',
        durationSec: targetDur,
        caption: (caption || (isImage ? `${targetDur}s Photo Motion Model Showcase` : `${targetDur}s Model Making Reel`)).slice(0, 200),
      });
    } catch (error) {
      console.error('Upload making media error:', error);
      return res.status(500).json({
        ok: false,
        error: 'Video conversion encountered a format error. Try setting Trim Start to 0s or uploading an MP4/MOV clip.',
      });
    } finally {
      if (!outputCompleted) {
        safeRemovePartialOut();
      }
      if (tempInputPath && fs.existsSync(tempInputPath)) {
        try {
          fs.unlinkSync(tempInputPath);
        } catch {
          // ignore cleanup failure
        }
      }
      if (chunkDirToClean && fs.existsSync(chunkDirToClean)) {
        try {
          fs.rmSync(chunkDirToClean, { recursive: true, force: true });
        } catch {
          // ignore cleanup failure
        }
      }
    }
  });

  // 7d. Google Gemini AI Capabilities & Status (No secret exposure)
  app.get('/api/ai/status', (_req, res) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    return res.json({
      ok: true,
      geminiConfigured,
      webSearchEnabled: true,
      primaryModel: 'gemini-4-hydrogen',
      videoSynthesisReady: true,
    });
  });

  function formatGeminiError(error: unknown): string {
    const raw = error instanceof Error ? error.message : String(error || 'Gemini service error.');
    if (raw.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as { error?: { message?: string; code?: number } };
        if (parsed?.error?.message) {
          return parsed.error.message;
        }
      } catch {
        // fall through
      }
    }
    return raw;
  }

  function isTransientGeminiError(err: unknown): boolean {
    const status = (err as { status?: number; code?: number } | null)?.status ??
      (err as { code?: number } | null)?.code;
    if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
      return true;
    }
    const msg = err instanceof Error ? err.message : String(err || '');
    return /503|502|504|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|timeout|timed out|deadline|overloaded|try again later|ECONNRESET|ETIMEDOUT|fetch failed|socket hang up/i.test(
      msg
    );
  }

  function safeParseGeminiJson<T = Record<string, unknown>>(rawText: string | undefined): T {
    const trimmed = (rawText ?? '{}').trim();
    const cleaned = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned || '{}') as T;
    } catch {
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      }
      throw new Error('AI returned malformed JSON.');
    }
  }

  function sleepMs(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  const geminiModelCooldownUntil = new Map<string, number>();

  function isModelCoolingDown(model: string): boolean {
    return (geminiModelCooldownUntil.get(model) ?? 0) > Date.now();
  }

  function markModelTransientIssue(model: string) {
    geminiModelCooldownUntil.set(model, Date.now() + 45_000);
  }

  function clearModelCooldown(model: string) {
    geminiModelCooldownUntil.delete(model);
  }

  async function generateGeminiWithFallback(
    ai: GoogleGenAI,
    baseRequest: {
      contents: unknown;
      systemInstruction?: string;
      responseMimeType?: string;
      responseSchema?: Record<string, unknown>;
    },
    options: {
      speedMode?: 'fast' | 'deep';
      preferHydrogen?: boolean;
    } = {}
  ) {
    const speedMode = options.speedMode === 'deep' ? 'deep' : 'fast';
    const hydrogenAttempt = {
      model: 'gemini-4-hydrogen',
      thinkingLevel: ThinkingLevel.LOW,
      timeoutMs: speedMode === 'deep' ? 12000 : 7500,
    };
    const liteAttempt = {
      model: 'gemini-3.1-flash-lite',
      thinkingLevel: ThinkingLevel.MINIMAL,
      timeoutMs: 7500,
    };

    const liteCooling = isModelCoolingDown(liteAttempt.model);
    const hydrogenCooling = isModelCoolingDown(hydrogenAttempt.model);

    let startWithHydrogen = options.preferHydrogen !== false;
    if (startWithHydrogen && hydrogenCooling && !liteCooling) {
      startWithHydrogen = false;
    } else if (!startWithHydrogen && liteCooling && !hydrogenCooling) {
      startWithHydrogen = true;
    }

    const first = startWithHydrogen ? hydrogenAttempt : liteAttempt;
    const second = startWithHydrogen ? liteAttempt : hydrogenAttempt;

    const schedule = [
      { ...first, delayBeforeMs: 0 },
      { ...second, delayBeforeMs: 250 },
      { ...first, delayBeforeMs: 650 },
      { ...second, delayBeforeMs: 1100 },
    ];

    const overallDeadline = Date.now() + (speedMode === 'deep' ? 24000 : 20000);
    let lastError: unknown;
    const attemptTrace: string[] = [];

    for (let i = 0; i < schedule.length; i++) {
      const attempt = schedule[i];
      if (attempt.delayBeforeMs > 0) {
        const remainingBudget = overallDeadline - Date.now();
        if (remainingBudget < 4000) break;
        await sleepMs(Math.min(attempt.delayBeforeMs, remainingBudget - 3500));
      }

      let timerId: ReturnType<typeof setTimeout> | undefined;
      const started = Date.now();
      try {
        const configObj: Record<string, unknown> = {};
        if (attempt.thinkingLevel !== undefined) {
          configObj.thinkingConfig = { thinkingLevel: attempt.thinkingLevel };
        }
        if (baseRequest.systemInstruction) {
          configObj.systemInstruction = baseRequest.systemInstruction;
        }
        if (baseRequest.responseMimeType) {
          configObj.responseMimeType = baseRequest.responseMimeType;
        }
        if (baseRequest.responseSchema) {
          configObj.responseSchema = baseRequest.responseSchema;
        }

        const remainingMs = Math.max(4500, Math.min(attempt.timeoutMs, overallDeadline - Date.now()));
        const timeoutPromise = new Promise<never>((_, reject) => {
          timerId = setTimeout(
            () => reject(new Error(`Gemini timed out on ${attempt.model}`)),
            remainingMs
          );
        });

        const res = await Promise.race([
          ai.models.generateContent({
            model: attempt.model,
            contents: baseRequest.contents as never,
            config: configObj as never,
          }),
          timeoutPromise,
        ]);

        clearModelCooldown(attempt.model);
        return { response: res, modelUsed: attempt.model };
      } catch (err) {
        lastError = err;
        const msg = formatGeminiError(err);
        attemptTrace.push(`${attempt.model} (${Date.now() - started}ms): ${msg.slice(0, 120)}`);
        if (!isTransientGeminiError(err)) {
          throw Object.assign(new Error(msg), { retryable: false, httpStatus: 400, detail: attemptTrace.join(' | ') });
        }
        markModelTransientIssue(attempt.model);
        console.warn(`Gemini attempt ${i + 1}/${schedule.length} (${attempt.model}) transient issue:`, msg);
      } finally {
        if (timerId) clearTimeout(timerId);
      }
    }

    const finalMsg = formatGeminiError(lastError);
    throw Object.assign(
      new Error(
        /high demand|503|UNAVAILABLE|overloaded/i.test(finalMsg)
          ? 'Gemini servers are briefly busy. Please tap Retry in a second.'
          : finalMsg
      ),
      { retryable: true, httpStatus: 503, detail: attemptTrace.join(' | ') }
    );
  }

  function sendGeminiErrorResponse(res: express.Response, error: unknown, label: string) {
    console.error(`${label}:`, error);
    const errObj = error as { retryable?: boolean; httpStatus?: number; detail?: string };
    const retryable = Boolean(errObj?.retryable) || isTransientGeminiError(error);
    const status = errObj?.httpStatus === 503 || retryable ? 503 : 500;
    const msg = formatGeminiError(error);
    return res.status(status).json({
      ok: false,
      retryable,
      error: msg,
      ...(errObj?.detail ? { detail: errObj.detail } : {}),
    });
  }

  type GroundingSource = { title: string; url: string };
  type CopilotAttachment = { name: string; mimeType: string; dataBase64: string };

  async function runGeminiInternetGrounding(
    ai: GoogleGenAI,
    query: string
  ): Promise<{ summary: string; sources: GroundingSource[] }> {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => reject(new Error('Search grounding timeout')), 3400);
      });
      const resp = await Promise.race([
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: `Verify 3 short everyday facts relevant to: "${query}". Keep under 65 words in plain English.`,
          config: {
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          } as never,
        }),
        timeoutPromise,
      ]);

      const metadata = (resp as {
        candidates?: Array<{
          groundingMetadata?: {
            groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
          };
        }>;
      })?.candidates?.[0]?.groundingMetadata;

      const seen = new Set<string>();
      const sources: GroundingSource[] = [];
      for (const chunk of metadata?.groundingChunks || []) {
        const uri = chunk?.web?.uri;
        if (uri && !seen.has(uri)) {
          seen.add(uri);
          sources.push({
            title: chunk?.web?.title || uri,
            url: uri,
          });
        }
      }

      return {
        summary: (resp.text || '').trim(),
        sources: sources.slice(0, 4),
      };
    } catch {
      return { summary: '', sources: [] };
    } finally {
      if (timerId) clearTimeout(timerId);
    }
  }

  function isCasualGreetingOrChat(instruction: string): boolean {
    const cleaned = instruction.trim().toLowerCase().replace(/[!?.]+$/g, '');
    if (!cleaned) return false;
    return /^(hi+|hello+|hey+|hii+|helo+|yo+|namaste|good\s*(morning|afternoon|evening)|how are you|who are you|what can you do|help|test|ping)$/.test(
      cleaned
    );
  }

  function cleanDrawtextFileContent(raw: string): string {
    return (raw || '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function runGeminiSiteCopilot(body: {
    scope?: 'project' | 'website' | 'auto';
    speedMode?: 'fast' | 'deep';
    useInternet?: boolean;
    teamContext?: {
      number?: number;
      name?: string;
      code?: string;
      title?: string;
      subdomainId?: string;
      subdomainName?: string;
      members?: string;
      problem?: string;
      solution?: string;
      features?: string[];
      applications?: string;
      demoBadge?: string;
    };
    siteContext?: {
      appTitle?: string;
      classBadge?: string;
      heroEyebrow?: string;
      schoolName?: string;
      schoolLocation?: string;
      tagline?: string;
      heroSubtitle?: string;
      announcement?: string;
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
      isVotingOpen?: boolean;
      areResultsPublished?: boolean;
    };
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    message?: string;
    attachments?: CopilotAttachment[];
  }) {
    const userInstruction = (body.message || '').trim();
    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 4) : [];

    if (!userInstruction && attachments.length === 0) {
      throw new Error('Please write an instruction or attach a file for Gemini.');
    }

    const ai = getGeminiClient();

    // Fast path for greetings & conversational questions (~1-3 seconds, zero heavy JSON schema!)
    if (attachments.length === 0 && isCasualGreetingOrChat(userInstruction)) {
      const teamLabel = body.teamContext?.name ? `#${body.teamContext.number} ${body.teamContext.name}` : 'any Class 9-A project';
      const { response, modelUsed } = await generateGeminiWithFallback(
        ai,
        {
          contents: `You are Google Gemini inside Maharishi Vidya Mandir (Pondicherry) Class 9-A Project Day Studio (UN SDG 3).
The admin wrote: "${userInstruction}"
Current team: ${teamLabel}.
Reply like a friendly, helpful human teammate in 2 short sentences. Mention that you can quickly update project text, make banners or 5-second videos, or tweak the home page.`,
        },
        { speedMode: 'fast', preferHydrogen: true }
      );
      return {
        reply: (response.text || `Hi! I'm Gemini, ready to help upgrade ${teamLabel}, generate images & 5-second videos, or update the website.`).trim(),
        confirmationPrompt: '',
        scopeApplied: 'chat',
        shouldRegenerateBanner: false,
        shouldGenerateVideo: false,
        bannerVisualPrompt: '',
        videoCaption: '',
        modelUsed,
        groundingSources: [] as GroundingSource[],
      };
    }

    const useInternet = body.useInternet !== false;
    const requestedScope = body.scope || 'auto';
    const recentTurns = (body.history || [])
      .slice(-4)
      .map((h) => `${h.role === 'user' ? 'Admin' : 'Gemini'}: ${h.text}`)
      .join('\n');

    const wantsHtmlBuild = /\b(html|app|game|tool|simulation|widget|demo|interactive app|webpage|calculator|quiz)\b/i.test(
      userInstruction
    );
    const wantsBannerImage = /\b(image|banner|poster|art|illustration|visual|picture|thumbnail|cover)\b/i.test(
      userInstruction
    );
    const wantsVideoReel = /\b(video|reel|clip|mp4|motion|animation|5s|5 sec)\b/i.test(
      userInstruction
    );

    const siteLikelyRequested =
      requestedScope === 'website' ||
      (requestedScope === 'auto' &&
        /\b(home|website|whole site|entire site|front|hero|tagline|announcement|card|button|cta|cycle|slider|voting|results|leaderboard|cms|eyebrow|school|badge|footer|credit|ppt subtitle|theme)\b/i.test(
          userInstruction
        ));

    const projectLikelyRequested =
      requestedScope === 'project' ||
      (requestedScope === 'auto' &&
        (!siteLikelyRequested ||
          /\b(project|team|content|solution|problem|feature|ppt|slide|banner|image|video|reel|simplify|rewrite|fill|update)\b/i.test(
            userInstruction
          )));

    const needsWebResearch =
      useInternet &&
      userInstruction.length > 14 &&
      /\b(fact|stats|statistics|who|sdg|research|data|verify|search|latest|health|science|medical|study)\b/i.test(
        userInstruction
      );

    let webGroundingNote = '';
    let groundingSources: GroundingSource[] = [];
    if (needsWebResearch) {
      const grounded = await runGeminiInternetGrounding(
        ai,
        `${body.teamContext?.name || ''} ${body.teamContext?.subdomainName || 'UN SDG 3'} ${userInstruction}`.trim()
      );
      if (grounded.summary) {
        webGroundingNote = `\nLIVE WEB SEARCH FACTS:\n${grounded.summary}\n`;
      }
      groundingSources = grounded.sources;
    }

    const teamBlock = projectLikelyRequested
      ? `SELECTED TEAM (preserve main project name "${body.teamContext?.name || ''}" verbatim):
- Code: ${body.teamContext?.code || ''} (#${body.teamContext?.number || 1}) | Subtitle: "${body.teamContext?.title || ''}"
- Subdomain: "${body.teamContext?.subdomainName || ''}" (${body.teamContext?.subdomainId || ''})
- Students: ${body.teamContext?.members || 'Class 9-A'}
- Problem: ${body.teamContext?.problem || ''}
- Solution: ${body.teamContext?.solution || ''}`
      : '';

    const websiteBlock = siteLikelyRequested
      ? `CURRENT FRONT WEBSITE CMS:
- appTitle: "${body.siteContext?.appTitle || 'MVM PROJECT DAY'}" | classBadge: "${body.siteContext?.classBadge || 'CLASS 9-A'}"
- heroEyebrow: "${body.siteContext?.heroEyebrow || '28 STUDENT INNOVATORS · UN SDG 3 SHOWCASE'}"
- schoolName: "${body.siteContext?.schoolName || 'Maharishi Vidya Mandir'}" | schoolLocation: "${body.siteContext?.schoolLocation || 'Pondicherry · Science & Health Exhibition'}"
- tagline: "${body.siteContext?.tagline || 'Small Ideas. Big Changes.'}"
- heroSubtitle: "${body.siteContext?.heroSubtitle || ''}"
- announcement: "${body.siteContext?.announcement || ''}"
- ctaCodeLabel: "${body.siteContext?.ctaCodeLabel || 'Enter 4-Letter Team Code'}" | ctaProjectsLabel: "${body.siteContext?.ctaProjectsLabel || 'Browse All Projects'}" | ctaSdgLabel: "${body.siteContext?.ctaSdgLabel || 'SDG 3 Explorer'}"
- homeCycleSeconds: ${body.siteContext?.homeCycleSeconds || 5}`
      : '';

    const promptText = `You are Google Gemini, the AI Exhibition Architect for Maharishi Vidya Mandir (Pondicherry) Class 9-A Project Day (UN SDG 3).
Requested Scope: ${requestedScope}.

${teamBlock}
${websiteBlock}
${webGroundingNote}

VALID SUBDOMAIN IDS: maternal-child, communicable-diseases, non-communicable-diseases, mental-health, road-safety-mobility, substance-prevention, universal-health-coverage, essential-medicines-nutrition, environmental-occupational.

RECENT CHAT:
${recentTurns || '(New conversation)'}

ADMIN PROMPT:
"${userInstruction || 'Analyze attachments and propose clear improvements.'}"

INSTRUCTIONS:
1. Write in warm, natural, everyday human English (short sentences any family guest understands immediately — NO stiff jargon or textbook buzzwords).
2. NEVER rename "${body.teamContext?.name || ''}". Do NOT use the word "parents" in Home CMS text (use "visitors" or "guests").
3. ${projectLikelyRequested ? 'When updating a project: fill proposedTeamPatch cleanly ("SDG 3.x · ..." title, valid subdomainId, everyday problem, clear solution, 4 short highlights, applications, demoBadge). Set pptHeadline equal to title and pptBullets to your top 3 highlights so Website and Classroom PPT stay unified.' : 'Do not change project text unless asked.'}
4. ${siteLikelyRequested ? 'If website changes are asked: populate changed fields inside proposedSettingsPatch.' : 'Only include proposedSettingsPatch when website changes are requested.'}
5. Set shouldRegenerateBanner=true ONLY if project changed significantly or image/banner/poster was explicitly asked (${wantsBannerImage ? 'ADMIN ASKED FOR IMAGE/BANNER' : 'optional'}).
6. Set shouldGenerateVideo=true ONLY if video/reel/animation/clip was requested (${wantsVideoReel ? 'ADMIN ASKED FOR VIDEO/REEL — set shouldGenerateVideo=true, optionally set makingDurationSec (2-30s), and give a clear videoCaption' : 'default false'}).
7. Keep "reply" conversational, clear, and under 2 sentences.`;

    const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [
      { text: promptText },
    ];

    for (const att of attachments) {
      const mime = (att.mimeType || '').toLowerCase();
      const rawB64 = att.dataBase64.includes(',') ? att.dataBase64.split(',').pop() || '' : att.dataBase64;
      if (!rawB64) continue;

      if (mime.startsWith('image/') || mime === 'application/pdf') {
        parts.push({ text: `[Attached file: ${att.name} (${mime})]` });
        parts.push({ inlineData: { data: rawB64, mimeType: mime } });
      } else {
        const decoded = Buffer.from(rawB64, 'base64').toString('utf-8').slice(0, 18000);
        parts.push({
          text: `[Attached file: ${att.name}]\n\`\`\`\n${decoded}\n\`\`\``,
        });
      }
    }

    const schemaProperties: Record<string, unknown> = {
      reply: { type: Type.STRING, description: 'Helpful concise response summarizing changes' },
      confirmationPrompt: { type: Type.STRING, description: 'Short confirmation prompt for Admin' },
      scopeApplied: { type: Type.STRING, description: 'project | website | both | chat' },
      shouldRegenerateBanner: { type: Type.BOOLEAN },
      bannerVisualPrompt: { type: Type.STRING },
      shouldGenerateVideo: { type: Type.BOOLEAN },
      videoCaption: { type: Type.STRING },
    };

    if (projectLikelyRequested) {
      schemaProperties.proposedTeamPatch = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subdomainId: { type: Type.STRING },
          problem: { type: Type.STRING },
          solution: { type: Type.STRING },
          features: { type: Type.ARRAY, items: { type: Type.STRING } },
          applications: { type: Type.STRING },
          demoBadge: { type: Type.STRING },
          pptHeadline: { type: Type.STRING },
          pptBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
          makingDurationSec: { type: Type.NUMBER },
        },
      };
    }

    if (siteLikelyRequested) {
      schemaProperties.proposedSettingsPatch = {
        type: Type.OBJECT,
        properties: {
          appTitle: { type: Type.STRING },
          classBadge: { type: Type.STRING },
          heroEyebrow: { type: Type.STRING },
          schoolName: { type: Type.STRING },
          schoolLocation: { type: Type.STRING },
          tagline: { type: Type.STRING },
          heroSubtitle: { type: Type.STRING },
          announcement: { type: Type.STRING },
          sdg17BadgeLabel: { type: Type.STRING },
          sdg3BadgeLabel: { type: Type.STRING },
          feature1Title: { type: Type.STRING },
          feature1Desc: { type: Type.STRING },
          feature2Title: { type: Type.STRING },
          feature2Desc: { type: Type.STRING },
          ctaCodeLabel: { type: Type.STRING },
          ctaProjectsLabel: { type: Type.STRING },
          ctaSdgLabel: { type: Type.STRING },
          homeCycleSeconds: { type: Type.NUMBER },
          showAnnouncementBar: { type: Type.BOOLEAN },
          showDevCredit: { type: Type.BOOLEAN },
          showFeatureCards: { type: Type.BOOLEAN },
          showUpcomingQueue: { type: Type.BOOLEAN },
          pptSubtitle: { type: Type.STRING },
          isVotingOpen: { type: Type.BOOLEAN },
          areResultsPublished: { type: Type.BOOLEAN },
        },
      };
    }

    if (wantsHtmlBuild) {
      schemaProperties.generatedHtmlApp = {
        type: Type.OBJECT,
        properties: {
          fileName: { type: Type.STRING },
          htmlContent: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
      };
    }

    const { response, modelUsed } = await generateGeminiWithFallback(
      ai,
      {
        contents: { parts },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: schemaProperties,
          required: [
            'reply',
            'confirmationPrompt',
            'scopeApplied',
            'shouldRegenerateBanner',
            'bannerVisualPrompt',
            'shouldGenerateVideo',
            'videoCaption',
          ],
        },
      },
      {
        speedMode: body.speedMode === 'deep' ? 'deep' : 'fast',
        preferHydrogen: body.speedMode === 'deep',
      }
    );

    const parsed = safeParseGeminiJson<{
      reply: string;
      confirmationPrompt: string;
      scopeApplied: string;
      shouldRegenerateBanner: boolean;
      bannerVisualPrompt: string;
      shouldGenerateVideo: boolean;
      videoCaption: string;
      proposedTeamPatch?: Record<string, unknown>;
      proposedSettingsPatch?: Record<string, unknown>;
      generatedHtmlApp?: { fileName?: string; htmlContent?: string; summary?: string };
    }>(response.text);

    let generatedAppUrls: {
      demoHtmlUrl: string;
      demoHtmlName: string;
      demoAndroidZipUrl?: string;
    } | undefined;

    if (
      parsed.generatedHtmlApp?.htmlContent &&
      parsed.generatedHtmlApp.htmlContent.toLowerCase().includes('<html')
    ) {
      ensureAppDirectories();
      const rawName = parsed.generatedHtmlApp.fileName || `${body.teamContext?.code || 'app'}_demo.html`;
      const safeHtmlName = sanitizeUploadFilename(rawName, '.html');
      const htmlPath = path.join(UPLOADS_APPS_DIR, safeHtmlName);
      fs.writeFileSync(htmlPath, parsed.generatedHtmlApp.htmlContent, 'utf-8');
      await persistFileToFirestore('apps', htmlPath, 'text/html');

      const zipName = safeHtmlName.replace(/\.html?$/i, '_AndroidStudio.zip');
      const zipPath = path.join(UPLOADS_APPS_DIR, zipName);
      const packRes = await packageHtmlToAndroidZip(
        htmlPath,
        zipPath,
        body.teamContext?.name || 'Student App'
      );
      if (packRes.ok && fs.existsSync(zipPath)) {
        await persistFileToFirestore('apps', zipPath, 'application/zip');
      }

      generatedAppUrls = {
        demoHtmlUrl: `/uploads/apps/${safeHtmlName}`,
        demoHtmlName: rawName.endsWith('.html') ? rawName : `${rawName}.html`,
        demoAndroidZipUrl: packRes.ok ? `/uploads/apps/${zipName}` : undefined,
      };
    }

    return {
      ...parsed,
      modelUsed,
      groundingSources,
      proposedPatch: parsed.proposedTeamPatch,
      generatedAppUrls,
    };
  }

  app.post('/api/ai/site-copilot', async (req, res) => {
    try {
      const result = await runGeminiSiteCopilot(req.body || {});
      return res.json({ ok: true, result });
    } catch (error) {
      return sendGeminiErrorResponse(res, error, 'AI site-copilot error');
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const result = await runGeminiSiteCopilot({ scope: 'project', ...(req.body || {}) });
      return res.json({ ok: true, result });
    } catch (error) {
      return sendGeminiErrorResponse(res, error, 'AI chat error');
    }
  });

  // 8b. Gemini + FFmpeg Configurable-Duration Model Showcase Video Generator
  app.post('/api/ai/video', async (req, res) => {
    const tempFilesToClean: string[] = [];
    let outPath = '';
    let outputCompleted = false;

    const safeRemovePartialOut = () => {
      if (outPath && fs.existsSync(outPath)) {
        try {
          fs.unlinkSync(outPath);
        } catch {
          // ignore
        }
      }
    };

    const hasValidOut = () => Boolean(outPath && fs.existsSync(outPath) && fs.statSync(outPath).size >= 1000);

    try {
      const token = extractBearerToken(req);
      const check = verifyAdminSessionToken(token, cachedAdminStore.sessionSecret);
      if (!check.valid || check.role === 'ppt_viewer') {
        return res.status(403).json({
          ok: false,
          error: 'Admin or Sub-Admin authentication required to generate showcase videos.',
        });
      }

      const { teamCode, projectName, projectTitle, caption, imageUrl, imageDataUrl, durationSec } = req.body as {
        teamCode?: string;
        projectName?: string;
        projectTitle?: string;
        caption?: string;
        imageUrl?: string;
        imageDataUrl?: string;
        durationSec?: number;
      };

      const targetDur = Math.max(2, Math.min(30, Math.round(Number(durationSec) || 5)));
      const frameCount = targetDur * 24;

      ensureAppDirectories();
      const cleanCode = (teamCode || 'TEAM').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'TEAM';
      const outName = `${cleanCode}_ai_${targetDur}s_${Date.now().toString(36)}.mp4`;
      const resolvedOut = resolveConfinedPath(UPLOADS_MAKING_DIR, outName);
      if (!resolvedOut) {
        return res.status(400).json({ ok: false, error: 'Invalid output video path.' });
      }
      outPath = resolvedOut;

      // Resolve source visual: either freshly uploaded/AI-rendered data URL OR existing confined public asset (with Firestore restore if missing locally)
      let sourceImagePath = '';
      const rawDataUri =
        imageDataUrl && imageDataUrl.includes('base64,')
          ? imageDataUrl
          : imageUrl && imageUrl.startsWith('data:image/') && imageUrl.includes('base64,')
            ? imageUrl
            : '';

      if (rawDataUri) {
        const headerPart = rawDataUri.split(',')[0] || '';
        const cleanB64 = rawDataUri.split(',').pop() || '';
        const buf = Buffer.from(cleanB64, 'base64');
        if (buf.length > 0) {
          const imgExt = headerPart.includes('svg')
            ? '.svg'
            : headerPart.includes('png')
              ? '.png'
              : headerPart.includes('webp')
                ? '.webp'
                : '.jpg';
          const tmpImg = path.join('/tmp', `mvm_ai_vid_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${imgExt}`);
          fs.writeFileSync(tmpImg, buf);
          tempFilesToClean.push(tmpImg);
          sourceImagePath = tmpImg;
        }
      } else if (imageUrl && imageUrl.startsWith('/')) {
        const publicRoot = path.resolve(__dirname, 'public');
        const cleanRel = imageUrl.split('?')[0].replace(/^\/+/, '');
        const candidate = path.resolve(publicRoot, cleanRel);
        if (candidate.startsWith(publicRoot + path.sep)) {
          if (!fs.existsSync(candidate) && cleanRel.startsWith('uploads/photos/')) {
            await restoreFileFromFirestore('photos', path.basename(candidate), candidate);
          }
          if (fs.existsSync(candidate)) {
            sourceImagePath = candidate;
          }
        }
      }

      const idSuffix = `${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      const titleTxtPath = path.join('/tmp', `mvm_dt_title_${idSuffix}.txt`);
      const subTxtPath = path.join('/tmp', `mvm_dt_sub_${idSuffix}.txt`);
      const brandTxtPath = path.join('/tmp', `mvm_dt_brand_${idSuffix}.txt`);
      fs.writeFileSync(titleTxtPath, cleanDrawtextFileContent(projectName || 'Class 9-A Innovation').slice(0, 52), 'utf-8');
      fs.writeFileSync(subTxtPath, cleanDrawtextFileContent(caption || projectTitle || 'UN SDG 3 Showcase Reel').slice(0, 68), 'utf-8');
      fs.writeFileSync(brandTxtPath, 'UN SDG 3 · MVM CLASS 9-A', 'utf-8');
      tempFilesToClean.push(titleTxtPath, subTxtPath, brandTxtPath);

      const vfTier1 = sourceImagePath
        ? `scale=1200:675:force_original_aspect_ratio=increase,crop=1200:675,zoompan=z='min(zoom+0.0014,1.15)':d=${frameCount}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=960x540:fps=24,vignette=PI/5,drawbox=x=0:y=440:w=960:h=100:color=0x031A14@0.82:t=fill,drawbox=x=0:y=440:w=960:h=2:color=0x10B981@0.95:t=fill,drawtext=textfile='${titleTxtPath}':expansion=none:fontcolor=0xF8FBF9:fontsize=26:x=32:y=458,drawtext=textfile='${subTxtPath}':expansion=none:fontcolor=0x6EE7B7:fontsize=16:x=32:y=496,format=yuv420p`
        : `drawbox=x=30:y=30:w=900:h=480:color=0x10B981@0.35:t=3,drawtext=textfile='${brandTxtPath}':expansion=none:fontcolor=0x6EE7B7:fontsize=18:x=(w-text_w)/2:y=185,drawtext=textfile='${titleTxtPath}':expansion=none:fontcolor=0xFFFFFF:fontsize=36:x=(w-text_w)/2:y=240,drawtext=textfile='${subTxtPath}':expansion=none:fontcolor=0xFCD34D:fontsize=18:x=(w-text_w)/2:y=305,format=yuv420p`;

      const runWithVf = async (vf: string) => {
        safeRemovePartialOut();
        const args = sourceImagePath
          ? ['-nostdin', '-loglevel', 'error', '-y', '-loop', '1', '-i', sourceImagePath, '-t', String(targetDur), '-vf', vf, '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0', '-preset', 'fast', '-crf', '26', '-maxrate', '900k', '-bufsize', '1800k', '-g', '24', '-keyint_min', '24', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', outPath]
          : ['-nostdin', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `color=c=0x041A15:s=960x540:r=24:d=${targetDur}`, '-t', String(targetDur), '-vf', vf, '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0', '-preset', 'fast', '-crf', '26', '-maxrate', '900k', '-bufsize', '1800k', '-g', '24', '-keyint_min', '24', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', outPath];
        await execMediaCommand('ffmpeg', args, 120_000);
      };

      try {
        await runWithVf(vfTier1);
      } catch (tier1Err) {
        console.warn('AI video tier-1 fallback triggered:', tier1Err instanceof Error ? tier1Err.message : tier1Err);
      }

      // Tier 2: Safe scale/pad + textfile overlay without zoompan/vignette
      if (!hasValidOut() && sourceImagePath) {
        try {
          const vfTier2 = `scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:trunc((ow-iw)/2):trunc((oh-ih)/2):color=0x031612,setsar=1,fps=24,drawbox=x=0:y=440:w=960:h=100:color=0x031A14@0.82:t=fill,drawtext=textfile='${titleTxtPath}':expansion=none:fontcolor=0xF8FBF9:fontsize=26:x=32:y=458,drawtext=textfile='${subTxtPath}':expansion=none:fontcolor=0x6EE7B7:fontsize=16:x=32:y=496,format=yuv420p`;
          await runWithVf(vfTier2);
        } catch (tier2Err) {
          console.warn('AI video tier-2 fallback triggered:', tier2Err instanceof Error ? tier2Err.message : tier2Err);
        }
      }

      // Tier 3: Clean visual-only fallback without drawtext
      if (!hasValidOut()) {
        const vfTier3 = sourceImagePath
          ? 'scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:trunc((ow-iw)/2):trunc((oh-ih)/2):color=0x031612,setsar=1,fps=24,format=yuv420p'
          : 'fps=24,format=yuv420p';
        await runWithVf(vfTier3);
      }

      if (!hasValidOut()) {
        safeRemovePartialOut();
        return res.status(500).json({ ok: false, error: 'Could not render showcase video.' });
      }

      const persisted = await persistFileToFirestore('making', outPath, 'video/mp4');
      if (!persisted) {
        safeRemovePartialOut();
        return res.status(500).json({ ok: false, error: 'Video synthesized, but permanent Firebase backup failed. Please retry.' });
      }
      outputCompleted = true;
      return res.json({
        ok: true,
        persisted: true,
        mediaUrl: `/uploads/making/${outName}`,
        mediaType: 'video',
        sourceKind: 'photo',
        durationSec: targetDur,
        caption: (caption || `${projectName || 'Project'} · ${targetDur}s AI Showcase Video`).slice(0, 180),
      });
    } catch (error) {
      console.error('AI video generation error:', error);
      return res.status(500).json({
        ok: false,
        error: 'Could not render showcase video.',
      });
    } finally {
      if (!outputCompleted) {
        safeRemovePartialOut();
      }
      for (const f of tempFilesToClean) {
        if (f && f.startsWith('/tmp/') && fs.existsSync(f)) {
          try {
            fs.unlinkSync(f);
          } catch {
            // ignore
          }
        }
      }
    }
  });

  // 9. Fast Gemini Text Studio Endpoint
  app.post('/api/ai/text', async (req, res) => {
    try {
      const { mode, payload } = req.body as {
        mode: 'keyword-magic' | 'project-dossier' | 'polish-text' | 'cms-copy';
        payload: Record<string, string>;
      };

      const ai = getGeminiClient();

      if (mode === 'keyword-magic') {
        const teamName = payload?.teamName || 'Student Health Project';
        const subdomainName = payload?.subdomainName || 'UN SDG 3 Good Health and Well-being';
        const members = payload?.members || 'Class 9-A Students';
        const keywords = payload?.keywords || 'smart health innovation prototype';

        const { response } = await generateGeminiWithFallback(
          ai,
          {
            contents: `Write unified Website + Classroom PPT copy for Maharishi Vidya Mandir (Pondicherry) Class 9-A Project Day in warm, clear, everyday human English (zero jargon).
Team Name (keep exact): ${teamName}
SDG 3 Focus: ${subdomainName}
Students: ${members}
Admin Notes: ${keywords}

Provide an SDG-3 subtitle ("SDG 3.x · ..."), simple everyday problem, clear solution, 4 short highlights (also set pptBullets to the top 3 highlights and pptHeadline to the subtitle), applications, and demoBadge.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                problem: { type: Type.STRING },
                solution: { type: Type.STRING },
                features: { type: Type.ARRAY, items: { type: Type.STRING } },
                applications: { type: Type.STRING },
                demoBadge: { type: Type.STRING },
                pptHeadline: { type: Type.STRING },
                pptBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['title', 'problem', 'solution', 'features', 'applications', 'demoBadge', 'pptHeadline', 'pptBullets'],
            },
          },
          { speedMode: 'fast', preferHydrogen: false }
        );

        const parsed = safeParseGeminiJson(response.text);
        return res.json({ ok: true, data: parsed });
      }

      if (mode === 'polish-text') {
        const fieldLabel = payload?.fieldLabel || 'Exhibition Text';
        const currentText = payload?.currentText || '';
        const context = payload?.context || 'MVM Project Day Class 9-A (UN SDG 3)';

        const { response } = await generateGeminiWithFallback(
          ai,
          {
            contents: `Rewrite "${fieldLabel}" for "${context}" in warm, friendly, everyday human English that any student or visitor understands immediately (no markdown, no stiff jargon).\n\nCurrent text:\n${currentText}`,
          },
          { speedMode: 'fast', preferHydrogen: false }
        );

        return res.json({ ok: true, text: (response.text ?? '').trim() });
      }

      if (mode === 'cms-copy') {
        const themeNotes = payload?.notes || 'Maharishi Vidya Mandir Pondicherry Class 9-A UN SDG 3 Exhibition';
        const { response } = await generateGeminiWithFallback(
          ai,
          {
            contents: `Write welcoming, natural human-sounding exhibition home copy for guests on phones and laptops (never use the word "parents").
Context: ${themeNotes}`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tagline: { type: Type.STRING },
                heroSubtitle: { type: Type.STRING },
                announcement: { type: Type.STRING },
                feature1Title: { type: Type.STRING },
                feature1Desc: { type: Type.STRING },
                feature2Title: { type: Type.STRING },
                feature2Desc: { type: Type.STRING },
              },
              required: ['tagline', 'heroSubtitle', 'announcement'],
            },
          },
          { speedMode: 'fast', preferHydrogen: false }
        );

        const parsed = safeParseGeminiJson(response.text);
        return res.json({ ok: true, data: parsed });
      }

      return res.status(400).json({ ok: false, error: 'Unsupported AI text mode.' });
    } catch (error) {
      return sendGeminiErrorResponse(res, error, 'AI text error');
    }
  });

  // 10. Fast Gemini Scientific Model SVG Banner Illustration Studio
  app.post('/api/ai/poster', async (req, res) => {
    try {
      const { projectName, projectTitle, subdomainName, prompt } = req.body as {
        projectName?: string;
        projectTitle?: string;
        subdomainName?: string;
        prompt?: string;
      };

      const ai = getGeminiClient();

      const { response } = await generateGeminiWithFallback(
        ai,
        {
          contents: `Design a rich, vibrant botanical-emerald & bio-science exhibition model illustration as valid standalone SVG XML (viewBox="0 0 1280 720", width="1280", height="720") with ZERO external image links.

PROJECT: "${projectName || 'Class 9-A Health Model'}"
SDG 3 FOCUS: "${projectTitle || subdomainName || 'UN SDG 3 Good Health'}"
VISUAL SUBJECT TO ILLUSTRATE: "${prompt || projectName || 'Futuristic health diagnostic prototype model'}"

STRICT ARTISTIC REQUIREMENTS:
1. Illustrate an unmistakable scientific prototype / 3D model / laboratory apparatus directly correlating to the project topic in the center-upper region (e.g., Walking Stick: cane shaft + ultrasonic sonar wave arcs; Clean Air Bioreactor: glowing green algae cylinder + rising bubbles; Clinic: medical kiosk + ECG pulse wave; Hydration: smart electrolyte bottle + glowing water molecules; Eye/Blinkwise: glowing digital iris + optical scan rays).
2. Rich background: deep botanical emerald radial glow (#031814 to #093529), glowing emerald (#10b981), golden amber (#f59e0b), and soft coral-lotus highlights, subtle geometric grid & organic botanical leaf silhouettes.
3. Leave the bottom 150px dark and clean (no bright focal elements below y=570) so a crisp title ribbon sits cleanly on top.
4. Put ZERO <text> elements inside the SVG. Output ONLY valid standalone <svg ...>...</svg> XML.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              svgMarkup: { type: Type.STRING, description: 'Complete valid SVG XML starting with <svg and ending with </svg>' },
              caption: { type: Type.STRING, description: 'Short 4-6 word description of illustrated model' },
            },
            required: ['svgMarkup', 'caption'],
          },
        },
        { speedMode: 'fast', preferHydrogen: true }
      );

      const parsed = safeParseGeminiJson<{ svgMarkup?: string; caption?: string }>(response.text);
      if (!parsed.svgMarkup || !String(parsed.svgMarkup).includes('<svg')) {
        throw new Error('AI returned invalid SVG artwork.');
      }

      return res.json({
        ok: true,
        svgMarkup: parsed.svgMarkup,
        caption: parsed.caption || 'Gemini Scientific Model Banner',
      });
    } catch (error) {
      return sendGeminiErrorResponse(res, error, 'AI poster error');
    }
  });

  // Vite Dev Middleware vs Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const publicPath = path.resolve(__dirname, 'public');
    app.use(express.static(distPath));
    app.use(express.static(publicPath));
    app.get('*', (req, res) => {
      if (
        req.path.startsWith('/assets/') ||
        req.path.startsWith('/uploads/') ||
        /\.(png|jpg|jpeg|webp|svg|ico|css|js|zip|apk|html|mp4|webm|mp3|wav)$/i.test(req.path)
      ) {
        return res.status(404).end();
      }
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Background non-blocking pre-warm of uploaded videos & photos from Firestore mediaChunks
    void prewarmExhibitionMediaFromFirestore();
  });
}

startServer();
