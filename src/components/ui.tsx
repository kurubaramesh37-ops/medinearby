import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  PauseCircle,
  PackageCheck,
  Store,
  Info,
} from 'lucide-react';
import type { AvailabilityStatus, BookingStatus, DoseStatus } from '../types';

export function DoseStatusBadge({ status }: { status: DoseStatus }) {
  switch (status) {
    case 'taken':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          Taken
        </span>
      );
    case 'snoozed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 border border-amber-200">
          <Clock className="h-3.5 w-3.5 text-amber-600" />
          Snoozed
        </span>
      );
    case 'skipped':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200">
          <XCircle className="h-3.5 w-3.5 text-slate-500" />
          Skipped
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 border border-teal-200">
          <Clock className="h-3.5 w-3.5 text-teal-600" />
          Upcoming
        </span>
      );
  }
}

export function AvailabilityBadge({ status }: { status: AvailabilityStatus }) {
  switch (status) {
    case 'in_stock':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          In stock (demo)
        </span>
      );
    case 'low_stock':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 border border-amber-200">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
          Low stock (demo)
        </span>
      );
    case 'out_of_stock':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800 border border-rose-200">
          <XCircle className="h-3.5 w-3.5 text-rose-600" />
          Out of stock
        </span>
      );
  }
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  switch (status) {
    case 'Requested':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 border border-sky-200">
          <Clock className="h-3.5 w-3.5 text-sky-600" />
          Requested
        </span>
      );
    case 'Confirmed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 border border-teal-200">
          <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
          Confirmed
        </span>
      );
    case 'Ready for pickup':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
          <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
          Ready for pickup
        </span>
      );
    case 'Picked up':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200">
          <Store className="h-3.5 w-3.5 text-slate-500" />
          Picked up
        </span>
      );
    case 'Cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800 border border-rose-200">
          <XCircle className="h-3.5 w-3.5 text-rose-600" />
          Cancelled
        </span>
      );
  }
}

export function PausedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 border border-slate-200">
      <PauseCircle className="h-3.5 w-3.5" />
      Paused
    </span>
  );
}

export function SafetyBanner({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-slate-100/90 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
      <Info className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
      <span>{text}</span>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 border border-slate-200 shadow-xs transition hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}
