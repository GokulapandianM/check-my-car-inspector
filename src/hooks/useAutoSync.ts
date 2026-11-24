import { useEffect } from "react";
import { useOfflineQueueStore } from "@/lib/store/offlineQueueStore";
import { useOnlineStatus } from "./useOnlineStatus";

const RETRY_INTERVAL_MS = 15_000;

// Keeps a checklist's queued edits syncing in the background: immediately
// whenever connectivity returns, and on a 15s interval as a fallback for
// requests that silently fail without an "offline" event ever firing
// (e.g. flaky mobile data with a live-but-failing connection).
export function useAutoSync(inspectionId: string | undefined) {
  const isOnline = useOnlineStatus();
  const flush = useOfflineQueueStore((s) => s.flush);
  const pendingCount = useOfflineQueueStore((s) =>
    inspectionId ? s.getPendingCount(inspectionId) : 0
  );
  const isSyncing = useOfflineQueueStore((s) => s.isSyncing);
  const lastSyncError = useOfflineQueueStore((s) => s.lastSyncError);

  useEffect(() => {
    if (!inspectionId || !isOnline) return;
    void flush(inspectionId);
    const interval = setInterval(() => void flush(inspectionId), RETRY_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [inspectionId, isOnline, flush]);

  return { isOnline, pendingCount, isSyncing, lastSyncError };
}
