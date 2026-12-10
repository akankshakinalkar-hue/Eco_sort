import {
  AppNotification,
  CalendarEvent,
  CollectionBooking,
  EcoChallenge,
  EcoPointsEntry,
  GuideCategoryEntry,
  MarketplaceListing,
  QuizQuestion,
  RecyclingCentre,
  RewardCatalogItem,
  ScanHistoryItem,
  ServiceProviderProfile,
  UserAccount,
  WasteCategory8,
  WasteReport,
} from '../types/ecosort';

export const HERO_SEGREGATION_IMAGE =
  '/src/assets/images/ecosort_hero_segregation_1796661005014.jpg';

export const CORE_WASTE_CATEGORIES: Array<{
  name: WasteCategory8;
  binNote: string;
  examples: string;
  caution: string;
}> = [
  {
    name: 'Wet/Organic',
    binNote: 'Green / Compost Bin',
    examples: 'Fruit peels, vegetable trimmings, coffee grounds, yard clippings',
    caution: 'Remove produce stickers and plastic ties before composting.',
  },
  {
    name: 'Dry/Recyclable',
    binNote: 'Blue / Clean Dry Stream',
    examples: 'Clean mixed packaging, tetra cartons, clean dry tins',
    caution: 'Keep completely free of liquids and grease.',
  },
  {
    name: 'Plastic',
    binNote: 'Dry Plastic Stream (Check Resin #)',
    examples: 'PET #1 water bottles, HDPE #2 detergent & milk jugs',
    caution: 'Not all plastics are accepted—avoid dirty multi-layer wrappers.',
  },
  {
    name: 'Paper & Cardboard',
    binNote: 'Blue Paper Stream',
    examples: 'Corrugated shipping boxes, office paper, newspapers',
    caution: 'Grease-soaked pizza bases and plastic-lined cups are not recyclable.',
  },
  {
    name: 'Glass',
    binNote: 'Dry Glass Bin',
    examples: 'Clean food jars, beverage bottles',
    caution: 'Never mix mirrors, ceramics, or light bulbs with container glass.',
  },
  {
    name: 'Metal',
    binNote: 'Dry Metal Bin',
    examples: 'Aluminum beverage cans, rinsed tin food cans, clean foil balls',
    caution: 'Pressurized aerosol cans require local hazardous handling.',
  },
  {
    name: 'E-Waste',
    binNote: 'Certified E-Waste Drop-Off',
    examples: 'Phones, chargers, laptops, circuit boards, small cables',
    caution: 'Wipe personal data and never crush swollen lithium batteries.',
  },
  {
    name: 'Hazardous Waste',
    binNote: 'Special Hazardous Facility',
    examples: 'AA/lithium batteries, CFL bulbs, paint, expired medications',
    caution: 'Keep sealed & labelled separately from curbside bins.',
  },
];

export const RECYCLING_GUIDE_ENTRIES: GuideCategoryEntry[] = [
  {
    id: 'guide-plastic',
    category: 'Plastic',
    shortTag: 'Resin Codes #1, #2, #5',
    summary:
      'Rigid bottles and tubs (#1 PET, #2 HDPE, #5 PP) are the most widely recovered plastics when clean and dry.',
    binGuidance: 'Dry / Plastic Recycling Stream (check local municipal resin acceptance)',
    examples: ['PET #1 water & soda bottles', 'HDPE #2 shampoo & milk jugs', 'PP #5 yogurt tubs'],
    preparationSteps: [
      'Empty all liquid or food residue.',
      'Give a quick rinse and shake dry.',
      'Crush bottles lengthwise and keep caps screwed on if required locally.',
    ],
    doNotMix: [
      'Multi-layer chip bags & foil wrappers',
      'Expanded polystyrene foam (Styrofoam)',
      'Plastic bags tangled around rigid bottles',
    ],
    tips: [
      'Check the chasing-arrows number on the base—shape matters as much as code.',
      'Keep soft plastic films bundled separately for film drop-off where available.',
    ],
  },
  {
    id: 'guide-paper',
    category: 'Paper & Cardboard',
    shortTag: 'Clean Dry Fibres',
    summary:
      'Uncoated paper and corrugated cardboard retain strong fibre value when kept dry and oil-free.',
    binGuidance: 'Blue / Paper Recycling Bin',
    examples: ['Shipping cartons', 'Newspapers & magazines', 'Cereal boxes', 'Office notebooks'],
    preparationSteps: [
      'Remove plastic packing tape, foam inserts, and bubble wrap.',
      'Flatten cardboard boxes completely to save collection volume.',
      'Keep paper dry—wet paper moulds and loses fibre strength.',
    ],
    doNotMix: [
      'Oil-soaked pizza box bottoms',
      'Plastic-lined takeaway coffee cups',
      'Used tissues, napkins, or thermal receipts',
    ],
    tips: [
      'Tear off clean pizza box lids for paper recycling and compost the greasy base if permitted.',
    ],
  },
  {
    id: 'guide-glass',
    category: 'Glass',
    shortTag: 'Container Glass Only',
    summary:
      'Container glass jars and bottles can be remelted repeatedly when separated from heat-treated or ceramic glass.',
    binGuidance: 'Dedicated Glass Bin or Dry Stream (wrap broken shards safely)',
    examples: ['Jam & sauce jars', 'Juice & beverage bottles', 'Clean condiment bottles'],
    preparationSteps: [
      'Rinse jar interiors to remove oils or sugary sauces.',
      'Separate metal screw lids (recycle metal lids separately).',
      'If broken, wrap tightly in newspaper/cardboard and dispose per local safety rules.',
    ],
    doNotMix: [
      'Pyrex / ovenware & drinking glasses',
      'Window panes & mirrors',
      'Ceramic mugs, porcelain, or CFL bulbs',
    ],
    tips: [
      'Different melting temperatures in Pyrex and ceramics ruin entire batches of recycled cullet.',
    ],
  },
  {
    id: 'guide-metal',
    category: 'Metal',
    shortTag: 'Aluminum & Steel',
    summary:
      'Aluminum and steel cans recover over 90% of energy compared to virgin ore smelting.',
    binGuidance: 'Blue / Dry Metal Stream',
    examples: ['Aluminum soda cans', 'Steel soup & bean tins', 'Clean aluminum pie trays'],
    preparationSteps: [
      'Drain and rinse food tins cleanly.',
      'Tuck sharp tin lids safely inside the can before pinching the rim.',
      'Roll clean foil into a golf-ball-sized sphere so small scraps do not fall through screens.',
    ],
    doNotMix: [
      'Pressurized or half-full paint & aerosol cans',
      'Propane canisters or lithium-containing devices',
      'Food-encrusted foil sheets',
    ],
    tips: [
      'Use a quick magnet test: steel sticks to a magnet, aluminum does not—both are valuable.',
    ],
  },
  {
    id: 'guide-organic',
    category: 'Organic Waste',
    shortTag: 'Compostable Greens & Browns',
    summary:
      'Food scraps and garden trimmings return nutrients to soil via municipal biogas/composting instead of generating landfill methane.',
    binGuidance: 'Green / Wet Compost Bin',
    examples: ['Fruit & vegetable peels', 'Coffee grounds & paper filters', 'Eggshells', 'Dry leaves'],
    preparationSteps: [
      'Remove all plastic produce stickers, rubber bands, and twist-ties.',
      'Drain excess soups or cooking oils before tipping into the wet bin.',
      'Balance wet kitchen greens with dry brown leaves or coco-peat if home composting.',
    ],
    doNotMix: [
      'Plastic bags or synthetic tea bags',
      'Pet waste in backyard composters',
      'Glass shards or foil packets',
    ],
    tips: [
      'Freeze pungent scraps in a reusable container until collection morning to eliminate odours.',
    ],
  },
  {
    id: 'guide-ewaste',
    category: 'Electronic Waste',
    shortTag: 'Certified Take-Back',
    summary:
      'Electronics hold recoverable precious metals alongside lead, brominated flame retardants, and lithium batteries.',
    binGuidance: 'Certified E-Waste Collection Point or Scheduled Pickup',
    examples: ['Smartphones & laptops', 'USB cables & chargers', 'Routers', 'Small kitchen appliances'],
    preparationSteps: [
      'Back up important files and perform a full factory reset.',
      'Remove SIM cards and external memory cards.',
      'Coil cables neatly and keep devices intact (never puncture batteries).',
    ],
    doNotMix: [
      'Never place electronics in regular dry recycling or household trash',
      'Never burn PVC-coated wires',
    ],
    tips: [
      'Working electronics can be donated via EcoExchange before recycling.',
    ],
  },
  {
    id: 'guide-hazardous',
    category: 'Hazardous Waste',
    shortTag: 'Special Handling Required',
    summary:
      'Batteries, fluorescent lamps, solvents, and medical sharps pose fire, mercury, and toxicity hazards during transport.',
    binGuidance: 'Sealed & Labelled Household Hazardous Drop-Off Only',
    examples: ['AA/AAA & lithium-ion batteries', 'CFL bulbs & tubes', 'Expired medicines', 'Paints & solvents'],
    preparationSteps: [
      'Tape (+) and (-) terminals on batteries with clear tape to prevent short circuits.',
      'Keep chemicals in original labelled containers with tight lids.',
      'Place broken CFLs inside a rigid cardboard box or glass jar labelled "Mercury Hazard".',
    ],
    doNotMix: [
      'Never pour paint, motor oil, or medicines down sinks or drains',
      'Never toss loose lithium cells into compactor bins',
    ],
    tips: [
      'Check pharmacy take-back kiosks for expired prescriptions.',
    ],
  },
];

export const DEMO_USERS_BY_ROLE: Record<'user' | 'provider' | 'admin', UserAccount> = {
  user: {
    id: 'demo-user-01',
    name: 'Aarav Mehta',
    email: 'aarav.demo@ecosort.app',
    role: 'user',
    city: 'Greenwood Metro (Demo)',
    avatarInitials: 'AM',
    joinedAt: '2026-09-12',
    notificationPrefs: {
      pickupReminders: true,
      challengeAlerts: true,
      communityUpdates: true,
    },
  },
  provider: {
    id: 'demo-provider-01',
    name: 'GreenRoute Hauling Co.',
    email: 'dispatch.demo@ecosort.app',
    role: 'provider',
    city: 'Greenwood Metro (Demo)',
    avatarInitials: 'GR',
    joinedAt: '2026-06-04',
    notificationPrefs: {
      pickupReminders: true,
      challengeAlerts: false,
      communityUpdates: true,
    },
  },
  admin: {
    id: 'demo-admin-01',
    name: 'Maya Krishnan',
    email: 'admin.demo@ecosort.app',
    role: 'admin',
    city: 'Platform Operations',
    avatarInitials: 'MK',
    joinedAt: '2026-01-15',
    notificationPrefs: {
      pickupReminders: true,
      challengeAlerts: true,
      communityUpdates: true,
    },
  },
};

export const INITIAL_SCAN_HISTORY: ScanHistoryItem[] = [
  {
    id: 'scan-seed-1',
    userId: 'demo-user-01',
    isAmbiguous: false,
    clarityMessage: '',
    objectName: 'Clear PET Beverage Bottle',
    materialType: 'PET #1 Plastic',
    wasteCategory: 'Plastic',
    classificationStatus: 'Recyclable',
    disposalMethod: 'Place in Dry / Plastic Recycling Bin after rinsing and crushing.',
    preparationSteps: [
      'Empty remaining beverage completely.',
      'Quick-rinse and let drain dry.',
      'Crush bottle and reattach cap.',
    ],
    environmentalImpact:
      'Recycling PET #1 reduces virgin petroleum demand and prevents plastic persistence in waterways.',
    precautions: ['Do not include bottles containing motor oil or chemical solvents.'],
    contaminationWarning: 'Leftover sugary liquid contaminates paper in single-stream bins.',
    localRuleReminder: 'Confirm whether your municipality requires caps on or off.',
    isDemoSeed: true,
    createdAt: '2026-12-05T10:15:00.000Z',
  },
  {
    id: 'scan-seed-2',
    userId: 'demo-user-01',
    isAmbiguous: false,
    clarityMessage: '',
    objectName: 'Swollen Lithium Power Bank',
    materialType: 'Lithium-Ion Polymer & ABS Shell',
    wasteCategory: 'E-Waste',
    classificationStatus: 'Special Handling Required',
    disposalMethod: 'Drop off at a certified E-Waste / Battery Hazardous collection desk.',
    preparationSteps: [
      'Stop charging or using the device immediately.',
      'Store in a cool, non-flammable container away from combustibles.',
      'Hand directly to an E-Waste handler.',
    ],
    environmentalImpact:
      'Proper recovery safely captures cobalt and lithium while preventing collection truck fires.',
    precautions: ['Never puncture, bend, or place in regular curbside trash or recycling.'],
    contaminationWarning: 'Damaged lithium cells pose severe thermal runaway fire risk.',
    localRuleReminder: 'Verify certified hazardous e-waste drop-off hours locally.',
    isDemoSeed: true,
    createdAt: '2026-12-04T16:40:00.000Z',
  },
];

export const INITIAL_BOOKINGS: CollectionBooking[] = [
  {
    id: 'bk-seed-1',
    bookingCode: 'ECO-BK-4821',
    userId: 'demo-user-01',
    userName: 'Aarav Mehta',
    wasteType: 'E-Waste',
    estimatedWeightKg: 6.5,
    photos: [],
    address: '42 Maple Courtyard, Sector 4 (Demo Address)',
    preferredDate: '2026-12-09',
    timeSlot: '09:00 AM – 12:00 PM',
    instructions: 'Old router, two tangled laptop chargers, and a dead monitor.',
    status: 'Confirmed',
    assignedProviderId: 'prov-1',
    assignedProviderName: 'GreenRoute Hauling Co.',
    isDemoSeed: true,
    createdAt: '2026-12-05T08:30:00.000Z',
    updatedAt: '2026-12-05T09:10:00.000Z',
  },
  {
    id: 'bk-seed-2',
    bookingCode: 'ECO-BK-3910',
    userId: 'demo-user-01',
    userName: 'Aarav Mehta',
    wasteType: 'Paper & Cardboard',
    estimatedWeightKg: 14,
    photos: [],
    address: '42 Maple Courtyard, Sector 4 (Demo Address)',
    preferredDate: '2026-12-02',
    timeSlot: '02:00 PM – 05:00 PM',
    instructions: 'Flattened moving boxes stacked beside porch.',
    status: 'Collected',
    assignedProviderId: 'prov-1',
    assignedProviderName: 'GreenRoute Hauling Co.',
    isDemoSeed: true,
    createdAt: '2026-11-30T11:20:00.000Z',
    updatedAt: '2026-12-02T15:45:00.000Z',
  },
];

export const INITIAL_PROVIDERS: ServiceProviderProfile[] = [
  {
    id: 'prov-1',
    name: 'GreenRoute Hauling Co.',
    zone: 'Central & North Zones (Demo)',
    acceptedWasteTypes: ['Dry Waste', 'Plastic', 'Paper & Cardboard', 'E-Waste', 'Household Appliances'],
    available: true,
    dailyCapacityKg: 450,
    completedPickups: 128,
    rating: 4.9,
  },
  {
    id: 'prov-2',
    name: 'UrbanCompost Collective',
    zone: 'East & Garden Districts (Demo)',
    acceptedWasteTypes: ['Wet Waste', 'Garden Waste', 'Dry Waste'],
    available: true,
    dailyCapacityKg: 320,
    completedPickups: 94,
    rating: 4.8,
  },
];

export const INITIAL_RECYCLING_CENTRES: RecyclingCentre[] = [
  {
    id: 'ctr-demo-1',
    name: 'Northgate Material Recovery Hub (Demo Sample)',
    address: '104 Civic Eco Way, North District (Illustrative Demo Address)',
    city: 'Greenwood',
    postalCode: '560001',
    mapX: 28,
    mapY: 32,
    distanceKm: 1.8,
    acceptedCategories: ['Dry/Recyclable', 'Plastic', 'Paper & Cardboard', 'Glass', 'Metal'],
    openingHours: 'Mon–Sat · 8:00 AM – 6:00 PM',
    contactInfo: 'Sample Contact · Verified Demo Entry',
    verified: true,
    isDemoSeed: true,
  },
  {
    id: 'ctr-demo-2',
    name: 'CircuitSafe E-Waste & Battery Drop (Demo Sample)',
    address: '215 Tech Park Annex, East Zone (Illustrative Demo Address)',
    city: 'Greenwood',
    postalCode: '560038',
    mapX: 68,
    mapY: 42,
    distanceKm: 3.4,
    acceptedCategories: ['E-Waste', 'Hazardous Waste', 'Metal'],
    openingHours: 'Tue–Sun · 9:30 AM – 5:30 PM',
    contactInfo: 'Sample Contact · Verified Demo Entry',
    verified: true,
    isDemoSeed: true,
  },
  {
    id: 'ctr-demo-3',
    name: 'Riverbend Organic & Garden Compost Yard (Demo Sample)',
    address: '78 Creekside Lane, South Ward (Illustrative Demo Address)',
    city: 'Riverbend',
    postalCode: '560034',
    mapX: 46,
    mapY: 74,
    distanceKm: 4.9,
    acceptedCategories: ['Wet/Organic', 'Paper & Cardboard'],
    openingHours: 'Daily · 7:00 AM – 1:00 PM',
    contactInfo: 'Sample Contact · Pending Admin Review',
    verified: false,
    isDemoSeed: true,
  },
];

export const INITIAL_MARKETPLACE_LISTINGS: MarketplaceListing[] = [
  {
    id: 'mkt-seed-1',
    ownerId: 'other-user-1',
    ownerName: 'Nadia Patel',
    title: 'Solid Oak 3-Tier Bookshelf',
    description:
      'Sturdy solid wood bookcase in clean condition with minimal wear. Great for a study or living room. Pick up on weekends.',
    category: 'Furniture',
    condition: 'Good',
    listingType: 'Low-Cost Resale',
    price: 25,
    location: 'North District · 2.1 km away',
    photos: ['/src/assets/images/ecoexchange_bookshelf_1796661003280.jpg'],
    status: 'Available',
    requests: [],
    isDemoSeed: true,
    createdAt: '2026-12-03T14:00:00.000Z',
  },
  {
    id: 'mkt-seed-2',
    ownerId: 'demo-user-01',
    ownerName: 'Aarav Mehta',
    title: 'Wireless Over-Ear Headphones',
    description:
      'Clean matte charcoal Bluetooth headphones with USB-C charging cable. Holds 22+ hours of charge.',
    category: 'Electronics',
    condition: 'Like New',
    listingType: 'Low-Cost Resale',
    price: 30,
    location: 'Sector 4 · Nearby',
    photos: ['/src/assets/images/ecoexchange_headphones_1796661004458.jpg'],
    status: 'Available',
    requests: [],
    isDemoSeed: true,
    createdAt: '2026-12-04T09:15:00.000Z',
  },
  {
    id: 'mkt-seed-3',
    ownerId: 'other-user-2',
    ownerName: 'Liam Chen',
    title: 'Organic Cotton Utility Jacket (Size M)',
    description:
      'Lightly worn sage-green canvas chore jacket. Freshly laundered and ready for a second wardrobe.',
    category: 'Clothing',
    condition: 'Like New',
    listingType: 'Free Donation',
    price: 0,
    location: 'East Zone · 3.0 km away',
    photos: ['/src/assets/images/ecoexchange_jacket_1796661004467.jpg'],
    status: 'Available',
    requests: [],
    isDemoSeed: true,
    createdAt: '2026-12-05T11:30:00.000Z',
  },
];

export const INITIAL_WASTE_REPORTS: WasteReport[] = [
  {
    id: 'rpt-seed-1',
    reportCode: 'ECO-RPT-2044',
    userId: 'demo-user-01',
    reporterName: 'Aarav Mehta',
    issueCategory: 'Overflowing Bins',
    location: 'Corner of Oak Ave & 5th Street (Demo)',
    description: 'Public dual-stream recycling bin overflowing since Tuesday morning.',
    status: 'Under Review',
    isDemoSeed: true,
    createdAt: '2026-12-04T08:20:00.000Z',
    updatedAt: '2026-12-04T12:10:00.000Z',
  },
  {
    id: 'rpt-seed-2',
    reportCode: 'ECO-RPT-1988',
    userId: 'other-user-3',
    reporterName: 'Priya Nair',
    issueCategory: 'Illegal Dumping',
    location: 'Canal Path Trailhead (Demo)',
    description: 'Construction drywall scraps and plastic sacks left beside trail entrance.',
    status: 'Assigned',
    isDemoSeed: true,
    createdAt: '2026-12-02T17:45:00.000Z',
    updatedAt: '2026-12-03T10:00:00.000Z',
  },
];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'cal-seed-1',
    title: 'Recurring Wet / Organic Pickup',
    date: '2026-12-08',
    type: 'recurring',
    category: 'Wet Waste',
    time: '08:00 AM',
    notes: 'Set out green organic bin before 8:00 AM.',
    isDemoSeed: true,
  },
  {
    id: 'cal-seed-2',
    title: 'E-Waste Doorstep Collection (ECO-BK-4821)',
    date: '2026-12-09',
    type: 'pickup',
    category: 'E-Waste',
    time: '09:00 AM – 12:00 PM',
    notes: 'Assigned to GreenRoute Hauling Co.',
    isDemoSeed: true,
  },
  {
    id: 'cal-seed-3',
    title: 'Dry Recyclable Curbside Route',
    date: '2026-12-10',
    type: 'recurring',
    category: 'Dry Waste',
    time: '09:00 AM',
    notes: 'Clean rinsed plastic, metal, and flattened cardboard.',
    isDemoSeed: true,
  },
  {
    id: 'cal-seed-4',
    title: 'Community E-Waste & Battery Drive (Demo)',
    date: '2026-12-13',
    type: 'drive',
    category: 'E-Waste & Batteries',
    time: '10:00 AM – 03:00 PM',
    notes: 'Illustrative neighbourhood weekend drop-off event.',
    isDemoSeed: true,
  },
];

export const INITIAL_CHALLENGES: EcoChallenge[] = [
  {
    id: 'chg-1',
    title: 'Segregate Household Waste Today',
    description: 'Log or scan at least 1 wet and 1 dry item cleanly without contamination.',
    cadence: 'Daily',
    target: 2,
    progress: 1,
    pointsReward: 30,
    completed: false,
  },
  {
    id: 'chg-2',
    title: 'Identify 5 Items via AI Scanner',
    description: 'Use EcoSort AI Waste Scanner to classify 5 household items.',
    cadence: 'Weekly',
    target: 5,
    progress: 2,
    pointsReward: 100,
    completed: false,
  },
  {
    id: 'chg-3',
    title: 'Complete the Recycling Quiz',
    description: 'Score 70% or higher on the 10-question EcoSort Recycling Quiz.',
    cadence: 'Weekly',
    target: 1,
    progress: 0,
    pointsReward: 75,
    completed: false,
  },
];

export const INITIAL_POINTS_LEDGER: EcoPointsEntry[] = [
  {
    id: 'pts-1',
    action: 'Paper & Cardboard Pickup Completed (ECO-BK-3910)',
    points: 80,
    status: 'Demo',
    createdAt: '2026-12-02T16:00:00.000Z',
  },
  {
    id: 'pts-2',
    action: 'AI Scanner Item Identification',
    points: 20,
    status: 'Demo',
    createdAt: '2026-12-05T10:15:00.000Z',
  },
  {
    id: 'pts-3',
    action: 'Community Waste Report Submitted (ECO-RPT-2044)',
    points: 35,
    status: 'Demo',
    createdAt: '2026-12-04T08:25:00.000Z',
  },
];

export const INITIAL_REWARD_CATALOG: RewardCatalogItem[] = [
  {
    id: 'rew-1',
    title: 'Organic Compost Starter Kit (Demo Reward)',
    partner: 'GreenThumb Nursery (Demo)',
    pointsCost: 120,
    description: 'Sample demo voucher for cocopeat brick & bio-compost culture.',
    category: 'Home Composting',
    redeemed: false,
  },
  {
    id: 'rew-2',
    title: 'Stainless Steel Refill Tumbler (Demo Reward)',
    partner: 'EcoCafé Collective (Demo)',
    pointsCost: 200,
    description: 'Sample demo reward promoting zero single-use takeaway cups.',
    category: 'Zero Waste Gear',
    redeemed: false,
  },
  {
    id: 'rew-3',
    title: 'Plant a Native Sapling Badge (Demo Reward)',
    partner: 'City Canopy Initiative (Demo)',
    pointsCost: 150,
    description: 'Illustrative community reforestation sponsorship credit.',
    category: 'Community Impact',
    redeemed: false,
  },
];

export const DEMO_LEADERBOARD = [
  { rank: 1, name: 'Ananya Rao (Demo)', points: 640, badge: 'Zero-Waste Champion' },
  { rank: 2, name: 'Devon Brooks (Demo)', points: 515, badge: 'E-Waste Guardian' },
  { rank: 3, name: 'Sana Kapoor (Demo)', points: 430, badge: 'Compost Pro' },
];

export const RECYCLING_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'What should you do with a pizza box whose bottom half is soaked in cheese and oil?',
    options: [
      'Put the entire box in the Blue Dry paper recycling bin',
      'Tear off the clean top lid for paper recycling and compost/discard the greasy bottom',
      'Wash the cardboard with dish soap and recycle it',
      'Put it in the glass recycling bin',
    ],
    correctIndex: 1,
    explanation:
      'Grease binds to paper fibres and ruins clean paper pulp batches. Only the unstained lid belongs in paper recycling; the greasy base goes to compost (if accepted locally) or trash.',
    category: 'Paper & Cardboard',
  },
  {
    id: 'q2',
    question: 'Why are most single-use takeaway paper coffee cups rejected from standard paper recycling?',
    options: [
      'They are dyed brown',
      'They contain a thin inner polyethylene plastic waterproof lining',
      'Coffee stains dissolve recycling machinery',
      'They are too small to sort',
    ],
    correctIndex: 1,
    explanation:
      'Paper coffee cups have a bonded plastic liner that cannot separate in standard paper pulpers unless sent to specialized cup-recovery facilities.',
    category: 'Paper & Cardboard',
  },
  {
    id: 'q3',
    question: 'Before dropping off AA or lithium-ion batteries at a hazardous collection desk, what safety step should you take?',
    options: [
      'Submerge them in saltwater',
      'Tape the positive and negative terminals with clear or electrical tape',
      'Crush them flat to save space',
      'Mix them into your aluminum can bag',
    ],
    correctIndex: 1,
    explanation:
      'Taping battery terminals prevents residual charges from short-circuiting against other metal objects and causing fires during storage or transport.',
    category: 'Hazardous Waste',
  },
  {
    id: 'q4',
    question: 'Which items must NEVER be mixed into a container glass recycling bin?',
    options: [
      'Rinsed jam jars',
      'Clear beverage bottles',
      'Pyrex ovenware, mirrors, and ceramic mugs',
      'Green olive oil bottles',
    ],
    correctIndex: 2,
    explanation:
      'Heat-treated Pyrex, mirrors, and ceramics melt at different temperatures than container glass and contaminate recycled glass cullet.',
    category: 'Glass',
  },
  {
    id: 'q5',
    question: 'What is "wishcycling"?',
    options: [
      'Fixing broken bicycles for reuse',
      'Tossing questionable non-recyclable items into the recycling bin hoping they get recycled',
      'Buying products made from 100% recycled ocean plastic',
      'Scheduling an early morning waste pickup',
    ],
    correctIndex: 1,
    explanation:
      'Wishcycling introduces contaminants, tanglers, and hazardous objects into recycling streams, raising sorting costs and sending whole loads to landfill.',
    category: 'Dry/Recyclable',
  },
  {
    id: 'q6',
    question: 'Which plastic resin codes are most commonly accepted in municipal curbside recycling?',
    options: [
      '#1 (PET) and #2 (HDPE)',
      '#3 (PVC) and #6 (Polystyrene Foam)',
      'All plastics marked #7 (Other)',
      'Thin multi-layer snack wrappers only',
    ],
    correctIndex: 0,
    explanation:
      'PET (#1) bottles and HDPE (#2) jugs have the strongest global recycling markets, though local municipal rules should always be verified.',
    category: 'Plastic',
  },
  {
    id: 'q7',
    question: 'How should you prepare aluminum foil before placing clean foil in recycling?',
    options: [
      'Leave tiny flat scraps loose in the bin',
      'Ball clean foil into a sphere at least the size of a golf ball',
      'Keep leftover cheese stuck to it',
      'Mix it with wet compost',
    ],
    correctIndex: 1,
    explanation:
      'Small flat foil scraps slip through sorting screens at recycling plants. Balling clean foil helps automated eddy-current sorters recover it.',
    category: 'Metal',
  },
  {
    id: 'q8',
    question: 'What is the safest way to handle a broken CFL fluorescent light bulb?',
    options: [
      'Vacuum the shards immediately',
      'Sweep carefully with stiff cardboard, wipe with damp paper towel, seal in a labelled rigid container for hazardous drop-off',
      'Toss the shards loose into the Blue Dry glass bin',
      'Flush powder down the sink',
    ],
    correctIndex: 1,
    explanation:
      'CFL bulbs contain trace mercury vapor. Never vacuum them (which spreads mercury aerosols) and keep sealed shards out of standard glass recycling.',
    category: 'Hazardous Waste',
  },
  {
    id: 'q9',
    question: 'What should you do with produce stickers and rubber bands on fruit and vegetable scraps?',
    options: [
      'Leave them on—they break down in 2 days',
      'Remove them before placing scraps into the Wet / Compost bin',
      'Spray them with water',
      'Bury them deeper in compost',
    ],
    correctIndex: 1,
    explanation:
      'Plastic produce stickers and synthetic rubber bands do not biodegrade in composting systems and contaminate finished soil.',
    category: 'Wet/Organic',
  },
  {
    id: 'q10',
    question: 'Before recycling or donating an old smartphone via E-Waste or EcoExchange, what is essential?',
    options: [
      'Submerge it in water to discharge the battery',
      'Back up data, remove SIM/SD cards, and perform a full factory reset',
      'Pry open the lithium battery with a metal screwdriver',
      'Put it in the regular Blue Dry plastic bin',
    ],
    correctIndex: 1,
    explanation:
      'Protecting personal privacy and keeping lithium batteries intact inside the casing ensures safe handling at certified E-Waste facilities.',
    category: 'E-Waste',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Demo Mode Active',
    message: 'Running with local persistence & demo seed data. Gemini AI routes use server-side keys.',
    read: false,
    createdAt: '2026-12-07T08:00:00.000Z',
  },
  {
    id: 'notif-2',
    title: 'Upcoming Collection (Demo)',
    message: 'Booking ECO-BK-4821 for E-Waste is scheduled for Dec 9 (09:00 AM – 12:00 PM).',
    read: false,
    createdAt: '2026-12-06T14:20:00.000Z',
  },
];
