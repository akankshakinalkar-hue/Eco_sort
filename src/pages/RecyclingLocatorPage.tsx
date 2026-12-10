import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { RecyclingCentre, WasteCategory8 } from '../types/ecosort';

const MATERIAL_FILTERS: WasteCategory8[] = [
  'Dry/Recyclable',
  'Wet/Organic',
  'Plastic',
  'Paper & Cardboard',
  'Glass',
  'Metal',
  'E-Waste',
  'Hazardous Waste',
];

export function RecyclingLocatorPage() {
  const { centres, currentUser, navigate } = useEcoSort();
  const [query, setQuery] = useState('');
  const [materialFilter, setMaterialFilter] = useState<string>('All');
  const [selectedCentre, setSelectedCentre] = useState<RecyclingCentre | null>(
    centres[0] ?? null
  );
  const [directionsTarget, setDirectionsTarget] =
    useState<RecyclingCentre | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return centres.filter((c) => {
      if (
        materialFilter !== 'All' &&
        !c.acceptedCategories.includes(materialFilter as WasteCategory8)
      ) {
        return false;
      }
      if (!q) return true;
      return [c.name, c.address, c.city, c.postalCode]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [centres, query, materialFilter]);

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#173B2D]">
            Recycling Centre Locator
          </h1>
          <p className="text-sm text-[#4C5E52] mt-1">
            Search drop-off centres by city, postal code, or accepted material streams.
          </p>
        </div>
        <span className="text-xs font-bold text-[#173B2D] bg-[#C4D6B0]/65 border border-[#1E2B22]/15 px-3.5 py-1.5 rounded-full">
          Demo Sample Locator (Illustrative Demo Data)
        </span>
      </div>

      {/* Search & Material Filters */}
      <div className="bg-white border border-[#D4DDD0] rounded-[24px] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#556B5E] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, PIN/ZIP code, or street (e.g. Greenwood, 560001)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full border border-[#D4DDD0] bg-[#F4F3EB] focus:bg-white focus:outline-none focus:border-[#173B2D]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', ...MATERIAL_FILTERS].map((mat) => (
            <button
              key={mat}
              type="button"
              onClick={() => setMaterialFilter(mat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                materialFilter === mat
                  ? 'bg-[#173B2D] text-white border-[#173B2D]'
                  : 'bg-[#F4F3EB] text-[#1A261E] border-[#D4DDD0] hover:border-[#173B2D]'
              }`}
            >
              {mat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Demo Map Canvas */}
        <div className="lg:col-span-6 bg-white border border-[#DCE5D9] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#556B5E]">
            <span className="font-semibold text-[#174D38]">
              Interactive Zone Map (Demo Simulation)
            </span>
            <span>Click any pin to inspect</span>
          </div>

          <div className="relative w-full h-[360px] rounded-2xl bg-[#E8EFE4] border border-[#C9DBC4] overflow-hidden">
            {/* Subtle Map Grid Lines */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #A9C8A5 1px, transparent 1px), linear-gradient(to bottom, #A9C8A5 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
            {/* Decorative River Curve */}
            <svg
              viewBox="0 0 400 300"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
              preserveAspectRatio="none"
            >
              <path
                d="M0 220 C 120 170, 220 260, 400 185"
                stroke="#7BAFD4"
                strokeWidth="18"
                fill="none"
              />
            </svg>

            {/* User Origin Marker */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: '50%', top: '50%' }}
            >
              <div className="w-4 h-4 rounded-full bg-[#174D38] border-2 border-white shadow" />
              <span className="mt-1 px-2 py-0.5 rounded bg-white/90 text-[10px] font-semibold text-[#174D38] shadow-xs">
                Your Area (Demo)
              </span>
            </div>

            {/* Facility Pins */}
            {filtered.map((c) => {
              const isSelected = selectedCentre?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCentre(c)}
                  style={{ left: `${c.mapX}%`, top: `${c.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform ${
                    isSelected ? 'scale-110 z-20' : 'hover:scale-105 z-10'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 border-white ${
                      isSelected
                        ? 'bg-[#174D38] text-white'
                        : 'bg-[#27845A] text-white'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="mt-1 px-2 py-0.5 rounded bg-white/95 border border-[#DCE5D9] text-[10px] font-semibold text-[#1E3028] whitespace-nowrap max-w-[140px] truncate shadow-xs">
                    {c.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Structured List of Centres */}
        <div className="lg:col-span-6 space-y-3.5">
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#DCE5D9] rounded-2xl p-8 text-center text-sm text-[#556B5E]">
              No demo centres match your search criteria.
            </div>
          ) : (
            filtered.map((c) => {
              const isSelected = selectedCentre?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCentre(c)}
                  className={`bg-white border rounded-2xl p-5 space-y-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#174D38] shadow-sm'
                      : 'border-[#DCE5D9] hover:border-[#27845A]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#27845A] font-semibold">
                        <span className="tabular-nums">{c.distanceKm} km away</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.postalCode}</span>
                        {c.verified && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verified Demo
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="font-heading text-base font-bold text-[#174D38] mt-1">
                        {c.name}
                      </h2>
                      <p className="text-xs text-[#465E51] mt-0.5">{c.address}</p>
                    </div>
                  </div>

                  <p className="text-xs text-[#1E3028]">
                    <strong className="text-[#174D38]">Accepted:</strong>{' '}
                    {c.acceptedCategories.join(' · ')}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8EFE6] text-xs text-[#556B5E]">
                    <div className="space-y-0.5">
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#27845A]" />
                        {c.openingHours}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#27845A]" />
                        {c.contactInfo}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDirectionsTarget(c);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Get Directions</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Simulated Directions Preview Modal */}
      {directionsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              Demo Route Guidance
            </h2>
            <p className="text-sm text-[#465E51]">
              <strong>Destination:</strong> {directionsTarget.name}
            </p>
            <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 text-xs text-[#465E51] space-y-1.5">
              <p>Estimated distance (sample): {directionsTarget.distanceKm} km</p>
              <p>Address: {directionsTarget.address}</p>
              <p>
                Note: Live turn-by-turn routing is disabled because Google Maps Platform was not enabled. Configure a verified Maps API key for real-world routing.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDirectionsTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#174D38] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (currentUser) return content;

  return (
    <div className="min-h-screen bg-[#F4F3EB] text-[#1A261E]">
      <header className="bg-[#F4F3EB]/95 border-b border-[#D4DDD0] px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#173B2D] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to ecosort*</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="px-5 py-2 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] border border-[#1E2B22]/15 text-xs font-bold cursor-pointer"
        >
          Login
        </button>
      </header>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">{content}</div>
    </div>
  );
}
