import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronDown,
  Leaf,
  MapPin,
  Minus,
  Plus,
  Recycle,
  ShieldAlert,
  Store,
  Truck,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { CORE_WASTE_CATEGORIES, HERO_SEGREGATION_IMAGE } from '../data/demoData';

const FAQ_ITEMS = [
  {
    q: 'How should I prepare containers before dry recycling?',
    a: 'All dry recyclables (bottles, cans, jars, cartons) should be emptied, lightly rinsed, and dried so food residue never spoils surrounding paper or cardboard.',
  },
  {
    q: 'Can greasy pizza boxes go in paper recycling?',
    a: 'Only the clean, oil-free top lid belongs in Paper & Cardboard recycling. Tear off the cheese-stained or greasy bottom half and place it in Wet / Compost.',
  },
  {
    q: 'Why must batteries and electronics stay out of regular bins?',
    a: 'Lithium-ion batteries and circuit boards can spark fires inside compactor trucks. Always route them through E-Waste drop-offs or schedule a dedicated EcoSort pickup.',
  },
  {
    q: 'How do EcoExchange donations and doorstep pickups work?',
    a: 'Usable furniture, books, electronics, and clothing can be listed in seconds on EcoExchange for neighbours to claim, while bulk recyclables can be booked for doorstep collection.',
  },
];

const FEATURE_CARDS = [
  {
    title: 'AI SCANNER',
    tag: 'Multimodal Vision',
    desc: 'Upload packaging photos for instant material ID, resin codes, prep steps, and contamination alerts.',
    action: 'Open Scanner',
    accentBg: 'bg-[#B8D4E3]/45',
    icon: Camera,
    page: 'scanner' as const,
  },
  {
    title: 'DOORSTEP PICKUP',
    tag: 'Scheduled Hauls',
    desc: 'Book dry waste, bulky goods, or e-waste collections with real-time status tracking from request to pickup.',
    action: 'Book Pickup',
    accentBg: 'bg-[#BFD3AA]/55',
    icon: Truck,
    page: 'book' as const,
  },
  {
    title: 'ECOEXCHANGE',
    tag: 'Reuse Marketplace',
    desc: 'Donate or trade working appliances, furniture, books, and clothing before they ever enter the waste stream.',
    action: 'Browse Items',
    accentBg: 'bg-[#F5DC73]/55',
    icon: Store,
    page: 'ecoexchange' as const,
  },
  {
    title: 'CENTRE LOCATOR',
    tag: 'Drop-Off Network',
    desc: 'Filter regional recycling facilities and e-waste drop-offs by city, PIN code, and accepted material streams.',
    action: 'Find Centres',
    accentBg: 'bg-[#F3C9C9]/55',
    icon: MapPin,
    page: 'locator' as const,
  },
];

export function LandingPage() {
  const { navigate, currentUser } = useEcoSort();
  const [selectedCatIndex, setSelectedCatIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Quick interactive inquiry card (routes directly into EcoBot or Book Collection)
  const [quickTopic, setQuickTopic] = useState('');
  const [quickCity, setQuickCity] = useState('Greenwood Metro');
  const [quickActionMode, setQuickActionMode] = useState<'ecobot' | 'book'>('ecobot');
  const [quickFeedback, setQuickFeedback] = useState('');

  const activeCategory = CORE_WASTE_CATEGORIES[selectedCatIndex];

  const handleStartSorting = () => {
    if (currentUser) {
      navigate(currentUser.role === 'admin' ? 'admin' : 'scanner');
    } else {
      navigate('auth');
    }
  };

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickTopic.trim()) {
      setQuickFeedback('Enter a waste item or question to continue.');
      return;
    }
    setQuickFeedback('');
    const targetPage = quickActionMode === 'ecobot' ? 'ecobot' : 'book';
    if (currentUser) {
      navigate(targetPage);
    } else {
      navigate('auth');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EB] text-[#1A261E]">
      {/* Top Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#F4F3EB]/95 backdrop-blur-sm border-b border-[#1E2B22]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="font-heading text-2xl font-extrabold text-[#173B2D] tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            ecosort*
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#2A3B30]">
            <a
              href="#features"
              className="hover:text-[#174D38] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tools
            </a>
            <a
              href="#streams"
              className="hover:text-[#174D38] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Streams
            </a>
            <button
              type="button"
              onClick={() => navigate('guide')}
              className="hover:text-[#174D38] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Guide
            </button>
            <button
              type="button"
              onClick={() => navigate('locator')}
              className="hover:text-[#174D38] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Locator
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(
                  currentUser
                    ? currentUser.role === 'admin'
                      ? 'admin'
                      : 'dashboard'
                    : 'auth'
                )
              }
              className="hover:text-[#174D38] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentUser ? 'Workspace' : 'Login'}
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleStartSorting}
              className="px-5 py-2.5 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] border border-[#1E2B22]/15 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Sorting
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split + Bento Stack */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Atmospheric Photography Hero Card */}
            <div className="lg:col-span-7 relative rounded-[28px] overflow-hidden border border-[#1E2B22]/15 bg-[#173B2D] min-h-[430px] flex flex-col justify-between">
              {!heroImgFailed && (
                <img
                  src={HERO_SEGREGATION_IMAGE}
                  alt="Clean household recycling, organic compost, and dry waste segregation bins"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0F2A1F]/92 via-[#173B2D]/60 to-[#173B2D]/45"
                aria-hidden="true"
              />

              <div className="relative z-10 p-6 sm:p-9 flex flex-col justify-between h-full gap-8">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 text-[#173B2D] text-xs font-bold">
                    <Leaf className="w-3.5 h-3.5 text-[#27845A]" />
                    <span>Circular Waste Intelligence</span>
                  </span>
                </div>

                <div className="space-y-5 max-w-xl">
                  <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-white leading-[1.06] tracking-tight [text-wrap:balance]">
                    Sort smart. Recycle better. Live greener.
                  </h1>
                  <p className="text-base text-[#E9F0E6] leading-relaxed">
                    Identify tricky packaging with AI vision, schedule doorstep pickups, explore local recycling centres, and pass usable goods on through EcoExchange.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleStartSorting}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>Start AI Scan</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('guide')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/95 hover:bg-white text-[#173B2D] text-sm font-bold transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[#27845A]" />
                      <span>Explore Guide</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Bento Stack (Recycling Plant Metric Mosaic + Sage Action Card) */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Pastel 4-Tile Bento Stats Card */}
              <div className="bg-white rounded-[28px] border border-[#D4DDD0] p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-1">
                  <h2 className="font-heading text-xl font-extrabold text-[#173B2D]">
                    Why clean sorting matters
                  </h2>
                  <p className="text-xs text-[#4C5E52] leading-relaxed">
                    Illustrative industry benchmarks paired with EcoSort’s 8-stream classification engine.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[20px] bg-[#B8D4E3] p-4 flex flex-col justify-between min-h-[112px]">
                    <p className="font-heading text-3xl font-extrabold text-[#1A261E] tabular-nums">
                      95%
                    </p>
                    <p className="text-xs font-medium text-[#1F333D] leading-snug">
                      Energy saved recycling aluminum vs. virgin ore
                    </p>
                  </div>

                  <div className="rounded-[20px] bg-[#BFD3AA] p-4 flex flex-col justify-between min-h-[112px]">
                    <p className="font-heading text-3xl font-extrabold text-[#1A261E] tabular-nums">
                      8+
                    </p>
                    <p className="text-xs font-medium text-[#1F3323] leading-snug">
                      Waste & special-handling streams guided
                    </p>
                  </div>

                  <div className="rounded-[20px] bg-[#F5DC73] p-4 flex flex-col justify-between min-h-[112px]">
                    <p className="font-heading text-3xl font-extrabold text-[#1A261E] tabular-nums">
                      0%
                    </p>
                    <p className="text-xs font-medium text-[#30280E] leading-snug">
                      Wishcycling guesswork on blurry photos
                    </p>
                  </div>

                  <div className="rounded-[20px] bg-[#F4F3EB] border border-[#D4DDD0] p-4 flex flex-col justify-between min-h-[112px]">
                    <p className="font-heading text-3xl font-extrabold text-[#173B2D] tabular-nums">
                      1 drop
                    </p>
                    <p className="text-xs font-medium text-[#465E51] leading-snug">
                      Oil or liquid can spoil a clean paper bale
                    </p>
                  </div>
                </div>
              </div>

              {/* Sage Action Card */}
              <div className="rounded-[28px] bg-[#C4D6B0] border border-[#1E2B22]/15 p-6 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="font-heading text-2xl font-extrabold text-[#173B2D] leading-tight">
                    Start sorting smarter with EcoSort
                  </h2>
                  <p className="text-xs text-[#263B28] leading-relaxed">
                    Sign in to access multimodal Gemini scanning, doorstep collection booking, 3D volume estimation, and EcoExchange reuse listings.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        currentUser
                          ? currentUser.role === 'admin'
                            ? 'admin'
                            : 'dashboard'
                          : 'auth'
                      )
                    }
                    className="px-5 py-2.5 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] text-xs font-bold border border-[#1E2B22]/15 transition-colors cursor-pointer"
                  >
                    {currentUser ? 'Open Workspace' : 'Login / Get Started'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('guide')}
                    className="px-4 py-2.5 rounded-full bg-white/85 hover:bg-white text-[#173B2D] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Recycling Guide
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Blume-style Marquee Ribbon */}
        <div
          className="bg-white border-y border-[#1E2B22]/25 py-3 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div className="eco-marquee-track text-xs font-bold tracking-[0.14em] text-[#173B2D] uppercase">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-6 px-3">
                <span>Sort Smart</span>
                <span>·</span>
                <span>Rinse &amp; Dry</span>
                <span>·</span>
                <span>Zero Wishcycling</span>
                <span>·</span>
                <span>Doorstep Pickup</span>
                <span>·</span>
                <span>EcoExchange Reuse</span>
                <span>·</span>
                <span>Safe E-Waste Drop-Off</span>
                <span>·</span>
                <span>Compost Organics</span>
                <span>·</span>
              </div>
            ))}
          </div>
        </div>

        {/* Blume-style 4-Column Feature Cards Showcase */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#173B2D] tracking-tight">
                Everything you need to sort &amp; recover
              </h2>
              <p className="text-sm text-[#4C5E52] max-w-2xl">
                Four connected modules moving households from packaging confusion to verified collection and neighbourhood reuse.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-white rounded-[26px] border border-[#D4DDD0] p-5 flex flex-col justify-between gap-5 hover:border-[#174D38] transition-colors"
                >
                  <div className="space-y-4 text-center">
                    <h3 className="font-heading text-xl font-extrabold text-[#1A261E] tracking-tight">
                      {card.title}
                    </h3>

                    <div
                      className={`mx-auto w-full aspect-[4/3] rounded-[20px] ${card.accentBg} border border-[#1E2B22]/10 flex flex-col items-center justify-center gap-2 p-4`}
                    >
                      <div className="w-14 h-14 rounded-2xl bg-white border border-[#1E2B22]/10 flex items-center justify-center text-[#173B2D]">
                        <Icon className="w-7 h-7" />
                      </div>
                      <span className="text-xs font-bold text-[#173B2D]">
                        {card.tag}
                      </span>
                    </div>

                    <p className="text-xs text-[#4C5E52] leading-relaxed px-1">
                      {card.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      currentUser ? navigate(card.page) : navigate(card.page === 'locator' ? 'locator' : 'auth')
                    }
                    className="w-full py-2.5 px-4 rounded-full bg-[#23201C] hover:bg-[#174D38] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {card.action}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Blume-style Botanical Statement Panel */}
        <section className="bg-[#173B2D] py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto bg-[#F4F3EB] rounded-[40px] border border-[#D4DDD0] px-6 py-10 sm:px-12 sm:py-12 text-center space-y-4">
            <Recycle className="w-8 h-8 text-[#27845A] mx-auto" />
            <p className="font-heading text-xl sm:text-2xl font-bold text-[#173B2D] leading-snug [text-wrap:balance]">
              Clean recycling in your home is more than tossing bottles in a bin—it is separating wet organics, keeping paper bone-dry, and giving usable items a second owner.
            </p>
            <p className="text-xs font-semibold text-[#4C5E52]">
              EcoSort verifies preparation steps before pickup so recovered materials actually get recycled.
            </p>
          </div>
        </section>

        {/* Recycling Plant Bento Grid: Stream Explorer + Sage FAQ + Sage Quick Request */}
        <section id="streams" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: 8 Core Streams Interactive Selector (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-[28px] border border-[#D4DDD0] p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading text-2xl font-extrabold text-[#173B2D]">
                    8 Core Streams
                  </h2>
                  <p className="text-xs text-[#4C5E52]">
                    Tap any category for bin placement &amp; alerts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('guide')}
                  className="text-xs font-bold text-[#27845A] hover:underline cursor-pointer shrink-0"
                >
                  Full Guide
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {CORE_WASTE_CATEGORIES.map((cat, idx) => {
                  const selected = idx === selectedCatIndex;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setSelectedCatIndex(idx)}
                      className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#173B2D] text-white border-[#173B2D]'
                          : 'bg-[#F4F3EB] text-[#1A261E] border-[#D4DDD0] hover:border-[#27845A]'
                      }`}
                    >
                      <p className="font-heading text-xs font-bold leading-snug">
                        {cat.name}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          selected ? 'text-[#F5DC73]' : 'text-[#556B5E]'
                        }`}
                      >
                        {cat.binNote}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[22px] bg-[#F4F3EB] border border-[#D4DDD0] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-extrabold text-[#173B2D]">
                    {activeCategory.name}
                  </h3>
                  <span className="text-[11px] font-bold text-[#27845A]">
                    {activeCategory.binNote}
                  </span>
                </div>
                <p className="text-xs text-[#304236] leading-relaxed">
                  <span className="font-bold">Examples:</span> {activeCategory.examples}
                </p>
                <div className="rounded-xl bg-white border border-[#D4DDD0] p-3 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#27845A] shrink-0 mt-0.5" />
                  <p className="text-[11px] text-[#4C5E52] leading-relaxed">
                    {activeCategory.caution}
                  </p>
                </div>
              </div>
            </div>

            {/* Middle: Recycling Plant Sage Pill FAQ Accordion (4 cols) */}
            <div className="lg:col-span-4 bg-white rounded-[28px] border border-[#D4DDD0] p-6 space-y-4">
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-[#173B2D]">
                  FAQ
                </h2>
                <p className="text-xs text-[#4C5E52]">
                  Common sorting &amp; collection prep rules
                </p>
              </div>

              <div className="space-y-2.5">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-[22px] bg-[#C4D6B0]/65 border border-[#1E2B22]/10 overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="text-xs font-bold text-[#173B2D] leading-snug">
                          {item.q}
                        </span>
                        <span className="w-7 h-7 rounded-full bg-[#F5DC73] text-[#1A261E] flex items-center justify-center shrink-0">
                          {isOpen ? (
                            <Minus className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3.5 text-xs text-[#243626] leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Recycling Plant Sage Rounded Inquiry / Action Card (3 cols) */}
            <div className="lg:col-span-3 rounded-[28px] bg-[#C4D6B0] border border-[#1E2B22]/15 p-6 space-y-4">
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-[#173B2D] leading-tight">
                  Quick Ask or Pickup
                </h2>
                <p className="text-xs text-[#263B28] mt-1">
                  Jump straight into EcoBot guidance or schedule a doorstep collection.
                </p>
              </div>

              <form onSubmit={handleQuickSubmit} className="space-y-3">
                <div>
                  <label className="sr-only" htmlFor="quick-mode">
                    Choose tool
                  </label>
                  <div className="relative">
                    <select
                      id="quick-mode"
                      value={quickActionMode}
                      onChange={(e) =>
                        setQuickActionMode(e.target.value as 'ecobot' | 'book')
                      }
                      className="w-full appearance-none px-4 py-2.5 rounded-full bg-[#D7E4C8] border border-[#173B2D]/25 text-xs font-semibold text-[#173B2D] focus:outline-none focus:border-[#173B2D]"
                    >
                      <option value="ecobot">Ask EcoBot Assistant</option>
                      <option value="book">Book Doorstep Pickup</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#173B2D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="sr-only" htmlFor="quick-city">
                    Neighbourhood or City
                  </label>
                  <input
                    id="quick-city"
                    type="text"
                    value={quickCity}
                    onChange={(e) => setQuickCity(e.target.value)}
                    placeholder="City or neighbourhood"
                    className="w-full px-4 py-2.5 rounded-full bg-[#D7E4C8] border border-[#173B2D]/25 text-xs text-[#173B2D] placeholder:text-[#425A44] focus:bg-white focus:outline-none focus:border-[#173B2D]"
                  />
                </div>

                <div>
                  <label className="sr-only" htmlFor="quick-topic">
                    Waste item or question
                  </label>
                  <textarea
                    id="quick-topic"
                    rows={3}
                    value={quickTopic}
                    onChange={(e) => setQuickTopic(e.target.value)}
                    placeholder="e.g. Old toaster, blister packs, 3 bags of paper..."
                    className="w-full px-4 py-3 rounded-[20px] bg-[#D7E4C8] border border-[#173B2D]/25 text-xs text-[#173B2D] placeholder:text-[#425A44] focus:bg-white focus:outline-none focus:border-[#173B2D] resize-none"
                  />
                </div>

                {quickFeedback && (
                  <p className="text-[11px] font-semibold text-rose-800">{quickFeedback}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] text-[#1A261E] border border-[#1E2B22]/15 text-xs font-bold transition-colors cursor-pointer"
                >
                  {quickActionMode === 'ecobot' ? 'Open EcoBot Chat' : 'Continue to Booking'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Canopy Footer */}
      <footer className="bg-[#173B2D] text-[#E6EEE2] border-t border-[#1E2B22]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <p className="font-heading font-extrabold text-2xl text-white">ecosort*</p>
            <p className="text-xs text-[#C7D8C2] leading-relaxed">
              AI-powered waste identification, doorstep collection booking, and community reuse platform.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-white text-xs">Platform</p>
            <ul className="space-y-1.5 text-xs text-[#C7D8C2]">
              <li>
                <button type="button" onClick={handleStartSorting} className="hover:text-[#F5DC73] cursor-pointer">
                  AI Waste Scanner
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('guide')} className="hover:text-[#F5DC73] cursor-pointer">
                  Recycling Guide
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('locator')} className="hover:text-[#F5DC73] cursor-pointer">
                  Recycling Locator
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-white text-xs">Services</p>
            <ul className="space-y-1.5 text-xs text-[#C7D8C2]">
              <li>
                <button type="button" onClick={() => navigate(currentUser ? 'book' : 'auth')} className="hover:text-[#F5DC73] cursor-pointer">
                  Doorstep Pickup
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate(currentUser ? 'ecoexchange' : 'auth')} className="hover:text-[#F5DC73] cursor-pointer">
                  EcoExchange Marketplace
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate(currentUser ? 'report-waste' : 'auth')} className="hover:text-[#F5DC73] cursor-pointer">
                  Community Waste Reporting
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-bold text-white text-xs">Contact &amp; Mode</p>
            <p className="text-xs text-[#C7D8C2]">hello@ecosort.example</p>
            <p className="text-xs text-[#A9C8A5]">
              Demo Mode active with local browser persistence.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
