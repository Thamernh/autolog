export type Locale = 'en' | 'ar';
export type L10n = { en: string; ar: string };

export const CATEGORIES = ['oil', 'battery', 'brakes', 'tyres', 'ac', 'engine', 'fluids', 'suspension', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export type RecordSource = 'voice' | 'manual' | 'scan';
export type RecordType = 'maintenance' | 'repair';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  nickname?: string | null;
  plate?: string | null;
  vin?: string | null;
  odometerKm: number;
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
  type: RecordType;
  category: Category;
  title: string;
  serviceDate: string; // ISO yyyy-mm-dd
  odometerKm: number | null;
  costSar: number | null;
  workshopName?: string | null;
  parts?: string | null;
  notes?: string | null;
  source: RecordSource;
  hasInvoice: boolean;
  /** Local file/data URI (device mode) or storage path (cloud mode). */
  invoiceUri?: string | null;
}

export interface MileageLog {
  id: string;
  vehicleId: string;
  odometerKm: number;
  loggedOn: string;
  source: 'manual' | 'record';
}

export interface Warranty {
  id: string;
  vehicleId: string;
  recordId?: string | null;
  item: string;
  brand?: string | null;
  startDate: string;
  months: number;
}

export interface Reminder {
  id: string;
  vehicleId: string;
  title: string;
  kind: 'service' | 'warranty' | 'document';
  dueKm?: number | null;
  dueDate?: string | null;
  done: boolean;
  sourceRecordId?: string | null;
}

/** Fields pulled from a spoken or typed sentence. Everything is optional: the UI asks for what is missing. */
export interface Extraction {
  intent: 'record' | 'find' | 'problem' | 'unknown';
  vehicleHint?: string;
  category?: Category;
  title?: L10n;
  serviceDate?: string;
  odometerKm?: number;
  costSar?: number;
  brand?: string;
  grade?: string;
  warrantyMonths?: number;
  nextIntervalKm?: number;
  workshopName?: string;
}

/** Official car documents that expire in KSA. `license` is the driver's licence, so it may have no vehicle. */
export const DOC_KINDS = ['registration', 'insurance', 'inspection', 'license', 'other'] as const;
export type DocKind = (typeof DOC_KINDS)[number];

export interface CarDocument {
  id: string;
  vehicleId: string | null;
  kind: DocKind;
  /** Free label, used for kind "other" (e.g. "Parking permit"). */
  label?: string | null;
  number?: string | null;
  /** Insurer, or inspection centre. */
  provider?: string | null;
  expiryDate: string; // ISO yyyy-mm-dd
  notes?: string | null;
}
