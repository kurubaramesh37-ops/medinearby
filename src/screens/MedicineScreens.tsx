import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  PauseCircle,
  PlayCircle,
  Trash2,
  Edit3,
  Search,
  Bell,
  AlertTriangle,
} from 'lucide-react';
import type { DoseEvent, Medicine, ScheduleType, UserProfile } from '../types';
import {
  DoseStatusBadge,
  PausedBadge,
  PrimaryButton,
  SafetyBanner,
  SecondaryButton,
} from '../components/ui';
import { todayStr } from '../data/sampleData';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function AddEditMedicineScreen({
  existingMedicine,
  onSave,
  onCancel,
}: {
  existingMedicine?: Medicine;
  onSave: (med: Omit<Medicine, 'id'> & { id?: string }) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(existingMedicine?.name || '');
  const [strength, setStrength] = useState(existingMedicine?.strength || '');
  const [dosageInstructions, setDosageInstructions] = useState(
    existingMedicine?.dosageInstructions || ''
  );
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    existingMedicine?.scheduleType || 'daily'
  );
  const [timesText, setTimesText] = useState(
    existingMedicine?.times.join(', ') || '08:00'
  );
  const [weekdays, setWeekdays] = useState<number[]>(
    existingMedicine?.weekdays || [1, 3, 5]
  );
  const [intervalHours, setIntervalHours] = useState<number>(
    existingMedicine?.intervalHours || 8
  );
  const [startDate, setStartDate] = useState(existingMedicine?.startDate || todayStr());
  const [endDate, setEndDate] = useState(existingMedicine?.endDate || '');
  const [quantityOnHand, setQuantityOnHand] = useState<number>(
    existingMedicine?.quantityOnHand ?? 30
  );
  const [unit, setUnit] = useState(existingMedicine?.unit || 'tablets');
  const [notes, setNotes] = useState(existingMedicine?.notes || '');
  const [error, setError] = useState('');

  const toggleWeekday = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !strength.trim() || !dosageInstructions.trim()) {
      setError('Please enter medicine name, strength, and dosage instructions.');
      return;
    }
    const parsedTimes = timesText
      .split(',')
      .map((t) => t.trim())
      .filter((t) => /^\d{1,2}:\d{2}$/.test(t));
    const finalTimes = parsedTimes.length > 0 ? parsedTimes : ['08:00'];

    onSave({
      id: existingMedicine?.id,
      name: name.trim(),
      strength: strength.trim(),
      dosageInstructions: dosageInstructions.trim(),
      scheduleType,
      times: finalTimes,
      weekdays: scheduleType === 'weekdays' ? weekdays : undefined,
      intervalHours: scheduleType === 'interval' ? intervalHours : undefined,
      startDate,
      endDate: endDate || undefined,
      quantityOnHand: Math.max(0, Number(quantityOnHand)),
      unit: unit.trim() || 'tablets',
      notes: notes.trim() || undefined,
      isPaused: existingMedicine?.isPaused || false,
      lowStockThreshold: existingMedicine?.lowStockThreshold ?? 5,
    });
  };

  return (
    <div className="space-y-5 pb-24 md:pb-8 max-w-2xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onCancel}
          className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {existingMedicine ? 'Edit medicine' : 'Add a medicine'}
          </h1>
          <p className="text-xs text-slate-500">
            Enter your prescription or supplement details exactly as instructed
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Medicine name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Metformin"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Strength *
            </label>
            <input
              type="text"
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              placeholder="e.g. 500 mg"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Dosage instructions *
          </label>
          <textarea
            rows={2}
            value={dosageInstructions}
            onChange={(e) => setDosageInstructions(e.target.value)}
            placeholder="e.g. Take 1 tablet with breakfast and dinner"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Shown exactly as entered. MediNearby will never alter or interpret your instructions.
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700">Schedule</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                ['daily', 'Daily'],
                ['specific_times', 'Specific times'],
                ['weekdays', 'Weekdays'],
                ['interval', 'Interval'],
              ] as [ScheduleType, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setScheduleType(val)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                  scheduleType === val
                    ? 'bg-teal-50 border-teal-600 text-teal-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Reminder time(s) (24h, comma-separated)
            </label>
            <input
              type="text"
              value={timesText}
              onChange={(e) => setTimesText(e.target.value)}
              placeholder="08:00, 20:00"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {scheduleType === 'weekdays' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Select days
              </label>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_LABELS.map((day, idx) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleWeekday(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                      weekdays.includes(idx)
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          )}

          {scheduleType === 'interval' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Repeat every (hours)
              </label>
              <input
                type="number"
                min={1}
                max={72}
                value={intervalHours}
                onChange={(e) => setIntervalHours(Number(e.target.value))}
                className="w-32 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Start date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              End date (optional)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Quantity on hand
            </label>
            <input
              type="number"
              min={0}
              value={quantityOnHand}
              onChange={(e) => setQuantityOnHand(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Unit
            </label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="tablets, capsules..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Notes (optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Take with food"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <SecondaryButton onClick={onCancel} className="flex-1">
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" className="flex-[2]">
            {existingMedicine ? 'Save changes' : 'Add medicine'}
          </PrimaryButton>
        </div>
      </form>

      <SafetyBanner text="Follow your clinician’s or pharmacist’s instructions. Do not change your dose without consulting them." />
    </div>
  );
}

export function MedicineDetailScreen({
  medicine,
  doseEvents,
  onBack,
  onEdit,
  onTogglePause,
  onDelete,
  onFindNearby,
}: {
  medicine: Medicine;
  doseEvents: DoseEvent[];
  onBack: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
  onDelete: () => void;
  onFindNearby: () => void;
}) {
  const medDoses = doseEvents.filter((d) => d.medicineId === medicine.id);
  const isLowStock = medicine.quantityOnHand <= medicine.lowStockThreshold;

  return (
    <div className="space-y-5 pb-24 md:pb-8 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{medicine.name}</h1>
              {medicine.isPaused && <PausedBadge />}
            </div>
            <p className="text-xs text-slate-500">{medicine.strength}</p>
          </div>
        </div>

        <button
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Edit3 className="h-4 w-4" />
          Edit
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Dosage instructions
          </p>
          <p className="text-sm text-slate-900 mt-1 leading-relaxed">
            {medicine.dosageInstructions}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Schedule times</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">
              {medicine.times.join(', ')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Quantity on hand</p>
            <p
              className={`text-sm font-semibold mt-0.5 flex items-center gap-1.5 ${
                isLowStock ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {isLowStock && <AlertTriangle className="h-4 w-4 text-amber-600" />}
              {medicine.quantityOnHand} {medicine.unit}
            </p>
          </div>
        </div>

        {medicine.notes && (
          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Notes</p>
            <p className="text-sm text-slate-700 mt-0.5">{medicine.notes}</p>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
          <PrimaryButton onClick={onFindNearby} className="flex-1">
            <Search className="h-4 w-4" />
            Find nearby
          </PrimaryButton>
          <SecondaryButton onClick={onTogglePause}>
            {medicine.isPaused ? (
              <>
                <PlayCircle className="h-4 w-4 text-teal-700" />
                Resume
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4 text-slate-600" />
                Pause
              </>
            )}
          </SecondaryButton>
          <button
            onClick={onDelete}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </button>
        </div>
      </div>

      {/* Adherence History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Today’s dose history</h2>
        {medDoses.length === 0 ? (
          <p className="text-xs text-slate-500">No doses logged today.</p>
        ) : (
          <div className="space-y-2">
            {medDoses.map((dose) => (
              <div
                key={dose.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{dose.scheduledTime}</p>
                  {dose.updatedAt && (
                    <p className="text-[11px] text-slate-500">Updated at {dose.updatedAt}</p>
                  )}
                </div>
                <DoseStatusBadge status={dose.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ScheduleScreen({
  medicines,
  doseEvents,
  profile,
  onUpdateDoseStatus,
  onAddMedicine,
  onSelectMedicine,
  onOpenSettings,
}: {
  medicines: Medicine[];
  doseEvents: DoseEvent[];
  profile: UserProfile;
  onUpdateDoseStatus: (doseId: string, status: DoseEvent['status']) => void;
  onAddMedicine: () => void;
  onSelectMedicine: (id: string) => void;
  onOpenSettings: () => void;
}) {
  const medMap = new Map(medicines.map((m) => [m.id, m]));
  const sortedDoses = [...doseEvents].sort((a, b) =>
    a.scheduledTime.localeCompare(b.scheduledTime)
  );

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reminder schedule</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Today’s timeline &amp; your active medicines
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={onOpenSettings}>
            <Bell className="h-4 w-4 text-teal-700" />
            {profile.notificationPrefs.enabled ? 'Alerts on' : 'Alerts off'}
          </SecondaryButton>
          <PrimaryButton onClick={onAddMedicine}>
            <Plus className="h-4 w-4" />
            Add medicine
          </PrimaryButton>
        </div>
      </div>

      {/* Today's Timeline */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Today’s timeline
        </h2>
        {sortedDoses.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center">
            <p className="text-sm font-semibold text-slate-800">No reminders for today</p>
            <p className="text-xs text-slate-500 mt-1">
              Add a medicine to see your daily schedule here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedDoses.map((dose) => {
              const med = medMap.get(dose.medicineId);
              if (!med) return null;
              return (
                <div
                  key={dose.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      onClick={() => onSelectMedicine(med.id)}
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <div className="rounded-xl bg-teal-50 text-teal-800 px-3 py-1.5 text-xs font-bold shrink-0">
                        {dose.scheduledTime}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {med.name}{' '}
                          <span className="font-normal text-slate-500">{med.strength}</span>
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">{med.dosageInstructions}</p>
                      </div>
                    </div>
                    <DoseStatusBadge status={dose.status} />
                  </div>

                  {!med.isPaused && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => onUpdateDoseStatus(dose.id, 'taken')}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          dose.status === 'taken'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Taken
                      </button>
                      <button
                        onClick={() => onUpdateDoseStatus(dose.id, 'snoozed')}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          dose.status === 'snoozed'
                            ? 'bg-amber-600 text-white'
                            : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Snooze
                      </button>
                      <button
                        onClick={() => onUpdateDoseStatus(dose.id, 'skipped')}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          dose.status === 'skipped'
                            ? 'bg-slate-700 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Skip
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* All Medicines */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          All medicines ({medicines.length})
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {medicines.map((med) => (
            <div
              key={med.id}
              onClick={() => onSelectMedicine(med.id)}
              className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-teal-300 transition cursor-pointer space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{med.name}</p>
                  <p className="text-xs text-slate-500">{med.strength}</p>
                </div>
                {med.isPaused && <PausedBadge />}
              </div>
              <p className="text-xs text-slate-600 line-clamp-2">{med.dosageInstructions}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500">Times: {med.times.join(', ')}</span>
                <span
                  className={`font-semibold ${
                    med.quantityOnHand <= med.lowStockThreshold
                      ? 'text-amber-700'
                      : 'text-slate-700'
                  }`}
                >
                  {med.quantityOnHand} {med.unit}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
