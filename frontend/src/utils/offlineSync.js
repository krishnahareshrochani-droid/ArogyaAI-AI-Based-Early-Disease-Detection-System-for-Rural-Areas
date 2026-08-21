import { db } from '../db/database';
import React from 'react';

export async function syncWithServer() {
  if (!navigator.onLine) {
    console.log('[Sync] Offline - skipping');
    return { success: false, reason: 'offline' };
  }
  const unsynced = await db.syncQueue.where('synced').equals(0).toArray();
  if (unsynced.length===0) return { success: true, synced: 0 };

  console.log(`[Sync] Syncing ${unsynced.length} records...`);
  // Mock API call - in production POST to /api/sync
  try {
    // Simulate network
    await new Promise(r=>setTimeout(r, 800));
    // Mock success
    // const res = await fetch('/api/sync', {method:'POST', body: JSON.stringify(unsynced)})
    
    // Mark as synced
    await db.syncQueue.bulkUpdate(unsynced.map(q=>({key: q.id, changes:{synced:true}})));
    await db.screenings.toCollection().modify({synced:true});
    
    return { success: true, synced: unsynced.length };
  } catch (e) {
    console.error('[Sync] Failed', e);
    return { success: false, error: e.message };
  }
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  React.useEffect(()=>{
    const onOnline = ()=>setIsOnline(true);
    const onOffline = ()=>setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return ()=>{ window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); }
  },[]);
  return isOnline;
}
