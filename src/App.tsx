import { useEffect, useState } from 'react';
import type {
  Booking,
  BookingStatus,
  DoseEvent,
  Medicine,
  Pharmacy,
  ScreenId,
  UserProfile,
} from './types';
import {
  INITIAL_BOOKINGS,
  INITIAL_DOSE_EVENTS,
  INITIAL_MEDICINES,
  INITIAL_PROFILE,
  SAMPLE_PHARMACIES,
  todayStr,
} from './data/sampleData';
import { DesktopSidebar, MobileBottomNav } from './components/Navigation';
import { AuthProfileScreen, WelcomeScreen } from './screens/OnboardingScreens';
import { HomeScreen } from './screens/HomeScreen';
import {
  AddEditMedicineScreen,
  MedicineDetailScreen,
  ScheduleScreen,
} from './screens/MedicineScreens';
import {
  BookingReviewScreen,
  PharmacyDetailScreen,
  PharmacyResultsScreen,
  SearchMedicineScreen,
} from './screens/PharmacyScreens';
import {
  BookingsScreen,
  SettingsScreen,
} from './screens/BookingsAndSettingsScreens';

function usePersistedState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [key, state]);

  return [state, setState];
}

export function App() {
  const [profile, setProfile] = usePersistedState<UserProfile>('mn_profile_v1', INITIAL_PROFILE);
  const [medicines, setMedicines] = usePersistedState<Medicine[]>('mn_meds_v1', INITIAL_MEDICINES);
  const [doseEvents, setDoseEvents] = usePersistedState<DoseEvent[]>('mn_doses_v1', INITIAL_DOSE_EVENTS);
  const [bookings, setBookings] = usePersistedState<Booking[]>('mn_bookings_v1', INITIAL_BOOKINGS);
  const [recentSearches, setRecentSearches] = usePersistedState<string[]>('mn_searches_v1', []);

  const [screen, setScreen] = useState<ScreenId>(() =>
    profile.onboardingCompleted ? 'home' : 'welcome'
  );
  const [selectedMedicineId, setSelectedMedicineId] = useState<string | null>(null);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | undefined>(undefined);

  // Pharmacy search & booking flow state
  const [searchQuery, setSearchQuery] = useState('Metformin');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy>(SAMPLE_PHARMACIES[0]);
  const [bookingQty, setBookingQty] = useState(1);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | undefined>(undefined);

  const activeBookingsCount = bookings.filter(
    (b) => b.status !== 'Picked up' && b.status !== 'Cancelled'
  ).length;

  const handleUpdateDoseStatus = (doseId: string, status: DoseEvent['status']) => {
    const nowTime = new Date().toTimeString().slice(0, 5);
    setDoseEvents((prev) =>
      prev.map((d) => (d.id === doseId ? { ...d, status, updatedAt: nowTime } : d))
    );
  };

  const handleSaveMedicine = (medData: Omit<Medicine, 'id'> & { id?: string }) => {
    if (medData.id) {
      setMedicines((prev) =>
        prev.map((m) => (m.id === medData.id ? ({ ...medData, id: m.id } as Medicine) : m))
      );
      setSelectedMedicineId(medData.id);
      setScreen('medicine-detail');
    } else {
      const newId = `med-${Date.now()}`;
      const newMed: Medicine = { ...medData, id: newId };
      setMedicines((prev) => [...prev, newMed]);

      // Create today's dose events for the new medicine
      const newDoses: DoseEvent[] = newMed.times.map((t, idx) => ({
        id: `dose-${Date.now()}-${idx}`,
        medicineId: newId,
        date: todayStr(),
        scheduledTime: t,
        status: 'pending',
      }));
      setDoseEvents((prev) => [...prev, ...newDoses]);
      setScreen('schedule');
    }
    setEditingMedicine(undefined);
  };

  const handleTogglePauseMedicine = (id: string) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isPaused: !m.isPaused } : m))
    );
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    setDoseEvents((prev) => prev.filter((d) => d.medicineId !== id));
    setSelectedMedicineId(null);
    setScreen('schedule');
  };

  const handleSearch = (term: string) => {
    setSearchQuery(term);
    setRecentSearches((prev) => [term, ...prev.filter((t) => t !== term)].slice(0, 5));
    setIsSearching(true);
    setScreen('pharmacy-results');
    setTimeout(() => setIsSearching(false), 350);
  };

  const handleRequestLocation = async (): Promise<'granted' | 'denied'> => {
    if (!navigator.geolocation) return 'denied';
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => {
          setProfile((p) => ({
            ...p,
            locationMode: 'live',
            locationLabel: 'Current location (Nearby)',
          }));
          resolve('granted');
        },
        () => resolve('denied'),
        { timeout: 4000 }
      );
    });
  };

  const handleConfirmBooking = (pickupWindow: string) => {
    const matchedMed = medicines.find(
      (m) => m.name.toLowerCase() === searchQuery.toLowerCase().trim()
    );
    const inv = selectedPharmacy.inventory[searchQuery.toLowerCase().trim()];
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      referenceCode: `MN-${Math.floor(1000 + Math.random() * 9000)}`,
      pharmacyId: selectedPharmacy.id,
      pharmacyName: selectedPharmacy.name,
      pharmacyAddress: selectedPharmacy.address,
      medicineName: searchQuery,
      strength: matchedMed?.strength || 'Standard',
      quantity: bookingQty,
      pickupWindow,
      status: 'Requested',
      createdAt: 'Just now',
      allowsCancellation: selectedPharmacy.allowsCancellation,
      estimatedPrice: inv?.price,
    };
    setBookings((prev) => [newBooking, ...prev]);
    setConfirmedBooking(newBooking);
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
    );
  };

  const handleAdvanceDemoStatus = (id: string, nextStatus: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b))
    );
  };

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        onGetStarted={() => setScreen('auth')}
        onSkipToDemo={() => {
          setProfile((p) => ({ ...p, onboardingCompleted: true }));
          setScreen('home');
        }}
      />
    );
  }

  if (screen === 'auth') {
    return (
      <AuthProfileScreen
        profile={profile}
        onSaveProfile={(updated) => {
          setProfile(updated);
          setScreen('home');
        }}
        onBack={() => setScreen('welcome')}
      />
    );
  }

  const selectedMedicine = medicines.find((m) => m.id === selectedMedicineId);

  return (
    <div className="min-h-screen bg-slate-50">
      <DesktopSidebar
        currentScreen={screen}
        onNavigate={setScreen}
        activeBookingsCount={activeBookingsCount}
      />

      <main className="md:pl-64">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
          {screen === 'home' && (
            <HomeScreen
              profile={profile}
              medicines={medicines}
              doseEvents={doseEvents}
              bookings={bookings}
              onNavigate={setScreen}
              onUpdateDoseStatus={handleUpdateDoseStatus}
              onSelectMedicine={(id) => {
                setSelectedMedicineId(id);
                setScreen('medicine-detail');
              }}
              onQuickSearchMedicine={(name) => handleSearch(name)}
            />
          )}

          {screen === 'add-medicine' && (
            <AddEditMedicineScreen
              existingMedicine={editingMedicine}
              onSave={handleSaveMedicine}
              onCancel={() => {
                setEditingMedicine(undefined);
                setScreen(selectedMedicineId ? 'medicine-detail' : 'schedule');
              }}
            />
          )}

          {screen === 'medicine-detail' && selectedMedicine && (
            <MedicineDetailScreen
              medicine={selectedMedicine}
              doseEvents={doseEvents}
              onBack={() => setScreen('schedule')}
              onEdit={() => {
                setEditingMedicine(selectedMedicine);
                setScreen('add-medicine');
              }}
              onTogglePause={() => handleTogglePauseMedicine(selectedMedicine.id)}
              onDelete={() => handleDeleteMedicine(selectedMedicine.id)}
              onFindNearby={() => handleSearch(selectedMedicine.name)}
            />
          )}

          {screen === 'schedule' && (
            <ScheduleScreen
              medicines={medicines}
              doseEvents={doseEvents}
              profile={profile}
              onUpdateDoseStatus={handleUpdateDoseStatus}
              onAddMedicine={() => {
                setEditingMedicine(undefined);
                setScreen('add-medicine');
              }}
              onSelectMedicine={(id) => {
                setSelectedMedicineId(id);
                setScreen('medicine-detail');
              }}
              onOpenSettings={() => setScreen('settings')}
            />
          )}

          {screen === 'search' && (
            <SearchMedicineScreen
              query={searchQuery}
              recentSearches={recentSearches}
              userMedicines={medicines}
              profile={profile}
              onSearch={handleSearch}
              onRequestLocation={handleRequestLocation}
              onSetManualPostal={(postal) =>
                setProfile((p) => ({
                  ...p,
                  postalCode: postal,
                  locationMode: 'manual',
                  locationLabel: postal ? `Area ${postal}` : p.locationLabel,
                }))
              }
            />
          )}

          {screen === 'pharmacy-results' && (
            <PharmacyResultsScreen
              searchQuery={searchQuery}
              pharmacies={SAMPLE_PHARMACIES}
              isLoading={isSearching}
              onBack={() => setScreen('search')}
              onSelectPharmacy={(pharmacy) => {
                setSelectedPharmacy(pharmacy);
                setScreen('pharmacy-detail');
              }}
            />
          )}

          {screen === 'pharmacy-detail' && (
            <PharmacyDetailScreen
              pharmacy={selectedPharmacy}
              searchQuery={searchQuery}
              onBack={() => setScreen('pharmacy-results')}
              onProceedToReview={(qty) => {
                setBookingQty(qty);
                setConfirmedBooking(undefined);
                setScreen('booking-review');
              }}
            />
          )}

          {screen === 'booking-review' && (
            <BookingReviewScreen
              pharmacy={selectedPharmacy}
              medicineName={searchQuery}
              quantity={bookingQty}
              confirmedBooking={confirmedBooking}
              onBack={() => setScreen('pharmacy-detail')}
              onConfirmBooking={handleConfirmBooking}
              onViewBookings={() => setScreen('bookings')}
            />
          )}

          {screen === 'bookings' && (
            <BookingsScreen
              bookings={bookings}
              onCancelBooking={handleCancelBooking}
              onAdvanceDemoStatus={handleAdvanceDemoStatus}
              onFindMedicine={() => setScreen('search')}
            />
          )}

          {screen === 'settings' && (
            <SettingsScreen profile={profile} onSaveProfile={setProfile} />
          )}
        </div>
      </main>

      <MobileBottomNav
        currentScreen={screen}
        onNavigate={setScreen}
        activeBookingsCount={activeBookingsCount}
      />
    </div>
  );
}

export default App;
