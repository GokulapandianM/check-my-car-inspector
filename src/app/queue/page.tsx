"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { LogOut, Wifi, WifiOff, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { useAuthStore } from "@/lib/store/authStore";
import { useQueueQuery } from "@/hooks/useQueueQuery";
import { useStartInspection } from "@/hooks/useStartInspection";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import type { QueueEntry, BookingStatus } from "@/types/inspection.types";

const STATUS_TONE: Record<BookingStatus, "neutral" | "success" | "warning" | "primary"> = {
  pending: "neutral",
  confirmed: "neutral",
  assigned: "primary",
  in_progress: "warning",
  review: "success",
  completed: "success",
  cancelled: "neutral",
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  assigned: "Ready to start",
  in_progress: "In progress",
  review: "Submitted — in review",
  completed: "Completed",
  cancelled: "Cancelled",
};

function QueueCard({ entry }: { entry: QueueEntry }) {
  const router = useRouter();
  const startInspection = useStartInspection();
  const { booking } = entry;
  const vehicle = booking.vehicle;
  const vehicleLabel = [vehicle.brandId?.name, vehicle.modelId?.name, vehicle.year]
    .filter(Boolean)
    .join(" ");

  const isDone = booking.status === "review" || booking.status === "completed";

  const handleTap = async () => {
    if (isDone) return;
    try {
      const inspection = await startInspection.mutateAsync(booking._id);
      router.push(`/inspections/${booking._id}?inspectionId=${inspection._id}`);
    } catch (err) {
      toast.error((err as { message?: string })?.message ?? "Couldn't start inspection");
    }
  };

  return (
    <Card
      className="p-4 active:bg-gray-50"
      onClick={handleTap}
      role={isDone ? undefined : "button"}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-base font-semibold text-charcoal">
            {vehicleLabel || "Vehicle"}
          </p>
          <p className="text-sm text-gray-500">{vehicle.registrationNumber}</p>
        </div>
        <Badge tone={STATUS_TONE[booking.status]}>{STATUS_LABEL[booking.status]}</Badge>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
        <span>
          {format(new Date(booking.scheduledDate), "d MMM")} · {booking.scheduledTimeSlot}
        </span>
        <span>{booking.cityId?.name}</span>
      </div>

      <p className="mt-1 truncate text-xs text-gray-500">{booking.address}</p>

      {!isDone && (
        <div className="mt-3 flex items-center justify-end text-sm font-medium text-primary">
          {startInspection.isPending ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <>
              {entry.inspection ? "Continue" : "Start inspection"}
              <ChevronRight className="h-4 w-4" />
            </>
          )}
        </div>
      )}
    </Card>
  );
}

function QueueContent() {
  const { data, isLoading, isError, refetch } = useQueueQuery();
  const isOnline = useOnlineStatus();
  const inspector = useAuthStore((s) => s.inspector);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen pb-10">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-white px-4 py-3 shadow-sm">
        <div>
          <p className="font-heading text-lg font-bold text-charcoal">My Queue</p>
          <p className="text-xs text-gray-500">{inspector?.name}</p>
        </div>
        <div className="flex items-center gap-3">
          {isOnline ? (
            <Wifi className="h-5 w-5 text-success" />
          ) : (
            <WifiOff className="h-5 w-5 text-warning" />
          )}
          <button onClick={handleLogout} aria-label="Log out">
            <LogOut className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      </header>

      <main className="space-y-3 p-4">
        {isLoading && (
          <div className="flex justify-center py-10">
            <Spinner className="h-8 w-8" />
          </div>
        )}

        {isError && !isLoading && (
          <Card className="p-6 text-center">
            <p className="mb-3 text-sm text-gray-600">
              Couldn&apos;t load your queue. {!isOnline && "You're offline."}
            </p>
            <button onClick={() => refetch()} className="text-sm font-medium text-primary">
              Try again
            </button>
          </Card>
        )}

        {!isLoading && !isError && data?.length === 0 && (
          <Card className="p-6 text-center text-sm text-gray-500">
            No bookings assigned to you right now.
          </Card>
        )}

        {data?.map((entry) => (
          <QueueCard key={entry.booking._id} entry={entry} />
        ))}
      </main>
    </div>
  );
}

export default function QueuePage() {
  return (
    <AuthGuard>
      <QueueContent />
    </AuthGuard>
  );
}
