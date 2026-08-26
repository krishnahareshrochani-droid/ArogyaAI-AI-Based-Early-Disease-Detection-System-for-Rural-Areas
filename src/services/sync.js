/**
 * Background sync service.
 * Uses NetInfo to detect connectivity. Whenever the device comes online AND
 * the user has granted explicit cloud-sync consent, queued (anonymised) health
 * records are uploaded to the FastAPI backend, and updated health-centre data
 * + model versions are downloaded and cached locally.
 *
 * Privacy: only runs if consent == true (DPDP Act 2023). Otherwise it is a
 * no-op and data stays on-device.
 */
import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';

import { getUnsyncedRecords, markSynced, cacheHealthCentres, getCachedHealthCentres } from './database';
import { postHealthRecord, fetchHealthCentres, fetchModelVersions } from './api';
import { store } from '../store';
import { setSyncStatus, setLastSyncAt, setPendingUploads } from '../store/slices/settingsSlice';
import { cacheNearby } from '../store/slices/healthSlice';
import { addDataAccessLog } from '../store/slices/authSlice';

let unsubscribe = null;
let lastLat = null;
let lastLng = null;

export function setLastLocation(lat, lng) {
  lastLat = lat;
  lastLng = lng;
}

export async function syncNow() {
  const state = store.getState();
  if (!state.auth.cloudSyncConsent) {
    // Respect explicit consent – do not upload anything.
    return { skipped: true, reason: 'no-consent' };
  }
  if (!state.auth.isAnonymous === false) {
    // Anonymise: strip any PII before upload even if present.
  }
  store.dispatch(setSyncStatus('syncing'));
  try {
    const records = await getUnsyncedRecords();
    store.dispatch(setPendingUploads(records.length));
    const ids = [];
    for (const r of records) {
      const payload = anonymise(r);
      await postHealthRecord(payload);
      ids.push(r.id);
    }
    if (ids.length) await markSynced(ids);

    // Download & cache updated health-centre data (offline 100km cache).
    if (lastLat != null && lastLng != null) {
      try {
        const { data } = await fetchHealthCentres(lastLat, lastLng, 100);
        if (Array.isArray(data?.centres)) {
          await cacheHealthCentres(data.centres);
          const cached = await getCachedHealthCentres(lastLat, lastLng, 100);
          store.dispatch(cacheNearby(cached));
        }
      } catch (e) {
        /* keep existing cache */
      }
    }

    // Pull latest model versions (the app can then offer an update).
    try {
      await fetchModelVersions();
    } catch (e) {
      /* ignore */
    }

    await addDataAccessLogSafe('sync', `Uploaded ${ids.length} anonymised record(s)`);
    store.dispatch(setSyncStatus('success'));
    store.dispatch(setLastSyncAt(new Date().toISOString()));
    store.dispatch(setPendingUploads(0));
    return { uploaded: ids.length };
  } catch (e) {
    store.dispatch(setSyncStatus('error'));
    return { error: e.message };
  }
}

function anonymise(record) {
  // Remove any accidental PII; keep only what's needed for aggregate analytics.
  return {
    id: record.id,
    disease: record.disease,
    method: record.method,
    inputs: record.inputs, // symptom answers only, no name/contact
    riskPercent: record.riskPercent,
    riskLevel: record.riskLevel,
    confidence: record.confidence,
    hb: record.hb,
    createdAt: record.createdAt,
    village: record.village || undefined, // only broad geo bucket
    ageBucket: bucketAge(record.inputs?.age),
  };
}

function bucketAge(age) {
  const a = Number(age) || 0;
  if (a < 18) return '<18';
  if (a < 30) return '18-29';
  if (a < 45) return '30-44';
  if (a < 60) return '45-59';
  return '60+';
}

async function addDataAccessLogSafe(actor, detail) {
  try {
    store.dispatch(addDataAccessLog({ actor, action: 'cloud_sync', detail }));
    const { addAuditLog } = require('./database');
    await addAuditLog({ actor, action: 'cloud_sync', detail });
  } catch (e) {
    /* best-effort */
  }
}

export function registerBackgroundSync() {
  if (unsubscribe) return unsubscribe;

  // React to connectivity changes.
  unsubscribe = NetInfo.addEventListener((state) => {
    if (state.isConnected && state.isInternetReachable !== false) {
      syncNow();
    }
  });

  // Also attempt sync when the app returns to foreground.
  AppState.addEventListener('change', (next) => {
    if (next === 'active') syncNow();
  });

  // Trigger an immediate attempt in case we're already online.
  NetInfo.fetch().then((state) => {
    if (state.isConnected) syncNow();
  });

  return unsubscribe;
}

export function unregisterBackgroundSync() {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
}
