import { CloudOff, RefreshCw, CloudCheck } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SyncStatusBarProps {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncError?: string | null;
}

export function SyncStatusBar({
  isOnline,
  isSyncing,
  pendingCount,
  lastSyncError,
}: SyncStatusBarProps) {
  if (isOnline && pendingCount === 0 && !isSyncing) {
    return null;
  }

  const offline = !isOnline;
  // Online, not currently mid-request, but changes are still sitting in the
  // queue — the last sync attempt failed (bad gateway, server error, request
  // timeout...) and is waiting for the next retry tick. Without this branch
  // the bar fell through to "All changes synced" while work was still stuck
  // unsynced, which is actively misleading for a checklist an inspector is
  // relying on to not silently lose data.
  const stalled = isOnline && !isSyncing && pendingCount > 0;

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-4 py-2 text-xs font-medium",
        offline || stalled ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"
      )}
    >
      {offline ? (
        <>
          <CloudOff className="h-4 w-4" />
          <span>
            Offline — changes are saved on this device
            {pendingCount > 0 ? ` (${pendingCount} pending)` : ""}
          </span>
        </>
      ) : stalled ? (
        <>
          <CloudOff className="h-4 w-4" />
          <span>
            Couldn&apos;t sync {pendingCount} change(s) — retrying
            {lastSyncError ? `: ${lastSyncError}` : "…"}
          </span>
        </>
      ) : isSyncing ? (
        <>
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Syncing {pendingCount > 0 ? `${pendingCount} change(s)` : "…"}</span>
        </>
      ) : (
        <>
          <CloudCheck className="h-4 w-4" />
          <span>All changes synced</span>
        </>
      )}
    </div>
  );
}
