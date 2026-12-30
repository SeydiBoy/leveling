// Google Drive Automatic Cloud Sync (appDataFolder — 100% free, zero backend server)
// Once you deploy Leveling (e.g. on GitHub Pages), paste your free Google OAuth Web Client ID
// below so every user/friend can click "Connecter Google Drive" in 1 tap with zero setup.
export const DEFAULT_GOOGLE_CLIENT_ID = '';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const SYNC_FILENAME = 'leveling-backup.json';
const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

let gisLoadedPromise = null;
let currentAccessToken = null;
let tokenExpiresAt = 0;
let cachedFileId = null;

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (gisLoadedPromise) return gisLoadedPromise;
  gisLoadedPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoadedPromise = null;
      reject(new Error('Impossible de charger Google Identity Services (vérifie ta connexion Internet).'));
    };
    document.head.appendChild(script);
  });
  return gisLoadedPromise;
}

export function isDriveTokenValid() {
  return Boolean(currentAccessToken && Date.now() < tokenExpiresAt - 30000);
}

export function clearDriveToken() {
  currentAccessToken = null;
  tokenExpiresAt = 0;
  cachedFileId = null;
}

export async function requestDriveAccessToken(clientId, promptMode = 'consent') {
  const id = String(clientId || DEFAULT_GOOGLE_CLIENT_ID || '').trim();
  if (!id) {
    throw new Error('Aucun Google Client ID configuré. Configure-le dans Paramètres → Google Drive.');
  }
  await loadGoogleIdentityScript();
  return new Promise((resolve, reject) => {
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: id,
      scope: DRIVE_SCOPE,
      callback: (resp) => {
        if (resp.error) {
          reject(new Error(resp.error_description || resp.error));
          return;
        }
        currentAccessToken = resp.access_token;
        tokenExpiresAt = Date.now() + (Number(resp.expires_in) || 3500) * 1000;
        resolve(currentAccessToken);
      }
    });
    tokenClient.requestAccessToken({ prompt: promptMode });
  });
}

async function findSyncFile(token) {
  const q = encodeURIComponent(`name='${SYNC_FILENAME}' and trashed=false`);
  const url = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,name,modifiedTime)`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Erreur Google Drive (${res.status})`);
  const data = await res.json();
  return data.files?.[0] || null;
}

async function downloadSyncFile(token, fileId) {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error(`Téléchargement Drive impossible (${res.status})`);
  return res.json();
}

async function uploadSyncFile(token, stateObj, existingFileId) {
  const boundary = 'leveling_drive_sync_boundary';
  const metadata = existingFileId
    ? { name: SYNC_FILENAME, mimeType: 'application/json' }
    : { name: SYNC_FILENAME, parents: ['appDataFolder'], mimeType: 'application/json' };

  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n` +
    `${JSON.stringify(stateObj)}\r\n` +
    `--${boundary}--`;

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart&fields=id,modifiedTime`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime`;

  const res = await fetch(url, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body
  });
  if (!res.ok) throw new Error(`Sauvegarde Drive impossible (${res.status})`);
  const saved = await res.json();
  cachedFileId = saved.id || existingFileId;
  return saved;
}

export function mergeStates(localState, remoteState) {
  if (!remoteState || typeof remoteState !== 'object') return { merged: localState, source: 'local' };
  const localTs = Number(localState.updatedAt) || 0;
  const remoteTs = Number(remoteState.updatedAt) || 0;
  const base = remoteTs > localTs ? { ...localState, ...remoteState } : { ...remoteState, ...localState };

  // Merge daily logs by date so workouts/meals logged offline on different devices are preserved
  const mergedDays = { ...(remoteState.days || {}), ...(localState.days || {}) };
  if (remoteTs > localTs) {
    Object.assign(mergedDays, localState.days || {}, remoteState.days || {});
  }

  // Merge weight entries by date
  const weightByDate = new Map();
  for (const w of [...(remoteState.weightLog || []), ...(localState.weightLog || [])]) {
    if (w?.date) weightByDate.set(w.date, w);
  }

  return {
    source: remoteTs > localTs ? 'remote' : 'local',
    merged: {
      ...base,
      days: mergedDays,
      weightLog: [...weightByDate.values()].sort((a, b) => a.date.localeCompare(b.date)),
      recoveryLog: { ...(remoteState.recoveryLog || {}), ...(localState.recoveryLog || {}) },
      exerciseHistory: { ...(remoteState.exerciseHistory || {}), ...(localState.exerciseHistory || {}) },
      updatedAt: Math.max(localTs, remoteTs, Date.now())
    }
  };
}

export async function syncWithGoogleDrive(localState, clientId, { interactive = false } = {}) {
  if (!navigator.onLine) {
    return { status: 'offline', state: localState };
  }
  const token = isDriveTokenValid()
    ? currentAccessToken
    : await requestDriveAccessToken(clientId, interactive ? 'consent' : '');

  const existing = cachedFileId ? { id: cachedFileId } : await findSyncFile(token);
  let remoteState = null;
  if (existing?.id) {
    cachedFileId = existing.id;
    try {
      remoteState = await downloadSyncFile(token, existing.id);
    } catch {
      remoteState = null;
    }
  }

  const { merged, source } = mergeStates(localState, remoteState);
  await uploadSyncFile(token, merged, cachedFileId);
  return {
    status: 'synced',
    source,
    syncedAt: Date.now(),
    state: merged
  };
}
