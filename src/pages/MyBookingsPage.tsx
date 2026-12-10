import { useState } from 'react';
import { Calendar, MapPin, Plus, Truck, X } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { BookingStatus, CollectionBooking } from '../types/ecosort';

const LIFECYCLE_STEPS: BookingStatus[] = [
  'Pending',
  'Confirmed',
  'Assigned',
  'Pickup in Progress',
  'Collected',
];

export function MyBookingsPage() {
  const { bookings, rescheduleBooking, cancelBooking, navigate } = useEcoSort();
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [rescheduleTarget, setRescheduleTarget] =
    useState<CollectionBooking | null>(null);
  const [nextDate, setNextDate] = useState('');
  const [nextSlot, setNextSlot] = useState('');
  const [cancelTarget, setCancelTarget] = useState<CollectionBooking | null>(null);

  const visible = bookings.filter((b) =>
    filterStatus === 'All' ? true : b.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
            My Bookings
          </h1>
          <p className="text-sm text-[#465E51] mt-1">
            Track collection progress, reschedule pickups, or cancel active requests. (Simulated dispatch in Demo Mode)
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('book')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#174D38] text-white text-sm font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Booking</span>
        </button>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...LIFECYCLE_STEPS, 'Cancelled'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              filterStatus === status
                ? 'bg-[#174D38] text-white border-[#174D38]'
                : 'bg-white text-[#465E51] border-[#DCE5D9] hover:border-[#27845A]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-10 text-center space-y-3">
          <p className="font-heading text-lg font-semibold text-[#174D38]">
            No bookings in this view
          </p>
          <button
            type="button"
            onClick={() => navigate('book')}
            className="px-4 py-2 rounded-xl bg-[#27845A] text-white text-xs font-semibold cursor-pointer"
          >
            Book a Waste Pickup
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((bk) => {
            const activeStepIdx = LIFECYCLE_STEPS.indexOf(bk.status);
            const isTerminal =
              bk.status === 'Collected' || bk.status === 'Cancelled';

            return (
              <div
                key={bk.id}
                className="bg-white border border-[#DCE5D9] rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#556B5E]">
                      <span className="font-bold text-[#174D38] tabular-nums">
                        {bk.bookingCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{bk.isDemoSeed ? 'Demo Seed' : 'Live Booking'}</span>
                      {bk.assignedProviderName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Provider: {bk.assignedProviderName}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-heading text-lg font-bold text-[#174D38] mt-1">
                      {bk.wasteType} ({bk.estimatedWeightKg} kg)
                    </h2>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-semibold self-start sm:self-center ${
                      bk.status === 'Collected'
                        ? 'bg-[#A9C8A5]/35 text-[#174D38]'
                        : bk.status === 'Cancelled'
                          ? 'bg-rose-50 text-rose-800'
                          : 'bg-[#F7F8F1] border border-[#DCE5D9] text-[#27845A]'
                    }`}
                  >
                    {bk.status}
                  </span>
                </div>

                {/* Lifecycle Stepper */}
                {bk.status !== 'Cancelled' && (
                  <div className="grid grid-cols-5 gap-1.5 pt-1">
                    {LIFECYCLE_STEPS.map((stepName, idx) => {
                      const reached = activeStepIdx >= idx;
                      return (
                        <div key={stepName} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              reached ? 'bg-[#27845A]' : 'bg-[#E8EFE6]'
                            }`}
                          />
                          <p
                            className={`text-[10px] font-medium truncate ${
                              reached ? 'text-[#174D38]' : 'text-[#556B5E]'
                            }`}
                          >
                            {stepName}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E8EFE6] text-xs text-[#465E51]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#27845A]" />
                      {bk.preferredDate} · {bk.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#27845A]" />
                      {bk.address}
                    </span>
                    {bk.recommendedVehicle && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#174D38]">
                        <Truck className="w-3.5 h-3.5 text-[#27845A]" />
                        {bk.recommendedVehicle}
                        {bk.estimatedVolumeLabel ? ` (${bk.estimatedVolumeLabel})` : ''}
                      </span>
                    )}
                  </div>

                  {!isTerminal && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleTarget(bk);
                          setNextDate(bk.preferredDate);
                          setNextSlot(bk.timeSlot);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#F7F8F1] border border-[#DCE5D9] hover:border-[#27845A] font-semibold text-[#174D38] cursor-pointer"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(bk)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 font-semibold text-rose-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#174D38]">
                Reschedule {rescheduleTarget.bookingCode}
              </h2>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="p-1 text-[#556B5E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">New Date</label>
                <input
                  type="date"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Time Slot</label>
                <select
                  value={nextSlot}
                  onChange={(e) => setNextSlot(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                >
                  <option value="08:00 AM – 10:00 AM">08:00 AM – 10:00 AM</option>
                  <option value="09:00 AM – 12:00 PM">09:00 AM – 12:00 PM</option>
                  <option value="02:00 PM – 05:00 PM">02:00 PM – 05:00 PM</option>
                  <option value="05:00 PM – 07:30 PM">05:00 PM – 07:30 PM</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE5D9] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  rescheduleBooking(rescheduleTarget.id, nextDate, nextSlot);
                  setRescheduleTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#174D38] text-white text-xs font-semibold cursor-pointer"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              Cancel {cancelTarget.bookingCode}?
            </h2>
            <p className="text-sm text-[#465E51]">
              Are you sure you want to cancel your {cancelTarget.wasteType} pickup scheduled for {cancelTarget.preferredDate}?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE5D9] text-xs font-semibold cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelBooking(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
