import { FormEvent, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import {
  BookingStatus,
  WasteCategory8,
  WasteReportStatus,
} from '../types/ecosort';

export function AdminDashboardPage() {
  const {
    bookings,
    providers,
    reports,
    centres,
    listings,
    updateBookingStatus,
    toggleProviderAvailability,
    updateReportStatus,
    toggleCentreVerified,
    addCentre,
  } = useEcoSort();

  const [tab, setTab] = useState<'bookings' | 'reports' | 'centres' | 'accounts'>(
    'bookings'
  );

  const [newCentreName, setNewCentreName] = useState('');
  const [newCentreCity, setNewCentreCity] = useState('Greenwood');
  const [newCentrePin, setNewCentrePin] = useState('560001');
  const [newCentreAddr, setNewCentreAddr] = useState('');

  const handleAddCentre = (e: FormEvent) => {
    e.preventDefault();
    if (!newCentreName.trim() || !newCentreAddr.trim()) return;
    addCentre({
      name: newCentreName.trim(),
      address: newCentreAddr.trim(),
      city: newCentreCity.trim(),
      postalCode: newCentrePin.trim(),
      distanceKm: 2.5,
      acceptedCategories: ['Dry/Recyclable', 'Plastic', 'Paper & Cardboard'] as WasteCategory8[],
      openingHours: 'Mon–Sat · 9:00 AM – 5:00 PM',
      contactInfo: 'Admin Added Demo Entry',
      verified: true,
    });
    setNewCentreName('');
    setNewCentreAddr('');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#27845A]">
          Platform Administration Console (Demo)
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38] mt-1">
          Admin Dashboard
        </h1>
      </div>

      {/* Platform Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">Total Bookings</p>
          <p className="font-heading text-3xl font-bold text-[#174D38] mt-1 tabular-nums">
            {bookings.length}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">Waste Reports</p>
          <p className="font-heading text-3xl font-bold text-[#27845A] mt-1 tabular-nums">
            {reports.length}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">Recycling Centres</p>
          <p className="font-heading text-3xl font-bold text-[#174D38] mt-1 tabular-nums">
            {centres.length}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">EcoExchange Listings</p>
          <p className="font-heading text-3xl font-bold text-[#27845A] mt-1 tabular-nums">
            {listings.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'bookings', label: 'Manage Bookings' },
          { id: 'reports', label: 'Community Reports' },
          { id: 'centres', label: 'Recycling Centres' },
          { id: 'accounts', label: 'Providers & Accounts' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() =>
              setTab(t.id as 'bookings' | 'reports' | 'centres' | 'accounts')
            }
            className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              tab === t.id
                ? 'bg-[#174D38] text-white border-[#174D38]'
                : 'bg-white text-[#465E51] border-[#DCE5D9]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'bookings' && (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#174D38]">
            All Collection Bookings
          </h2>
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-[#174D38] tabular-nums">
                  {bk.bookingCode} · {bk.userName}
                </p>
                <p className="text-sm font-semibold">
                  {bk.wasteType} ({bk.estimatedWeightKg} kg) — {bk.preferredDate}
                </p>
                <p className="text-xs text-[#556B5E]">{bk.address}</p>
              </div>
              <select
                value={bk.status}
                onChange={(e) =>
                  updateBookingStatus(
                    bk.id,
                    e.target.value as BookingStatus,
                    providers[0]?.id
                  )
                }
                className="px-3 py-2 rounded-xl border border-[#DCE5D9] bg-white text-xs font-semibold text-[#174D38] cursor-pointer"
              >
                {[
                  'Pending',
                  'Confirmed',
                  'Assigned',
                  'Pickup in Progress',
                  'Collected',
                  'Cancelled',
                ].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#174D38]">
            Community Waste Reports
          </h2>
          {reports.map((rpt) => (
            <div
              key={rpt.id}
              className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-[#174D38] tabular-nums">
                  {rpt.reportCode} · {rpt.issueCategory}
                </p>
                <p className="text-sm font-medium text-[#1E3028]">
                  {rpt.description}
                </p>
                <p className="text-xs text-[#556B5E]">{rpt.location}</p>
              </div>
              <select
                value={rpt.status}
                onChange={(e) =>
                  updateReportStatus(rpt.id, e.target.value as WasteReportStatus)
                }
                className="px-3 py-2 rounded-xl border border-[#DCE5D9] bg-white text-xs font-semibold text-[#174D38] cursor-pointer"
              >
                {['Submitted', 'Under Review', 'Assigned', 'Resolved'].map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'centres' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddCentre}
            className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-3"
          >
            <h2 className="font-heading text-base font-bold text-[#174D38]">
              Add Demo Recycling Centre Listing
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newCentreName}
                onChange={(e) => setNewCentreName(e.target.value)}
                placeholder="Centre Name"
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
              />
              <input
                type="text"
                value={newCentreAddr}
                onChange={(e) => setNewCentreAddr(e.target.value)}
                placeholder="Address (Demo)"
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
              />
              <input
                type="text"
                value={newCentreCity}
                onChange={(e) => setNewCentreCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCentrePin}
                  onChange={(e) => setNewCentrePin(e.target.value)}
                  placeholder="PIN/ZIP"
                  className="w-24 px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                />
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#174D38] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              Verify / Approve Centres
            </h2>
            {centres.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#174D38]">{c.name}</p>
                  <p className="text-xs text-[#465E51]">
                    {c.address} · {c.city} ({c.postalCode})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCentreVerified(c.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    c.verified
                      ? 'bg-[#A9C8A5]/30 border-[#27845A] text-[#174D38]'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{c.verified ? 'Verified' : 'Approve Centre'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'accounts' && (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#174D38]">
            Registered Service Providers (Demo)
          </h2>
          {providers.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-[#174D38]">{p.name}</p>
                <p className="text-xs text-[#465E51]">
                  {p.zone} · Completed: {p.completedPickups} · Capacity: {p.dailyCapacityKg} kg/day
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleProviderAvailability(p.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  p.available
                    ? 'bg-[#A9C8A5]/30 border-[#27845A] text-[#174D38]'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {p.available ? 'Active' : 'Suspended / Paused'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
