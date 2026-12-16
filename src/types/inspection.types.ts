export type ServiceType = "used_car" | "pdi" | "obd" | "fleet";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "assigned"
  | "in_progress"
  | "review"
  | "completed"
  | "cancelled";

export type InspectionStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

export type InspectionItemStatus =
  | "normal"
  | "warning"
  | "critical"
  | "repainted"
  | "replaced"
  | "damaged"
  | "not_checked";

// "photo": photo-only item (e.g. the full front view used as the report cover).
export type InspectionItemType = "status_select" | "number_input" | "composite" | "text_area" | "photo";

export type InspectionRating = "excellent" | "good" | "fair" | "poor" | "critical";

export type InspectionVerdict = "recommended" | "recommended_with_conditions" | "not_recommended";

export interface TemplateSubItem {
  id: string;
  label: string;
  type: InspectionItemType;
  options: string[];
}

export interface TemplateItem {
  id: string;
  label: string;
  type: InspectionItemType;
  required: boolean;
  photoRequired: boolean;
  photoCountMin: number;
  allowedStatuses: InspectionItemStatus[];
  guidance?: string;
  weight: number;
  subItems: TemplateSubItem[];
}

export interface TemplateSection {
  id: string;
  name: string;
  icon?: string;
  weight: number;
  totalItems: number;
  items: TemplateItem[];
}

export interface TemplateStructure {
  sections: TemplateSection[];
}

export interface InspectionItemResponse {
  sectionId: string;
  itemId: string;
  status?: InspectionItemStatus;
  numberValue?: number;
  textValue?: string;
  subItemValues?: Record<string, string | number>;
  photoKeys: string[];
  note?: string;
  checkedAt?: string;
}

export interface InspectionSectionScore {
  sectionId: string;
  sectionName: string;
  score: number | null;
  weight: number;
}

export interface InspectionKeyFinding {
  sectionId: string;
  itemId: string;
  label: string;
  status: InspectionItemStatus;
  note?: string;
}

export interface InspectionScoring {
  overallScore: number | null;
  rating?: InspectionRating;
  verdict?: InspectionVerdict;
  sectionScores: InspectionSectionScore[];
  keyFindings: InspectionKeyFinding[];
}

export interface Inspection {
  _id: string;
  booking: string;
  inspector: string;
  vehicle: string;
  template: string;
  templateVersion: number;
  structure: TemplateStructure;
  status: InspectionStatus;
  responses: InspectionItemResponse[];
  scoring: InspectionScoring;
  startedAt?: string;
  completedAt?: string;
}

export interface BookingVehicle {
  _id: string;
  registrationNumber?: string;
  year: number;
  fuelType: string;
  transmissionType: string;
  brandId?: { _id: string; name: string; slug: string };
  modelId?: { _id: string; name: string; slug: string; category?: string };
}

export interface BookingCity {
  _id: string;
  name: string;
  slug: string;
  state: string;
}

export interface Booking {
  _id: string;
  bookingId: string;
  status: BookingStatus;
  serviceType: ServiceType;
  scheduledDate: string;
  scheduledTimeSlot: string;
  address: string;
  vehicle: BookingVehicle;
  cityId: BookingCity;
}

export interface QueueEntry {
  booking: Booking;
  inspection: {
    id: string;
    status: InspectionStatus;
    startedAt?: string;
    completedAt?: string;
  } | null;
}

export interface SaveResponseInput {
  sectionId: string;
  itemId: string;
  status?: InspectionItemStatus;
  numberValue?: number;
  textValue?: string;
  subItemValues?: Record<string, string | number>;
  photoKeys?: string[];
  note?: string;
}

export interface UploadResult {
  key: string;
  url: string;
  bucket: string;
  size: number;
  mimetype: string;
  originalName: string;
}
