import { apiClient } from "./client";
import type { Inspection, QueueEntry, SaveResponseInput } from "@/types/inspection.types";

export const inspectionsApi = {
  queue: (): Promise<QueueEntry[]> => apiClient.get("/inspections/queue"),

  start: (bookingId: string): Promise<Inspection> =>
    apiClient.post(`/inspections/start/${bookingId}`),

  getById: (id: string): Promise<Inspection> => apiClient.get(`/inspections/${id}`),

  getByBooking: (bookingId: string): Promise<Inspection> =>
    apiClient.get(`/inspections/by-booking/${bookingId}`),

  saveResponses: (id: string, responses: SaveResponseInput[]): Promise<Inspection> =>
    apiClient.patch(`/inspections/${id}/responses`, { responses }),

  submit: (id: string): Promise<Inspection> => apiClient.post(`/inspections/${id}/submit`),
};
