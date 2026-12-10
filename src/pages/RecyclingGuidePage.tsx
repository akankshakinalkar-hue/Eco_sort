import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Search,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { RECYCLING_GUIDE_ENTRIES } from '../data/demoData';

export function RecyclingGuidePage() {
  const { currentUser, navigate } = useEcoSort();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [activeId, setActiveId] = useState<string>(RECYCLING_GUIDE_ENTRIES[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RECYCLING_GUIDE_ENTRIES.filter((entry) => {
      if (selectedCat !== 'All' && entry.category !== selectedCat) return false;
      if (!q) return true;
      return [
        entry.category,
        entry.summary,
        entry.binGuidance,
        ...entry.examples,
        ...entry.doNotMix,
        ...entry.tips,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [search, selectedCat]);

  const activeEntry =
    filtered.find((e) => e.id === activeId) ?? filtered[0] ?? null;

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#173B2D]">
            Searchable Recycling Guide
          </h1>
          <p className="text-sm text-[#4C5E52] mt-1">
            Explore preparation rules, contaminants to avoid, and bin methods across 7 core material libraries.
          </p>
        </div>
        {!currentUser && (
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="px-5 py-2.5 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] border border-[#1E2B22]/15 text-xs font-bold cursor-pointer shrink-0"
          >
            Login to Launch AI Scanner
          </button>
        )}
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white border border-[#D4DDD0] rounded-[24px] p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#556B5E] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search material, contaminant, or example (e.g. Pyrex, foil, resin #1, batteries)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full border border-[#D4DDD0] bg-[#F4F3EB] focus:bg-white focus:outline-none focus:border-[#173B2D]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...RECYCLING_GUIDE_ENTRIES.map((e) => e.category)].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#173B2D] text-white border-[#173B2D]'
                  : 'bg-[#F4F3EB] text-[#1A261E] border-[#D4DDD0] hover:border-[#173B2D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#D4DDD0] rounded-[24px] p-10 text-center space-y-3">
          <p className="font-heading text-lg font-bold text-[#173B2D]">
            No guide entries match "{search}"
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCat('All');
            }}
            className="px-5 py-2 rounded-full bg-[#F5DC73] text-[#1A261E] border border-[#1E2B22]/15 text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Category Cards List */}
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((entry) => {
              const isSelected = activeEntry?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setActiveId(entry.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#174D38] text-white border-[#174D38]'
                      : 'bg-white text-[#1E3028] border-[#DCE5D9] hover:border-[#27845A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-base font-bold">
                      {entry.category}
                    </h2>
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-[#A9C8A5]' : 'text-[#27845A]'
                      }`}
                    >
                      {entry.shortTag}
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-relaxed line-clamp-2 ${
                      isSelected ? 'text-[#E3EFE2]' : 'text-[#465E51]'
                    }`}
                  >
                    {entry.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail View */}
          {activeEntry && (
            <div className="lg:col-span-7 bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-5">
              <div className="pb-4 border-b border-[#E8EFE6]">
                <p className="text-xs font-semibold text-[#27845A]">
                  {activeEntry.binGuidance}
                </p>
                <h2 className="font-heading text-2xl font-bold text-[#174D38] mt-1">
                  {activeEntry.category}
                </h2>
                <p className="text-sm text-[#465E51] mt-1.5 leading-relaxed">
                  {activeEntry.summary}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#174D38]">Common Examples</p>
                <p className="text-sm text-[#1E3028]">
                  {activeEntry.examples.join(' · ')}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#174D38]">
                  Preparation Steps
                </p>
                <ul className="space-y-2">
                  {activeEntry.preparationSteps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-[#1E3028] bg-[#F7F8F1] rounded-xl px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#27845A] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-1.5">
                <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Items NOT to Mix (Contaminants)</span>
                </p>
                <ul className="list-disc pl-5 text-xs text-amber-900/90 space-y-1">
                  {activeEntry.doNotMix.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 space-y-1.5">
                <p className="text-xs font-bold text-[#174D38] flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-[#27845A]" />
                  <span>Practical Recycling Tips</span>
                </p>
                <ul className="list-disc pl-5 text-xs text-[#465E51] space-y-1">
                  {activeEntry.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (currentUser) {
    return content;
  }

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
