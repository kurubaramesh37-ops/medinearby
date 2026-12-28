import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Clock,
  Navigation,
  List,
  Map as MapIcon,
  ArrowLeft,
  Phone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Store,
} from 'lucide-react';
import type { Booking, Medicine, Pharmacy, UserProfile } from '../types';
import { POPULAR_SEARCHES } from '../data/sampleData';
import {
  AvailabilityBadge,
  PrimaryButton,
  SafetyBanner,
  SecondaryButton,
} from '../components/ui';

export function SearchMedicineScreen({
  query,
  recentSearches,
  userMedicines,
  profile,
  onSearch,
  onRequestLocation,
  onSetManualPostal,
}: {
  query: string;
  recentSearches: string[];
  userMedicines: Medicine[];
  profile: UserProfile;
  onSearch: (term: string) => void;
  onRequestLocation: () => Promise<'granted' | 'denied'>;
  onSetManualPostal: (postal: string) => void;
}) {
  const [input, setInput] = useState(query);
  const [postalInput, setPostalInput] = useState(profile.postalCode);
  const [locStatus, setLocStatus] = useState<'idle' | 'asking' | 'denied' | 'granted'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSearch(input.trim());
  };

  const handleUseLocation = async () => {
    setLocStatus('asking');
    const res = await onRequestLocation();
    setLocStatus(res);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find medicine nearby</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Search sample pharmacy inventory and request a pickup reservation
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search medicine name (e.g. Metformin)"
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>
        <PrimaryButton type="submit">Search</PrimaryButton>
      </form>

      {/* Location Box */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <MapPin className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Searching near: {profile.locationLabel}
              </p>
              <p className="text-xs text-slate-500">
                Sharing your location helps sort pharmacies by distance and travel time.
              </p>
            </div>
          </div>
        </div>

        {locStatus === 'denied' && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Location permission was declined. Enter an area or postal code below instead.
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <SecondaryButton onClick={handleUseLocation} className="text-xs">
            <Navigation className="h-3.5 w-3.5 text-teal-700" />
            {locStatus === 'asking' ? 'Checking...' : 'Use current location'}
          </SecondaryButton>

          <div className="flex items-center gap-1.5 flex-1 min-w-[180px]">
            <input
              type="text"
              value={postalInput}
              onChange={(e) => setPostalInput(e.target.value)}
              placeholder="Postal code (e.g. 94103)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => onSetManualPostal(postalInput)}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Set
            </button>
          </div>
        </div>
      </div>

      {/* Your Medicines Quick Pick */}
      {userMedicines.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Your medicines
          </h2>
          <div className="flex flex-wrap gap-2">
            {userMedicines.map((m) => (
              <button
                key={m.id}
                onClick={() => onSearch(m.name)}
                className="rounded-xl bg-teal-50 border border-teal-200 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 transition cursor-pointer"
              >
                {m.name} ({m.strength})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent / Popular Searches */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {recentSearches.length > 0 ? 'Recent & popular searches' : 'Popular searches'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...recentSearches, ...POPULAR_SEARCHES])).map((term) => (
            <button
              key={term}
              onClick={() => onSearch(term)}
              className="rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      <SafetyBanner text="Demo mode: Pharmacy availability and prices shown are sample data and are not verified in real time." />
    </div>
  );
}

export function PharmacyResultsScreen({
  searchQuery,
  pharmacies,
  isLoading,
  onBack,
  onSelectPharmacy,
}: {
  searchQuery: string;
  pharmacies: Pharmacy[];
  isLoading: boolean;
  onBack: () => void;
  onSelectPharmacy: (pharmacy: Pharmacy) => void;
}) {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [openOnly, setOpenOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number>(10);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);

  const key = searchQuery.toLowerCase().trim();

  const filtered = pharmacies.filter((p) => {
    const item = p.inventory[key];
    if (openOnly && !p.isOpen) return false;
    if (p.distanceKm > maxDistance) return false;
    if (inStockOnly && (!item || item.status === 'out_of_stock')) return false;
    return true;
  });

  const selectedPinPharmacy = filtered.find((p) => p.id === selectedPinId) || filtered[0];

  return (
    <div className="space-y-4 pb-24 md:pb-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Results for “{searchQuery}”</h1>
            <p className="text-xs text-slate-500">
              {filtered.length} nearby {filtered.length === 1 ? 'pharmacy' : 'pharmacies'} (demo
              data)
            </p>
          </div>
        </div>

        {/* List / Map Toggle */}
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === 'list' ? 'bg-teal-700 text-white' : 'text-slate-600'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === 'map' ? 'bg-teal-700 text-white' : 'text-slate-600'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Map
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setOpenOnly(!openOnly)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
            openOnly
              ? 'bg-teal-700 border-teal-700 text-white'
              : 'bg-white border-slate-200 text-slate-700'
          }`}
        >
          Open now
        </button>
        <button
          onClick={() => setInStockOnly(!inStockOnly)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
            inStockOnly
              ? 'bg-teal-700 border-teal-700 text-white'
              : 'bg-white border-slate-200 text-slate-700'
          }`}
        >
          Available only
        </button>
        <select
          value={maxDistance}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
          className="rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <option value={10}>Any distance</option>
          <option value={1}>Within 1 km</option>
          <option value={2.5}>Within 2.5 km</option>
        </select>
      </div>

      {isLoading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
          <p className="text-sm font-medium">Checking nearby pharmacies...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">No matching pharmacies</p>
          <p className="text-xs text-slate-500">
            Try clearing your filters or searching for another medicine.
          </p>
        </div>
      ) : viewMode === 'map' ? (
        <div className="space-y-3">
          {/* Interactive Demo Map */}
          <div className="relative h-72 w-full rounded-2xl bg-slate-200/70 border border-slate-300 overflow-hidden">
            {/* Subtle map grid */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />
            <div className="absolute top-3 left-3 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs">
              Interactive Demo Map
            </div>

            {/* User pin */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: '50%', top: '50%' }}
            >
              <div className="h-4 w-4 rounded-full bg-sky-600 border-2 border-white shadow" />
              <span className="mt-0.5 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
                You
              </span>
            </div>

            {/* Pharmacy pins */}
            {filtered.map((p) => {
              const isSelected = selectedPinPharmacy?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPinId(p.id)}
                  style={{ left: `${p.mapX}%`, top: `${p.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-bold shadow-md transition cursor-pointer ${
                    isSelected
                      ? 'bg-teal-700 text-white scale-110 z-10'
                      : 'bg-white text-slate-900 border border-slate-300 hover:bg-teal-50'
                  }`}
                >
                  {p.distanceKm} km
                </button>
              );
            })}
          </div>

          {selectedPinPharmacy && (
            <PharmacyCard
              pharmacy={selectedPinPharmacy}
              medicineKey={key}
              onSelect={() => onSelectPharmacy(selectedPinPharmacy)}
            />
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <PharmacyCard
              key={p.id}
              pharmacy={p}
              medicineKey={key}
              onSelect={() => onSelectPharmacy(p)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PharmacyCard({
  pharmacy,
  medicineKey,
  onSelect,
}: {
  pharmacy: Pharmacy;
  medicineKey: string;
  onSelect: () => void;
}) {
  const item = pharmacy.inventory[medicineKey] || {
    status: 'out_of_stock' as const,
    updatedLabel: 'Demo data',
  };

  return (
    <div
      onClick={onSelect}
      className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-teal-400 transition cursor-pointer space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">{pharmacy.name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{pharmacy.address}</p>
        </div>
        <AvailabilityBadge status={item.status} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1 font-medium text-slate-800">
          <Navigation className="h-3.5 w-3.5 text-teal-700" />
          {pharmacy.distanceKm} km ({pharmacy.travelTimeMin} min)
        </span>
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            pharmacy.isOpen ? 'text-emerald-700' : 'text-rose-700'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          {pharmacy.isOpen ? 'Open' : 'Closed'}
        </span>
        <span>Pickup: {pharmacy.pickupHours}</span>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        {item.price !== undefined ? (
          <span className="text-xs font-semibold text-slate-900">
            Est. \${item.price.toFixed(2)}{' '}
            {item.unitLabel && <span className="font-normal text-slate-500">/ {item.unitLabel}</span>}
          </span>
        ) : (
          <span className="text-xs text-slate-500">Price not supplied</span>
        )}
        <span className="text-xs font-semibold text-teal-700">View &amp; reserve →</span>
      </div>
    </div>
  );
}

export function PharmacyDetailScreen({
  pharmacy,
  searchQuery,
  onBack,
  onProceedToReview,
}: {
  pharmacy: Pharmacy;
  searchQuery: string;
  onBack: () => void;
  onProceedToReview: (quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const key = searchQuery.toLowerCase().trim();
  const item = pharmacy.inventory[key] || {
    status: 'out_of_stock' as const,
    updatedLabel: 'Demo data',
  };

  return (
    <div className="space-y-5 pb-24 md:pb-8 max-w-2xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{pharmacy.name}</h1>
          <p className="text-xs text-slate-500">{pharmacy.address}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Requested medicine</p>
            <p className="text-base font-bold text-slate-900 capitalize">{searchQuery}</p>
          </div>
          <AvailabilityBadge status={item.status} />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
          <div>
            <p className="text-slate-500">Distance</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {pharmacy.distanceKm} km ({pharmacy.travelTimeMin} min)
            </p>
          </div>
          <div>
            <p className="text-slate-500">Pickup hours</p>
            <p className="font-semibold text-slate-900 mt-0.5">{pharmacy.pickupHours}</p>
          </div>
          <div>
            <p className="text-slate-500">Phone</p>
            <p className="font-semibold text-slate-900 mt-0.5 inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-teal-700" />
              {pharmacy.phone}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Estimated price</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {item.price !== undefined ? `\$${item.price.toFixed(2)}` : 'Not supplied'}
            </p>
          </div>
        </div>

        {item.status !== 'out_of_stock' && (
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Quantity to reserve (packs/units)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-lg border border-slate-300 text-sm font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                  className="h-8 w-8 rounded-lg border border-slate-300 text-sm font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <PrimaryButton onClick={() => onProceedToReview(quantity)} className="w-full">
              Review reservation request
            </PrimaryButton>
          </div>
        )}
      </div>

      <SafetyBanner text="A reservation request is not a completed purchase. Availability may change until the pharmacy confirms your request." />
    </div>
  );
}

export function BookingReviewScreen({
  pharmacy,
  medicineName,
  quantity,
  confirmedBooking,
  onBack,
  onConfirmBooking,
  onViewBookings,
}: {
  pharmacy: Pharmacy;
  medicineName: string;
  quantity: number;
  confirmedBooking?: Booking;
  onBack: () => void;
  onConfirmBooking: (pickupWindow: string) => void;
  onViewBookings: () => void;
}) {
  const [pickupWindow, setPickupWindow] = useState('Today, 2:00 PM – 4:00 PM');

  if (confirmedBooking) {
    return (
      <div className="space-y-5 pb-24 md:pb-8 max-w-xl mx-auto pt-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-4 shadow-xs">
          <div className="mx-auto h-14 w-14 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
              Reservation Requested
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Ref #{confirmedBooking.referenceCode}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Your request has been sent to {confirmedBooking.pharmacyName}.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Medicine</span>
              <span className="font-semibold text-slate-900">
                {confirmedBooking.medicineName} ({confirmedBooking.strength})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Quantity</span>
              <span className="font-semibold text-slate-900">{confirmedBooking.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pickup window</span>
              <span className="font-semibold text-slate-900">{confirmedBooking.pickupWindow}</span>
            </div>
          </div>

          <PrimaryButton onClick={onViewBookings} className="w-full">
            View My Bookings
          </PrimaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24 md:pb-8 max-w-xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Review reservation</h1>
          <p className="text-xs text-slate-500">Confirm your pickup details</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-700 shrink-0">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{pharmacy.name}</p>
            <p className="text-xs text-slate-500">{pharmacy.address}</p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Medicine</span>
            <span className="font-semibold text-slate-900 capitalize">{medicineName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Quantity</span>
            <span className="font-semibold text-slate-900">{quantity}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Preferred pickup window
          </label>
          <select
            value={pickupWindow}
            onChange={(e) => setPickupWindow(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
          >
            <option>Today, 2:00 PM – 4:00 PM</option>
            <option>Today, 4:00 PM – 6:00 PM</option>
            <option>Tomorrow, 9:00 AM – 11:00 AM</option>
          </select>
        </div>

        <SafetyBanner text="This reservation is not a completed purchase. Availability is not guaranteed until the pharmacy confirms your request." />

        <PrimaryButton onClick={() => onConfirmBooking(pickupWindow)} className="w-full">
          Submit reservation request
        </PrimaryButton>
      </div>
    </div>
  );
}
