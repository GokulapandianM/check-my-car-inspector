import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { inspectionsApi } from "@/lib/api/inspections.api";
import type { SaveResponseInput } from "@/types/inspection.types";

function itemKey(sectionId: string, itemId: string): string {
  return `${sectionId}::${itemId}`;
}

interface OfflineQueueData {
  // inspectionId -> itemKey -> the latest unsynced edit for that item.
  // A map rather than a log: a field re-checking the same item twice
  // offline should only sync its final value, not replay every edit.
  pendingByInspection: Record<string, Record<string, SaveResponseInput>>;
  isSyncing: boolean;
  lastSyncError: string | null;
}

interface OfflineQueueActions {
  queueResponse: (inspectionId: string, input: SaveResponseInput) => void;
  getPendingCount: (inspectionId: string) => number;
  // Pushes whatever is currently queued for this inspection. Snapshots the
  // keys being sent before the request so edits that land *during* the
  // request stay queued rather than being wiped by a stale success.
  flush: (inspectionId: string) => Promise<void>;
}

type OfflineQueueState = OfflineQueueData & OfflineQueueActions;

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useOfflineQueueStore = create<OfflineQueueState>()(
  persist(
    (set, get) => ({
      pendingByInspection: {},
      isSyncing: false,
      lastSyncError: null,

      queueResponse: (inspectionId, input) => {
        set((state) => {
          const existing = state.pendingByInspection[inspectionId] ?? {};
          return {
            pendingByInspection: {
              ...state.pendingByInspection,
              [inspectionId]: {
                ...existing,
                [itemKey(input.sectionId, input.itemId)]: input,
              },
            },
          };
        });
      },

      getPendingCount: (inspectionId) =>
        Object.keys(get().pendingByInspection[inspectionId] ?? {}).length,

      flush: async (inspectionId) => {
        if (get().isSyncing) return;
        const pending = get().pendingByInspection[inspectionId] ?? {};
        const keys = Object.keys(pending);
        if (keys.length === 0) return;

        set({ isSyncing: true, lastSyncError: null });
        try {
          const batch = keys.map((k) => pending[k]);
          await inspectionsApi.saveResponses(inspectionId, batch);
          set((state) => {
            const current = { ...(state.pendingByInspection[inspectionId] ?? {}) };
            for (const k of keys) delete current[k];
            return {
              pendingByInspection: { ...state.pendingByInspection, [inspectionId]: current },
              isSyncing: false,
            };
          });
        } catch (err) {
          set({
            isSyncing: false,
            lastSyncError: err instanceof Error ? err.message : "Sync failed",
          });
        }
      },
    }),
    {
      name: "inspector-offline-queue",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({ pendingByInspection: state.pendingByInspection }),
    }
  )
);
