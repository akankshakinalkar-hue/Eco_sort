import { FormEvent, useState } from 'react';
import { LogOut, RotateCcw, Save } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';

export function ProfileSettingsPage() {
  const {
    currentUser,
    scans,
    bookings,
    totalEcoPoints,
    quizBestScore,
    updateProfile,
    resetDemoData,
    logout,
  } = useEcoSort();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [city, setCity] = useState(currentUser?.city ?? '');
  const [pickupReminders, setPickupReminders] = useState(
    currentUser?.notificationPrefs.pickupReminders ?? true
  );
  const [challengeAlerts, setChallengeAlerts] = useState(
    currentUser?.notificationPrefs.challengeAlerts ?? true
  );
  const [communityUpdates, setCommunityUpdates] = useState(
    currentUser?.notificationPrefs.communityUpdates ?? true
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      city: city.trim(),
      notificationPrefs: {
        pickupReminders,
        challengeAlerts,
        communityUpdates,
      },
    });
  };

  const completedPickups = bookings.filter(
    (b) => b.status === 'Collected'
  ).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
          My Profile & Settings
        </h1>
        <p className="text-sm text-[#465E51] mt-1">
          Manage your EcoSort profile, lifetime sustainability stats, and notification preferences.
        </p>
      </div>

      {/* Lifetime Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-4">
          <p className="text-xs text-[#556B5E]">Total Scans</p>
          <p className="font-heading text-2xl font-bold text-[#174D38] tabular-nums mt-1">
            {scans.length}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-4">
          <p className="text-xs text-[#556B5E]">Completed Pickups</p>
          <p className="font-heading text-2xl font-bold text-[#27845A] tabular-nums mt-1">
            {completedPickups}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-4">
          <p className="text-xs text-[#556B5E]">Eco Points</p>
          <p className="font-heading text-2xl font-bold text-[#174D38] tabular-nums mt-1">
            {totalEcoPoints}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-4">
          <p className="text-xs text-[#556B5E]">Best Quiz Score</p>
          <p className="font-heading text-2xl font-bold text-[#27845A] tabular-nums mt-1">
            {quizBestScore !== null ? `${quizBestScore}%` : '—'}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-[#E8EFE6]">
          <div className="w-14 h-14 rounded-2xl bg-[#174D38] text-white font-heading text-xl font-bold flex items-center justify-center">
            {currentUser?.avatarInitials ?? 'ES'}
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              {currentUser?.name}
            </h2>
            <p className="text-xs text-[#556B5E]">
              {currentUser?.email} · Role: <span className="capitalize font-semibold">{currentUser?.role}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City / Zone</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <p className="text-xs font-bold text-[#174D38]">
            Notification Preferences
          </p>
          {[
            {
              label: 'Doorstep pickup reminders',
              checked: pickupReminders,
              onChange: setPickupReminders,
            },
            {
              label: 'Daily & weekly EcoChallenge alerts',
              checked: challengeAlerts,
              onChange: setChallengeAlerts,
            },
            {
              label: 'Community waste report updates',
              checked: communityUpdates,
              onChange: setCommunityUpdates,
            },
          ].map((pref) => (
            <label
              key={pref.label}
              className="flex items-center justify-between p-3 rounded-xl bg-[#F7F8F1] border border-[#E8EFE6] cursor-pointer text-sm"
            >
              <span>{pref.label}</span>
              <input
                type="checkbox"
                checked={pref.checked}
                onChange={(e) => pref.onChange(e.target.checked)}
                className="w-4 h-4 accent-[#174D38]"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E8EFE6]">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] text-xs font-semibold text-[#1E3028] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>

      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              Reset all Demo Mode data?
            </h2>
            <p className="text-sm text-[#465E51]">
              This restores starter bookings, scans, EcoExchange listings, reports, and points ledger back to defaults.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE5D9] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#174D38] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
