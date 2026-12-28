import React, { useState } from 'react';
import {
  ClipboardList,
  User,
  Bell,
  Shield,
  Users,
  CheckCircle2,
  XCircle,
  Search,
} from 'lucide-react';
import type { Booking, BookingStatus, UserProfile } from '../types';
import {
  BookingStatusBadge,
  PrimaryButton,
  SafetyBanner,
} from '../components/ui';

export function BookingsScreen({
  bookings,
  onCancelBooking,
  onAdvanceDemoStatus,
  onFindMedicine,
}: {
  bookings: Booking[];
  onCancelBooking: (id: string) => void;
  onAdvanceDemoStatus: (id: string, nextStatus: BookingStatus) => void;
  onFindMedicine: () => void;
}) {
  return (
    <div className="space-y-5 pb-24 md:pb-8 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track your pharmacy pickup requests and statuses
          </p>
        </div>
        <PrimaryButton onClick={onFindMedicine}>
          <Search className="h-4 w-4" />
          New search
        </PrimaryButton>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">No bookings yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Search for a medicine nearby to request a pharmacy pickup.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((bk) => {
            const canCancel =
              bk.allowsCancellation &&
              bk.status !== 'Picked up' &&
              bk.status !== 'Cancelled';

            return (
              <div
                key={bk.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {bk.medicineName} ({bk.strength})
                      </h2>
                      <span className="text-xs font-mono text-slate-400">
                        #{bk.referenceCode}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{bk.pharmacyName}</p>
                    <p className="text-xs text-slate-500">{bk.pharmacyAddress}</p>
                  </div>
                  <BookingStatusBadge status={bk.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-500">Quantity: </span>
                    <span className="font-semibold text-slate-900">{bk.quantity}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Pickup: </span>
                    <span className="font-semibold text-slate-900">{bk.pickupWindow}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {bk.status === 'Requested' && (
                      <button
                        onClick={() => onAdvanceDemoStatus(bk.id, 'Confirmed')}
                        className="rounded-lg bg-teal-50 px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
                      >
                        Demo: Confirm
                      </button>
                    )}
                    {bk.status === 'Confirmed' && (
                      <button
                        onClick={() => onAdvanceDemoStatus(bk.id, 'Ready for pickup')}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                      >
                        Demo: Ready
                      </button>
                    )}
                    {bk.status === 'Ready for pickup' && (
                      <button
                        onClick={() => onAdvanceDemoStatus(bk.id, 'Picked up')}
                        className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
                      >
                        Mark Picked Up
                      </button>
                    )}
                  </div>

                  {canCancel && (
                    <button
                      onClick={() => onCancelBooking(bk.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel request
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SafetyBanner text="A reservation is not a completed purchase. Please bring your prescription or ID if required by the pharmacy." />
    </div>
  );
}

export function SettingsScreen({
  profile,
  onSaveProfile,
}: {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
}) {
  const [form, setForm] = useState<UserProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...form,
      locationLabel: form.postalCode ? `Area ${form.postalCode}` : form.locationLabel,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile &amp; settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your details, caregiver contact, and privacy preferences
        </p>
      </div>

      {savedToast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Settings saved
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Profile */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <User className="h-4 w-4 text-teal-700" />
            Personal details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Area / Postal code
            </label>
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              className="w-full sm:w-48 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </section>

        {/* Caregiver */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-4 w-4 text-teal-700" />
            Caregiver contact
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Caregiver name
              </label>
              <input
                type="text"
                value={form.caregiverName || ''}
                onChange={(e) => setForm({ ...form, caregiverName: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Caregiver phone
              </label>
              <input
                type="tel"
                value={form.caregiverPhone || ''}
                onChange={(e) => setForm({ ...form, caregiverPhone: e.target.value })}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Notification & Privacy */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-4 w-4 text-teal-700" />
            Reminders &amp; privacy
          </h2>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900">Enable dose reminders</p>
              <p className="text-xs text-slate-500">Receive alerts when it is time for a dose</p>
            </div>
            <input
              type="checkbox"
              checked={form.notificationPrefs.enabled}
              onChange={(e) =>
                setForm({
                  ...form,
                  notificationPrefs: { ...form.notificationPrefs, enabled: e.target.checked },
                })
              }
              className="h-5 w-5 accent-teal-700"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer pt-3 border-t border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-900 flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-teal-700" />
                Hide medicine names in previews
              </p>
              <p className="text-xs text-slate-500">
                Shows “Time for your scheduled reminder” instead of medicine details
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.notificationPrefs.hideSensitiveDetails}
              onChange={(e) =>
                setForm({
                  ...form,
                  notificationPrefs: {
                    ...form.notificationPrefs,
                    hideSensitiveDetails: e.target.checked,
                  },
                })
              }
              className="h-5 w-5 accent-teal-700"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer pt-3 border-t border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-900">Low-stock alerts</p>
              <p className="text-xs text-slate-500">
                Highlight medicines running low on your dashboard
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.notificationPrefs.lowStockAlerts}
              onChange={(e) =>
                setForm({
                  ...form,
                  notificationPrefs: {
                    ...form.notificationPrefs,
                    lowStockAlerts: e.target.checked,
                  },
                })
              }
              className="h-5 w-5 accent-teal-700"
            />
          </label>
        </section>

        <PrimaryButton type="submit" className="w-full sm:w-auto">
          Save settings
        </PrimaryButton>
      </form>
    </div>
  );
}
