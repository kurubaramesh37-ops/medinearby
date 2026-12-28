import {
  MapPin,
  Search,
  Bell,
  Plus,
  AlertTriangle,
  ChevronRight,
  CheckCircle2,
  Clock,
  Store,
} from 'lucide-react';
import type { Booking, DoseEvent, Medicine, ScreenId, UserProfile } from '../types';
import {
  BookingStatusBadge,
  DoseStatusBadge,
  PrimaryButton,
  SafetyBanner,
} from '../components/ui';

interface HomeScreenProps {
  profile: UserProfile;
  medicines: Medicine[];
  doseEvents: DoseEvent[];
  bookings: Booking[];
  onNavigate: (screen: ScreenId) => void;
  onUpdateDoseStatus: (doseId: string, status: DoseEvent['status']) => void;
  onSelectMedicine: (id: string) => void;
  onQuickSearchMedicine: (name: string) => void;
}

export function HomeScreen({
  profile,
  medicines,
  doseEvents,
  bookings,
  onNavigate,
  onUpdateDoseStatus,
  onSelectMedicine,
  onQuickSearchMedicine,
}: HomeScreenProps) {
  const medMap = new Map(medicines.map((m) => [m.id, m]));

  const activeDoses = doseEvents
    .filter((d) => {
      const med = medMap.get(d.medicineId);
      return med && !med.isPaused;
    })
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  const nextDose = activeDoses.find((d) => d.status === 'pending' || d.status === 'snoozed');
  const nextMed = nextDose ? medMap.get(nextDose.medicineId) : undefined;

  const lowStockMeds = medicines.filter(
    (m) => !m.isPaused && m.quantityOnHand <= m.lowStockThreshold
  );

  const activeBookings = bookings.filter(
    (b) => b.status !== 'Picked up' && b.status !== 'Cancelled'
  );

  const takenCount = activeDoses.filter((d) => d.status === 'taken').length;

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Greeting & Location */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-teal-700 uppercase tracking-wider">
            Today’s Care Overview
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Hello, {profile.name.split(' ')[0]}
          </h1>
          <button
            onClick={() => onNavigate('settings')}
            className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-teal-700 cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-teal-700" />
            <span>{profile.locationLabel}</span>
            <span className="text-slate-400">• Change</span>
          </button>
        </div>

        <PrimaryButton onClick={() => onNavigate('search')} className="sm:w-auto w-full">
          <Search className="h-4 w-4" />
          Find medicine nearby
        </PrimaryButton>
      </header>

      {/* Next Medicine Reminder Card */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300">
            <Bell className="h-4 w-4" />
            Next medicine reminder
          </span>
          <span className="text-xs text-slate-300">
            {takenCount} of {activeDoses.length} taken today
          </span>
        </div>

        {nextDose && nextMed ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {nextMed.name}{' '}
                  <span className="text-base font-normal text-slate-300">{nextMed.strength}</span>
                </h2>
                <p className="text-sm text-slate-300 mt-1">{nextMed.dosageInstructions}</p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-1.5 text-right shrink-0">
                <p className="text-xs text-slate-300">Scheduled</p>
                <p className="text-sm font-bold text-white">{nextDose.scheduledTime}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onUpdateDoseStatus(nextDose.id, 'taken')}
                className="flex-1 min-w-[100px] min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 px-3 py-2 text-xs font-semibold text-white transition cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark Taken
              </button>
              <button
                onClick={() => onUpdateDoseStatus(nextDose.id, 'snoozed')}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer"
              >
                <Clock className="h-4 w-4" />
                Snooze {profile.notificationPrefs.snoozeMinutes}m
              </button>
              <button
                onClick={() => onUpdateDoseStatus(nextDose.id, 'skipped')}
                className="min-h-[42px] inline-flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 px-3.5 py-2 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        ) : (
          <div className="py-2">
            <p className="text-base font-semibold text-white">All caught up for today</p>
            <p className="text-xs text-slate-300 mt-1">
              You have no remaining pending doses scheduled for today.
            </p>
          </div>
        )}
      </section>

      {/* Low-stock medicines */}
      {lowStockMeds.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low-stock medicines
            </h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {lowStockMeds.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {med.name} <span className="font-normal text-slate-600">{med.strength}</span>
                  </p>
                  <p className="text-xs text-amber-800 font-medium mt-0.5">
                    Only {med.quantityOnHand} {med.unit} left
                  </p>
                </div>
                <button
                  onClick={() => onQuickSearchMedicine(med.name)}
                  className="shrink-0 rounded-xl bg-white border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100/60 transition cursor-pointer"
                >
                  Find nearby
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Today's Dose Checklist */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Today’s dose checklist</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('add-medicine')}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add medicine
            </button>
            <button
              onClick={() => onNavigate('schedule')}
              className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
        </div>

        {activeDoses.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">No medicines scheduled today</p>
            <p className="text-xs text-slate-500">Add a medicine to start tracking your doses.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeDoses.map((dose) => {
              const med = medMap.get(dose.medicineId);
              if (!med) return null;
              return (
                <div
                  key={dose.id}
                  onClick={() => onSelectMedicine(med.id)}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200/90 p-3.5 hover:border-teal-300 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 shrink-0">
                      {dose.scheduledTime}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {med.name}{' '}
                        <span className="font-normal text-slate-500">{med.strength}</span>
                      </p>
                      <p className="text-xs text-slate-500 truncate">{med.dosageInstructions}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <DoseStatusBadge status={dose.status} />
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Pharmacy Bookings */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent &amp; active bookings</h2>
          <button
            onClick={() => onNavigate('bookings')}
            className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
          >
            All bookings
          </button>
        </div>

        {activeBookings.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">No active pickup requests</p>
                <p className="text-xs text-slate-500">Search nearby pharmacies to reserve a medicine.</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('search')}
              className="text-xs font-semibold text-teal-700 hover:underline shrink-0 cursor-pointer"
            >
              Search
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeBookings.slice(0, 2).map((bk) => (
              <div
                key={bk.id}
                onClick={() => onNavigate('bookings')}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3 hover:border-teal-300 transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {bk.medicineName} ({bk.strength})
                    </p>
                    <span className="text-xs text-slate-400">#{bk.referenceCode}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">
                    {bk.pharmacyName} • {bk.pickupWindow}
                  </p>
                </div>
                <BookingStatusBadge status={bk.status} />
              </div>
            ))}
          </div>
        )}
      </section>

      <SafetyBanner text="MediNearby does not provide medical advice. Always follow your clinician’s or pharmacist’s instructions." />
    </div>
  );
}
