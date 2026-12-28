import React, { useState } from 'react';
import { Pill, BellRing, MapPin, ShieldCheck, ArrowRight, UserPlus } from 'lucide-react';
import type { UserProfile } from '../types';
import { PrimaryButton, SecondaryButton, SafetyBanner } from '../components/ui';

export function WelcomeScreen({
  onGetStarted,
  onSkipToDemo,
}: {
  onGetStarted: () => void;
  onSkipToDemo: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200/80 p-7 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm">
            <Pill className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">MediNearby</h1>
            <p className="text-xs font-medium text-teal-700">Simple medicine care &amp; pickup</p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-900 leading-snug">
            Stay on top of your medicines and find them nearby.
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Built for patients and caregivers to track daily doses, get gentle reminders, and reserve
            medicines at local pharmacies.
          </p>
        </div>

        <div className="space-y-3.5 pt-1">
          <div className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
            <BellRing className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Clear daily reminders</p>
              <p className="text-xs text-slate-600">
                Mark doses as taken, skipped, or snoozed and spot low stock early.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
            <MapPin className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Nearby pharmacy pickup</p>
              <p className="text-xs text-slate-600">
                Check sample availability, compare pickup hours, and request a reservation.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
            <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Private by default</p>
              <p className="text-xs text-slate-600">
                Hide medicine names on lock-screen previews and share location only when searching.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <PrimaryButton onClick={onGetStarted} className="w-full">
            Create profile
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
          <SecondaryButton onClick={onSkipToDemo} className="w-full">
            Explore with sample data
          </SecondaryButton>
        </div>

        <SafetyBanner text="MediNearby helps you organize your schedule. Always follow your clinician’s or pharmacist’s instructions." />
      </div>
    </div>
  );
}

export function AuthProfileScreen({
  profile,
  onSaveProfile,
  onBack,
}: {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [postalCode, setPostalCode] = useState(profile.postalCode);
  const [caregiverName, setCaregiverName] = useState(profile.caregiverName || '');
  const [caregiverPhone, setCaregiverPhone] = useState(profile.caregiverPhone || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }
    onSaveProfile({
      ...profile,
      name: name.trim(),
      phone: phone.trim(),
      postalCode: postalCode.trim() || '94103',
      locationLabel: postalCode.trim() ? `Area ${postalCode.trim()}` : profile.locationLabel,
      locationMode: 'manual',
      caregiverName: caregiverName.trim() || undefined,
      caregiverPhone: caregiverPhone.trim() || undefined,
      onboardingCompleted: true,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200/80 p-7 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Your MediNearby profile</h1>
            <p className="text-xs text-slate-500">Used for reminders and pharmacy pickup requests</p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone number *
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +1 (555) 234-8910"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Area or postal code (optional)
            </label>
            <input
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="e.g. 94103"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              You can search pharmacies by postal code without sharing live GPS location.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <p className="text-xs font-semibold text-slate-800">
              Caregiver contact (optional)
            </p>
            <input
              type="text"
              value={caregiverName}
              onChange={(e) => setCaregiverName(e.target.value)}
              placeholder="Caregiver name (e.g. Priya Sharma)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <input
              type="tel"
              value={caregiverPhone}
              onChange={(e) => setCaregiverPhone(e.target.value)}
              placeholder="Caregiver phone number"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <SecondaryButton onClick={onBack} className="flex-1">
              Back
            </SecondaryButton>
            <PrimaryButton type="submit" className="flex-[2]">
              Continue to Home
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
