import { Calendar, CheckCircle2, MapPin, Truck, XCircle } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { BookingStatus } from '../types/ecosort';

export function ProviderDashboardPage() {
  const {
    bookings,
    providers,
    updateBookingStatus,
    toggleProviderAvailability,
  } = useEcoSort();

  const activeProvider = providers[0];
  const pendingRequests = bookings.filter((b) => b.status === 'Pending');
  const assignedJobs = bookings.filter(
    (b) =>
      b.status === 'Confirmed' ||
      b.status === 'Assigned' ||
      b.status === 'Pickup in Progress'
  );
  const completedJobs = bookings.filter((b) => b.status === 'Collected');

  const getNextStatus = (status: BookingStatus): BookingStatus | null => {
    if (status === 'Confirmed') return 'Assigned';
    if (status === 'Assigned') return 'Pickup in Progress';
    if (status === 'Pickup in Progress') return 'Collected';
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#27845A]">
            Service Provider Operations Portal (Demo)
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38] mt-1">
            {activeProvider.name}
          </h1>
          <p className="text-sm text-[#465E51] mt-0.5">
            {activeProvider.zone} · Daily capacity:{' '}
            <strong className="tabular-nums">{activeProvider.dailyCapacityKg} kg</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleProviderAvailability(activeProvider.id)}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer shrink-0 ${
            activeProvider.available
              ? 'bg-[#A9C8A5]/30 border-[#27845A] text-[#174D38]'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {activeProvider.available
            ? 'Accepting New Requests'
            : 'Availability Paused'}
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">Incoming Pending Requests</p>
          <p className="font-heading text-3xl font-bold text-[#174D38] mt-1 tabular-nums">
            {pendingRequests.length}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">Active Assigned Pickups</p>
          <p className="font-heading text-3xl font-bold text-[#27845A] mt-1 tabular-nums">
            {assignedJobs.length}
          </p>
        </div>
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <p className="text-xs text-[#556B5E]">Completed Pickups</p>
          <p className="font-heading text-3xl font-bold text-[#174D38] mt-1 tabular-nums">
            {completedJobs.length}
          </p>
        </div>
      </div>

      {/* Incoming Requests */}
      <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#174D38]">
          Incoming Collection Requests
        </h2>
        {pendingRequests.length === 0 ? (
          <p className="text-sm text-[#556B5E]">
            No pending requests right now. Book a new pickup from the Resident role to see it arrive here!
          </p>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((bk) => (
              <div
                key={bk.id}
                className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#27845A] tabular-nums">
                    {bk.bookingCode} · {bk.userName}
                  </p>
                  <p className="font-heading text-base font-bold text-[#174D38]">
                    {bk.wasteType} ({bk.estimatedWeightKg} kg)
                  </p>
                  <p className="text-xs text-[#465E51] flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#27845A]" />
                      {bk.preferredDate} · {bk.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#27845A]" />
                      {bk.address}
                    </span>
                  </p>
                  {bk.instructions && (
                    <p className="text-xs text-[#556B5E]">
                      Note: {bk.instructions}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateBookingStatus(bk.id, 'Confirmed', activeProvider.id)
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#27845A] hover:bg-[#174D38] text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Accept Pickup</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(bk.id, 'Cancelled')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Assigned Schedule */}
      <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#174D38]">
          Assigned Schedule & Live Status Updates
        </h2>
        {assignedJobs.length === 0 ? (
          <p className="text-sm text-[#556B5E]">No active pickups assigned.</p>
        ) : (
          <div className="space-y-3">
            {assignedJobs.map((bk) => {
              const nextStatus = getNextStatus(bk.status);
              return (
                <div
                  key={bk.id}
                  className="p-4 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#174D38] tabular-nums">
                        {bk.bookingCode}
                      </span>
                      <span className="font-semibold text-[#27845A]">
                        {bk.status}
                      </span>
                    </div>
                    <p className="font-heading text-base font-bold text-[#174D38]">
                      {bk.wasteType} ({bk.estimatedWeightKg} kg) — {bk.address}
                    </p>
                    <p className="text-xs text-[#556B5E]">
                      {bk.preferredDate} · {bk.timeSlot}
                    </p>
                  </div>

                  {nextStatus && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(bk.id, nextStatus)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Advance to {nextStatus}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
