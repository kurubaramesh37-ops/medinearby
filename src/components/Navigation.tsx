import React from 'react';
import { Home, CalendarClock, Search, ClipboardList, User, Pill } from 'lucide-react';
import type { ScreenId } from '../types';

interface NavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  activeBookingsCount: number;
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'schedule', label: 'Reminders', icon: CalendarClock },
  { id: 'search', label: 'Find', icon: Search },
  { id: 'bookings', label: 'Bookings', icon: ClipboardList },
  { id: 'settings', label: 'Profile', icon: User },
];

export function DesktopSidebar({ currentScreen, onNavigate, activeBookingsCount }: NavProps) {
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200 z-30">
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-slate-100">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
          <Pill className="h-5 w-5" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-slate-900">MediNearby</span>
          <p className="text-[11px] font-medium text-teal-700">Reminders &amp; Pickup</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentScreen === item.id ||
            (item.id === 'search' &&
              (currentScreen === 'pharmacy-results' ||
                currentScreen === 'pharmacy-detail' ||
                currentScreen === 'booking-review')) ||
            (item.id === 'schedule' &&
              (currentScreen === 'add-medicine' || currentScreen === 'medicine-detail'));

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-teal-50 text-teal-900 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {item.id === 'bookings' && activeBookingsCount > 0 && (
                <span className="rounded-full bg-teal-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {activeBookingsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 m-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
        <p className="font-semibold text-slate-800 mb-1">Demo Mode</p>
        <p>Sample medicines &amp; pharmacy inventory are shown for demonstration.</p>
      </div>
    </aside>
  );
}

export function MobileBottomNav({ currentScreen, onNavigate, activeBookingsCount }: NavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 z-30 pb-safe">
      <div className="grid grid-cols-5 h-16">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentScreen === item.id ||
            (item.id === 'search' &&
              (currentScreen === 'pharmacy-results' ||
                currentScreen === 'pharmacy-detail' ||
                currentScreen === 'booking-review')) ||
            (item.id === 'schedule' &&
              (currentScreen === 'add-medicine' || currentScreen === 'medicine-detail'));

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition cursor-pointer ${
                isActive ? 'text-teal-700 font-semibold' : 'text-slate-500'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                {item.id === 'bookings' && activeBookingsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal-700 px-1 text-[10px] font-bold text-white">
                    {activeBookingsCount}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
