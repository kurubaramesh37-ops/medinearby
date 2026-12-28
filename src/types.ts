export type ScheduleType = 'specific_times' | 'daily' | 'weekdays' | 'interval';

export interface NotificationPreferences {
  enabled: boolean;
  hideSensitiveDetails: boolean;
  snoozeMinutes: number;
  lowStockAlerts: boolean;
}

export interface UserProfile {
  name: string;
  phone: string;
  locationMode: 'live' | 'manual' | 'unset';
  locationLabel: string;
  postalCode: string;
  caregiverName?: string;
  caregiverPhone?: string;
  notificationPrefs: NotificationPreferences;
  onboardingCompleted: boolean;
}

export interface Medicine {
  id: string;
  name: string;
  strength: string;
  dosageInstructions: string;
  scheduleType: ScheduleType;
  times: string[]; // HH:mm format, e.g. ["08:00", "20:00"]
  weekdays?: number[]; // 0=Sun..6=Sat
  intervalHours?: number;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  quantityOnHand: number;
  unit: string; // e.g. "tablets", "capsules", "inhaler puffs"
  notes?: string;
  isPaused: boolean;
  lowStockThreshold: number;
}

export type DoseStatus = 'pending' | 'taken' | 'skipped' | 'snoozed';

export interface DoseEvent {
  id: string;
  medicineId: string;
  date: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  status: DoseStatus;
  snoozedUntil?: string;
  updatedAt?: string;
}

export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface PharmacyInventoryItem {
  status: AvailabilityStatus;
  price?: number; // Optional, only shown if supplied by pharmacy
  unitLabel?: string;
  updatedLabel: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  travelTimeMin: number;
  isOpen: boolean;
  pickupHours: string;
  phone: string;
  mapX: number; // 0-100 percentage for interactive demo map
  mapY: number; // 0-100 percentage for interactive demo map
  allowsCancellation: boolean;
  inventory: Record<string, PharmacyInventoryItem>; // keyed by lowercase medicine name
}

export type BookingStatus =
  | 'Requested'
  | 'Confirmed'
  | 'Ready for pickup'
  | 'Picked up'
  | 'Cancelled';

export interface Booking {
  id: string;
  referenceCode: string;
  pharmacyId: string;
  pharmacyName: string;
  pharmacyAddress: string;
  medicineName: string;
  strength: string;
  quantity: number;
  pickupWindow: string;
  status: BookingStatus;
  createdAt: string;
  allowsCancellation: boolean;
  estimatedPrice?: number;
}

export type ScreenId =
  | 'welcome'
  | 'auth'
  | 'home'
  | 'add-medicine'
  | 'medicine-detail'
  | 'schedule'
  | 'search'
  | 'pharmacy-results'
  | 'pharmacy-detail'
  | 'booking-review'
  | 'bookings'
  | 'settings';
