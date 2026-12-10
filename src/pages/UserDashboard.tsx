import {
  Award,
  BookOpen,
  Calendar,
  Camera,
  ClipboardList,
  MessageSquare,
  Truck,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';

export function UserDashboard() {
  const {
    currentUser,
    scans,
    bookings,
    totalEcoPoints,
    navigate,
    geminiConfigured,
  } = useEcoSort();

  const distinctCategories = new Set(scans.map((s) => s.wasteCategory)).size;
  const activeBookings = bookings.filter(
    (b) => b.status !== 'Collected' && b.status !== 'Cancelled'
  ).length;

  const liveCount =
    scans.filter((s) => !s.isDemoSeed).length +
    bookings.filter((b) => !b.isDemoSeed).length;

  const weeklyData = [
    { day: 'Mon', count: 2, label: 'Demo baseline' },
    { day: 'Tue', count: 3, label: 'Demo baseline' },
    { day: 'Wed', count: 1, label: 'Demo baseline' },
    { day: 'Thu', count: 4, label: 'Demo baseline' },
    { day: 'Fri', count: 2, label: 'Demo baseline' },
    { day: 'Sat', count: 3, label: 'Demo baseline' },
    { day: 'Sun', count: 1 + liveCount, label: 'Today' },
  ];
  const maxBar = Math.max(...weeklyData.map((d) => d.count), 5);

  return (
    <div className="space-y-6">
      {/* Welcome Header — Sage Botanical Card */}
      <div className="rounded-[28px] bg-[#C4D6B0] border border-[#1E2B22]/15 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#173B2D]">
            {currentUser?.city ?? 'EcoSort Workspace'} · Demo Mode
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#173B2D] mt-1">
            Welcome back, {currentUser?.name ?? 'Resident'}
          </h1>
          <p className="text-sm text-[#263B28] mt-1">
            Track your AI waste identifications, doorstep pickups, and community reuse impact.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('scanner')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] border border-[#1E2B22]/15 text-sm font-bold transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Scan Waste Item</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('book')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#173B2D] hover:bg-[#234F3E] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <Truck className="w-4 h-4" />
            <span>Book Pickup</span>
          </button>
        </div>
      </div>

      {/* Pastel Bento KPI Cards (Recycling Plant Mosaic) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[24px] bg-[#B8D4E3] border border-[#1E2B22]/10 p-5 flex flex-col justify-between min-h-[130px]">
          <p className="text-xs font-bold text-[#1F333D]">Total Items Identified</p>
          <p className="font-heading text-4xl font-extrabold text-[#1A261E] mt-2 tabular-nums">
            {scans.length}
          </p>
          <p className="text-[11px] font-medium text-[#1F333D] mt-1">
            {scans.filter((s) => !s.isDemoSeed).length} live ·{' '}
            {scans.filter((s) => s.isDemoSeed).length} demo seed
          </p>
        </div>

        <div className="rounded-[24px] bg-[#BFD3AA] border border-[#1E2B22]/10 p-5 flex flex-col justify-between min-h-[130px]">
          <p className="text-xs font-bold text-[#1F3323]">Waste Streams Explored</p>
          <p className="font-heading text-4xl font-extrabold text-[#173B2D] mt-2 tabular-nums">
            {distinctCategories} / 8
          </p>
          <p className="text-[11px] font-medium text-[#1F3323] mt-1">
            Across core recycling pathways
          </p>
        </div>

        <div className="rounded-[24px] bg-[#F5DC73] border border-[#1E2B22]/10 p-5 flex flex-col justify-between min-h-[130px]">
          <p className="text-xs font-bold text-[#30280E]">Active Bookings</p>
          <p className="font-heading text-4xl font-extrabold text-[#1A261E] mt-2 tabular-nums">
            {activeBookings}
          </p>
          <p className="text-[11px] font-medium text-[#30280E] mt-1">
            {bookings.length} total doorstep requests
          </p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#D4DDD0] p-5 flex flex-col justify-between min-h-[130px]">
          <p className="text-xs font-bold text-[#4C5E52]">Eco Points Earned</p>
          <p className="font-heading text-4xl font-extrabold text-[#173B2D] mt-2 tabular-nums">
            {totalEcoPoints}
          </p>
          <p className="text-[11px] font-medium text-[#556B5E] mt-1">
            Demo + verified activity ledger
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'AI Waste Scanner',
            sub: geminiConfigured === false ? 'Configure GEMINI_API_KEY' : 'Multimodal vision check',
            icon: Camera,
            page: 'scanner' as const,
          },
          {
            title: 'Book Pickup',
            sub: 'Schedule doorstep haul',
            icon: Truck,
            page: 'book' as const,
          },
          {
            title: 'EcoBot Assistant',
            sub: 'Ask sorting questions',
            icon: MessageSquare,
            page: 'ecobot' as const,
          },
          {
            title: 'Recycling Guide',
            sub: '7 material playbooks',
            icon: BookOpen,
            page: 'guide' as const,
          },
        ].map((qa) => {
          const Icon = qa.icon;
          return (
            <button
              key={qa.title}
              type="button"
              onClick={() => navigate(qa.page)}
              className="text-left bg-white border border-[#D4DDD0] hover:border-[#173B2D] rounded-[22px] p-4 flex items-center gap-3.5 transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#F4F3EB] border border-[#D4DDD0] text-[#173B2D] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold text-[#173B2D] truncate">
                  {qa.title}
                </p>
                <p className="text-xs text-[#556B5E] truncate">{qa.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Weekly Activity Chart + Recent Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#D4DDD0] rounded-[26px] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-extrabold text-[#173B2D]">
                Weekly Recycling Activity
              </h2>
              <p className="text-xs text-[#556B5E]">
                Mon–Sat illustrative baseline · Sun live workspace actions
              </p>
            </div>
            <Award className="w-5 h-5 text-[#27845A]" />
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {weeklyData.map((bar) => {
              const heightPct = Math.max(14, Math.round((bar.count / maxBar) * 100));
              const isToday = bar.day === 'Sun';
              return (
                <div key={bar.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#1A261E] tabular-nums">
                    {bar.count}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all ${
                        isToday ? 'bg-[#173B2D]' : 'bg-[#BFD3AA]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${bar.day}: ${bar.count} (${bar.label})`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[#556B5E]">{bar.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#D4DDD0] rounded-[26px] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-extrabold text-[#173B2D]">
                Recent Scans
              </h2>
              <button
                type="button"
                onClick={() => navigate('scanner')}
                className="text-xs font-bold text-[#27845A] hover:underline cursor-pointer"
              >
                New scan
              </button>
            </div>

            <div className="space-y-2.5">
              {scans.slice(0, 4).map((scan) => (
                <div
                  key={scan.id}
                  className="p-3 rounded-2xl bg-[#F4F3EB] border border-[#E2E7DD] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#1A261E] truncate">
                      {scan.objectName}
                    </p>
                    <span className="text-[10px] font-bold text-[#556B5E] shrink-0">
                      {scan.isDemoSeed ? 'Demo Seed' : 'Live Scan'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4C5E52]">
                    {scan.wasteCategory} · {scan.classificationStatus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#D4DDD0] rounded-[26px] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-extrabold text-[#173B2D]">
                Recent Bookings
              </h2>
              <button
                type="button"
                onClick={() => navigate('bookings')}
                className="text-xs font-bold text-[#27845A] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="space-y-2.5">
              {bookings.slice(0, 4).map((bk) => (
                <div
                  key={bk.id}
                  className="p-3 rounded-2xl bg-[#F4F3EB] border border-[#E2E7DD] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#1A261E] flex items-center gap-1.5 truncate">
                      <ClipboardList className="w-3.5 h-3.5 text-[#27845A] shrink-0" />
                      <span>{bk.wasteType}</span>
                    </p>
                    <span className="text-[10px] font-bold text-[#173B2D] shrink-0">
                      {bk.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#4C5E52] flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span className="tabular-nums">{bk.preferredDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{bk.isDemoSeed ? 'Demo Seed' : 'Live Action'}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
