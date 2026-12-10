export type RadarWasteCategory =
  | 'Plastic Waste'
  | 'Paper & Cardboard'
  | 'Glass Waste'
  | 'Metal Waste'
  | 'E-Waste'
  | 'Wet / Organic Waste'
  | 'Dry / Recyclable Waste'
  | 'Hazardous Waste';

export interface CategoryStyle {
  category: RadarWasteCategory;
  stroke: string;
  badgeBg: string;
  badgeText: string;
  softBg: string;
}

export const RADAR_CATEGORY_STYLES: Record<RadarWasteCategory, CategoryStyle> = {
  'Plastic Waste': {
    category: 'Plastic Waste',
    stroke: '#2563EB',
    badgeBg: '#2563EB',
    badgeText: '#FFFFFF',
    softBg: 'bg-blue-50 text-blue-900 border-blue-200',
  },
  'Paper & Cardboard': {
    category: 'Paper & Cardboard',
    stroke: '#D97706',
    badgeBg: '#D97706',
    badgeText: '#FFFFFF',
    softBg: 'bg-amber-50 text-amber-950 border-amber-200',
  },
  'Glass Waste': {
    category: 'Glass Waste',
    stroke: '#0D9488',
    badgeBg: '#0D9488',
    badgeText: '#FFFFFF',
    softBg: 'bg-teal-50 text-teal-950 border-teal-200',
  },
  'Metal Waste': {
    category: 'Metal Waste',
    stroke: '#475569',
    badgeBg: '#475569',
    badgeText: '#FFFFFF',
    softBg: 'bg-slate-100 text-slate-900 border-slate-300',
  },
  'E-Waste': {
    category: 'E-Waste',
    stroke: '#7C3AED',
    badgeBg: '#7C3AED',
    badgeText: '#FFFFFF',
    softBg: 'bg-violet-50 text-violet-950 border-violet-200',
  },
  'Wet / Organic Waste': {
    category: 'Wet / Organic Waste',
    stroke: '#16A34A',
    badgeBg: '#16A34A',
    badgeText: '#FFFFFF',
    softBg: 'bg-emerald-50 text-emerald-950 border-emerald-200',
  },
  'Dry / Recyclable Waste': {
    category: 'Dry / Recyclable Waste',
    stroke: '#27845A',
    badgeBg: '#174D38',
    badgeText: '#FFFFFF',
    softBg: 'bg-[#A9C8A5]/25 text-[#174D38] border-[#A9C8A5]',
  },
  'Hazardous Waste': {
    category: 'Hazardous Waste',
    stroke: '#DC2626',
    badgeBg: '#DC2626',
    badgeText: '#FFFFFF',
    softBg: 'bg-rose-50 text-rose-950 border-rose-200',
  },
};

const LABEL_MAP: Record<string, RadarWasteCategory> = {
  // Plastic
  bottle: 'Plastic Waste',
  toothbrush: 'Plastic Waste',
  frisbee: 'Plastic Waste',
  // Paper & Cardboard
  book: 'Paper & Cardboard',
  kite: 'Paper & Cardboard',
  // Glass
  'wine glass': 'Glass Waste',
  vase: 'Glass Waste',
  // Metal
  fork: 'Metal Waste',
  knife: 'Metal Waste',
  spoon: 'Metal Waste',
  scissors: 'Metal Waste',
  // E-Waste
  'cell phone': 'E-Waste',
  laptop: 'E-Waste',
  keyboard: 'E-Waste',
  mouse: 'E-Waste',
  remote: 'E-Waste',
  tv: 'E-Waste',
  microwave: 'E-Waste',
  oven: 'E-Waste',
  toaster: 'E-Waste',
  refrigerator: 'E-Waste',
  clock: 'E-Waste',
  'hair drier': 'E-Waste',
  // Wet / Organic
  banana: 'Wet / Organic Waste',
  apple: 'Wet / Organic Waste',
  orange: 'Wet / Organic Waste',
  broccoli: 'Wet / Organic Waste',
  carrot: 'Wet / Organic Waste',
  sandwich: 'Wet / Organic Waste',
  'hot dog': 'Wet / Organic Waste',
  pizza: 'Wet / Organic Waste',
  donut: 'Wet / Organic Waste',
  cake: 'Wet / Organic Waste',
  'potted plant': 'Wet / Organic Waste',
  // Hazardous (if matched)
  battery: 'Hazardous Waste',
  lighter: 'Hazardous Waste',
  // Dry / Recyclable & Reusable
  cup: 'Dry / Recyclable Waste',
  bowl: 'Dry / Recyclable Waste',
  backpack: 'Dry / Recyclable Waste',
  handbag: 'Dry / Recyclable Waste',
  suitcase: 'Dry / Recyclable Waste',
  umbrella: 'Dry / Recyclable Waste',
  chair: 'Dry / Recyclable Waste',
  teddy: 'Dry / Recyclable Waste',
  'teddy bear': 'Dry / Recyclable Waste',
};

export function mapLabelToWasteCategory(rawLabel: string): RadarWasteCategory {
  const normalized = rawLabel.trim().toLowerCase();
  if (LABEL_MAP[normalized]) return LABEL_MAP[normalized];
  if (normalized.includes('bottle') || normalized.includes('plastic')) return 'Plastic Waste';
  if (normalized.includes('book') || normalized.includes('paper') || normalized.includes('box'))
    return 'Paper & Cardboard';
  if (normalized.includes('glass') || normalized.includes('jar')) return 'Glass Waste';
  if (normalized.includes('can') || normalized.includes('metal') || normalized.includes('tin'))
    return 'Metal Waste';
  if (
    normalized.includes('phone') ||
    normalized.includes('laptop') ||
    normalized.includes('electronic') ||
    normalized.includes('cable')
  )
    return 'E-Waste';
  if (normalized.includes('battery') || normalized.includes('chemical') || normalized.includes('spray'))
    return 'Hazardous Waste';
  if (normalized.includes('fruit') || normalized.includes('food') || normalized.includes('plant'))
    return 'Wet / Organic Waste';
  return 'Dry / Recyclable Waste';
}

export function formatObjectLabel(rawLabel: string): string {
  return rawLabel
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}
