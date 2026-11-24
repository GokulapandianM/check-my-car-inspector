import { apiClient } from "./client";
import type { UploadResult } from "@/types/inspection.types";

export const uploadsApi = {
  uploadPhoto: (file: File): Promise<UploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/uploads?category=inspection-photo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  getUrl: (key: string): Promise<{ url: string }> =>
    apiClient.get("/uploads/url", { params: { key } }),
};
