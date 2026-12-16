"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronLeft } from "lucide-react";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { SyncStatusBar } from "@/components/layout/SyncStatusBar";
import { SectionTabs } from "@/components/checklist/SectionTabs";
import { ItemCard } from "@/components/checklist/ItemCard";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Card } from "@/components/ui/Card";
import { useInspectionQuery } from "@/hooks/useInspectionQuery";
import { useAutoSync } from "@/hooks/useAutoSync";
import { useSubmitInspection } from "@/hooks/useSubmitInspection";
import { useOfflineQueueStore } from "@/lib/store/offlineQueueStore";
import type { InspectionItemResponse, TemplateItem } from "@/types/inspection.types";

function itemKey(sectionId: string, itemId: string): string {
  return `${sectionId}::${itemId}`;
}

function hasValue(item: TemplateItem, response: InspectionItemResponse | undefined): boolean {
  if (!response) return false;
  switch (item.type) {
    case "status_select":
      return !!response.status;
    case "number_input":
      return response.numberValue !== undefined;
    case "text_area":
      return !!response.textValue;
    case "composite":
      return item.subItems.every((s) => response.subItemValues?.[s.id] !== undefined);
    case "photo":
      return response.photoKeys.length >= Math.max(1, item.photoCountMin);
    default:
      return false;
  }
}

function ChecklistContent() {
  const params = useParams<{ bookingId: string }>();
  const router = useRouter();
  const { data: inspection, isLoading, isError } = useInspectionQuery(params.bookingId);
  const [responses, setResponses] = useState<Record<string, InspectionItemResponse>>({});
  const [activeSectionId, setActiveSectionId] = useState<string>("");
  // Tracks whether the inspector has made any edit in *this page session* —
  // not whether this effect has run before. Until the first edit, it's
  // always safe (and necessary) to re-seed from the latest fetched copy:
  // a reload replays the persisted-cache snapshot first, then a real
  // refetch (see useInspectionQuery's refetchOnMount) brings the true
  // current server state, which must be allowed to overwrite that stale
  // first paint. Once editing starts, local state becomes authoritative
  // and a background refetch must no longer clobber in-progress work.
  const hasLocalEdits = useRef(false);

  const { isOnline, pendingCount, isSyncing, lastSyncError } = useAutoSync(inspection?._id);
  const submitInspection = useSubmitInspection(inspection?._id ?? "");

  useEffect(() => {
    if (!inspection || hasLocalEdits.current) return;

    const fromServer: Record<string, InspectionItemResponse> = {};
    for (const r of inspection.responses) {
      fromServer[itemKey(r.sectionId, r.itemId)] = r;
    }
    const pending = useOfflineQueueStore.getState().pendingByInspection[inspection._id] ?? {};
    for (const key of Object.keys(pending)) {
      const p = pending[key];
      fromServer[key] = { ...fromServer[key], ...p, photoKeys: p.photoKeys ?? fromServer[key]?.photoKeys ?? [] };
    }
    setResponses(fromServer);
    setActiveSectionId(inspection.structure.sections[0]?.id ?? "");
  }, [inspection]);

  const activeSection = useMemo(
    () => inspection?.structure.sections.find((s) => s.id === activeSectionId),
    [inspection, activeSectionId]
  );

  const completedCounts = useMemo(() => {
    if (!inspection) return {};
    const counts: Record<string, number> = {};
    for (const section of inspection.structure.sections) {
      counts[section.id] = section.items.filter((item) =>
        hasValue(item, responses[itemKey(section.id, item.id)])
      ).length;
    }
    return counts;
  }, [inspection, responses]);

  const totalItems = inspection
    ? inspection.structure.sections.reduce((sum, s) => sum + s.items.length, 0)
    : 0;
  const totalDone = Object.values(completedCounts).reduce((a, b) => a + b, 0);

  const handleItemChange = (
    sectionId: string,
    item: TemplateItem,
    patch: Partial<InspectionItemResponse>
  ) => {
    if (!inspection) return;
    hasLocalEdits.current = true;
    const key = itemKey(sectionId, item.id);
    const next: InspectionItemResponse = {
      ...responses[key],
      ...patch,
      sectionId,
      itemId: item.id,
      photoKeys: patch.photoKeys ?? responses[key]?.photoKeys ?? [],
    };
    setResponses((prev) => ({ ...prev, [key]: next }));
    useOfflineQueueStore.getState().queueResponse(inspection._id, next);
  };

  const handleSubmit = async () => {
    try {
      const result = await submitInspection.mutateAsync();
      toast.success(
        `Submitted — overall score ${result.scoring.overallScore ?? "—"} (${result.scoring.rating ?? "unscored"})`
      );
      router.push("/queue");
    } catch (err) {
      const rawMessage = (err as { message?: string })?.message ?? "Submission failed";
      // The backend's "incomplete" error is one line per missing item,
      // joined with ", " — for a mostly-empty checklist that's dozens of
      // lines, which a toast can't present usefully. Summarize instead of
      // dumping the raw list rather than counting lines: a single item's
      // own reason text can itself contain ", " (e.g. "needs 1 photo(s),
      // has 0"), which makes a naive split-and-count unreliable — better
      // to show no number than a wrong one. The section tabs' own progress
      // counts and each item's green/gray dot are what actually guide the
      // inspector to what's missing.
      const message =
        rawMessage.length > 200
          ? "Some items still need attention — check each tab for anything without a green dot."
          : rawMessage;
      toast.error(message, { duration: 6000 });
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (isError || !inspection) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-gray-600">
          Couldn&apos;t load this inspection. {!isOnline && "You appear to be offline."}
        </p>
        <Button variant="secondary" onClick={() => router.push("/queue")}>
          Back to queue
        </Button>
      </div>
    );
  }

  if (inspection.status === "completed") {
    return (
      <div className="min-h-screen p-4">
        <button
          onClick={() => router.push("/queue")}
          className="mb-4 flex items-center gap-1 text-sm text-gray-600"
        >
          <ChevronLeft className="h-4 w-4" /> Back to queue
        </button>
        <Card className="p-5">
          <p className="font-heading text-lg font-bold text-charcoal">Inspection submitted</p>
          <p className="mt-1 text-sm text-gray-500">
            Overall score: {inspection.scoring.overallScore ?? "—"} ·{" "}
            {inspection.scoring.rating ?? "unscored"}
          </p>
          <p className="text-sm text-gray-500">Verdict: {inspection.scoring.verdict ?? "—"}</p>
          {inspection.scoring.keyFindings.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium text-charcoal">Key findings</p>
              {inspection.scoring.keyFindings.map((f) => (
                <p key={`${f.sectionId}/${f.itemId}`} className="text-sm text-gray-600">
                  • {f.label} — {f.status}
                  {f.note ? `: ${f.note}` : ""}
                </p>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => router.push("/queue")}
            className="flex items-center gap-1 text-sm text-gray-600"
          >
            <ChevronLeft className="h-4 w-4" /> Queue
          </button>
          <p className="text-sm font-medium text-gray-500">
            {totalDone}/{totalItems} checked
          </p>
        </div>
        <SyncStatusBar
          isOnline={isOnline}
          isSyncing={isSyncing}
          pendingCount={pendingCount}
          lastSyncError={lastSyncError}
        />
        <SectionTabs
          sections={inspection.structure.sections}
          activeId={activeSectionId}
          completedCounts={completedCounts}
          onSelect={setActiveSectionId}
        />
      </header>

      <main className="space-y-3 p-4">
        {activeSection?.items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            response={responses[itemKey(activeSection.id, item.id)]}
            isComplete={hasValue(item, responses[itemKey(activeSection.id, item.id)])}
            onChange={(patch) => handleItemChange(activeSection.id, item, patch)}
          />
        ))}
      </main>

      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white p-4">
        <Button
          size="lg"
          className="w-full"
          disabled={submitInspection.isPending}
          onClick={handleSubmit}
        >
          {submitInspection.isPending ? "Submitting…" : "Submit inspection"}
        </Button>
      </div>
    </div>
  );
}

export default function ChecklistPage() {
  return (
    <AuthGuard>
      <ChecklistContent />
    </AuthGuard>
  );
}
