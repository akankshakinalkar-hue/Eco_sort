import { FormEvent, useMemo, useState } from 'react';
import { CalendarDays, Plus, Trash2, X } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';

const DECEMBER_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const WEEK_DAYS = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];

export function CollectionCalendarPage() {
  const { calendarEvents, addCalendarEvent, deleteCalendarEvent } =
    useEcoSort();
  const [viewMode, setViewMode] = useState<'monthly' | 'weekly'>('monthly');
  const [selectedDate, setSelectedDate] = useState('2026-12-09');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-12');
  const [time, setTime] = useState('08:30 AM');
  const [category, setCategory] = useState('Dry Waste');
  const [notes, setNotes] = useState('');

  const eventsByDate = useMemo(() => {
    const map: Record<string, typeof calendarEvents> = {};
    for (const ev of calendarEvents) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [calendarEvents]);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    addCalendarEvent({
      title: title.trim(),
      date,
      time: time.trim() || '09:00 AM',
      type: 'reminder',
      category,
      notes: notes.trim(),
    });
    setTitle('');
    setNotes('');
    setModalOpen(false);
  };

  const selectedEvents = eventsByDate[selectedDate] ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
            Collection Calendar
          </h1>
          <p className="text-sm text-[#465E51] mt-1">
            View scheduled pickups, recurring wet/dry routes, e-waste drives, and personal reminders (December 2026).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-white border border-[#DCE5D9] rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'monthly'
                  ? 'bg-[#174D38] text-white'
                  : 'text-[#556B5E]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'weekly'
                  ? 'bg-[#174D38] text-white'
                  : 'text-[#556B5E]'
              }`}
            >
              Weekly
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setDate(selectedDate);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#27845A] hover:bg-[#174D38] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Reminder</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DCE5D9] rounded-2xl p-5">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E8EFE6]">
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              {viewMode === 'monthly' ? 'December 2026' : 'Week of Dec 7 – Dec 13, 2026'}
            </h2>
            <span className="text-xs text-[#556B5E]">Click a day to inspect</span>
          </div>

          {viewMode === 'monthly' ? (
            <div className="grid grid-cols-7 gap-2">
              {['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'].map((d) => (
                <div
                  key={d}
                  className="text-center text-[11px] font-semibold text-[#556B5E] pb-1"
                >
                  {d}
                </div>
              ))}
              {DECEMBER_DAYS.map((dayNum) => {
                const iso = `2026-12-${String(dayNum).padStart(2, '0')}`;
                const dayEvents = eventsByDate[iso] ?? [];
                const isSelected = selectedDate === iso;

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`min-h-[72px] p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#174D38] text-white border-[#174D38]'
                        : 'bg-[#F7F8F1] text-[#1E3028] border-[#DCE5D9] hover:border-[#27845A]'
                    }`}
                  >
                    <span className="text-xs font-bold tabular-nums">{dayNum}</span>
                    {dayEvents.length > 0 && (
                      <div className="space-y-0.5">
                        <span
                          className={`block text-[10px] font-semibold truncate ${
                            isSelected ? 'text-[#A9C8A5]' : 'text-[#27845A]'
                          }`}
                        >
                          {dayEvents.length}{' '}
                          {dayEvents.length === 1 ? 'event' : 'events'}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {WEEK_DAYS.map((iso) => {
                const dayEvents = eventsByDate[iso] ?? [];
                const isSelected = selectedDate === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`w-full text-left p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#174D38] text-white border-[#174D38]'
                        : 'bg-[#F7F8F1] text-[#1E3028] border-[#DCE5D9]'
                    }`}
                  >
                    <span className="font-heading text-sm font-bold tabular-nums">
                      {iso}
                    </span>
                    <span className="text-xs opacity-90">
                      {dayEvents.length > 0
                        ? dayEvents.map((e) => e.title).join(' · ')
                        : 'No scheduled collections'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Day Details */}
        <div className="lg:col-span-4 bg-white border border-[#DCE5D9] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8EFE6]">
            <div>
              <p className="text-xs text-[#556B5E]">Selected Date</p>
              <h2 className="font-heading text-lg font-bold text-[#174D38] tabular-nums">
                {selectedDate}
              </h2>
            </div>
            <CalendarDays className="w-5 h-5 text-[#27845A]" />
          </div>

          {selectedEvents.length === 0 ? (
            <p className="text-sm text-[#556B5E] py-4">
              No collections or reminders on this date. Click "Add Reminder" to schedule one.
            </p>
          ) : (
            <div className="space-y-3">
              {selectedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3.5 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#174D38]">
                      {ev.title}
                    </p>
                    {!ev.isDemoSeed && (
                      <button
                        type="button"
                        onClick={() => deleteCalendarEvent(ev.id)}
                        aria-label="Delete reminder"
                        className="p-1 text-rose-700 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[#27845A] font-medium">
                    {ev.category} · {ev.time}
                  </p>
                  {ev.notes && (
                    <p className="text-xs text-[#465E51]">{ev.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Reminder Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#174D38]">
                Add Recycling Reminder
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#556B5E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Drop off AA batteries"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Time</label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Stream / Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional reminder note"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DCE5D9] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#174D38] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
