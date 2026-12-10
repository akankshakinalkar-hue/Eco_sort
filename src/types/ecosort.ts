export type UserRole = 'user' | 'provider' | 'admin';

export type AppPage =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'scanner'
  | 'ecobot'
  | 'guide'
  | 'quiz'
  | 'book'
  | 'bookings'
  | 'locator'
  | 'ecoexchange'
  | 'my-listings'
  | 'report-waste'
  | 'calendar'
  | 'rewards'
  | 'profile'
  | 'provider'
  | 'admin';

export type WasteCategory8 =
  | 'Wet/Organic'
  | 'Dry/Recyclable'
  | 'Plastic'
  | 'Paper & Cardboard'
  | 'Glass'
  | 'Metal'
  | 'E-Waste'
  | 'Hazardous Waste';

export type ClassificationStatus =
  | 'Recyclable'
  | 'Non-Recyclable'
  | 'Reusable'
  | 'Special Handling Required';

export interface ScanAnalysisResult {
  isAmbiguous: boolean;
  clarityMessage: string;
  objectName: string;
  materialType: string;
  wasteCategory: WasteCategory8;
  classificationStatus: ClassificationStatus;
  disposalMethod: string;
  preparationSteps: string[];
  environmentalImpact: string;
  precautions: string[];
  contaminationWarning: string;
  localRuleReminder: string;
}

export interface ScanHistoryItem extends ScanAnalysisResult {
  id: string;
  userId: string;
  imagePreview?: string;
  notes?: string;
  isDemoSeed: boolean;
  source?: 'gemini' | 'offline';
  createdAt: string;
}

export type CollectionWasteType =
  | 'Wet Waste'
  | 'Dry Waste'
  | 'Plastic'
  | 'Paper & Cardboard'
  | 'E-Waste'
  | 'Batteries'
  | 'Old Furniture'
  | 'Household Appliances'
  | 'Bulk Waste'
  | 'Garden Waste';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Assigned'
  | 'Pickup in Progress'
  | 'Collected'
  | 'Cancelled';

export interface CollectionBooking {
  id: string;
  bookingCode: string;
  userId: string;
  userName: string;
  wasteType: CollectionWasteType;
  estimatedWeightKg: number;
  recommendedVehicle?: string;
  estimatedVolumeLabel?: string;
  photos: string[];
  address: string;
  preferredDate: string;
  timeSlot: string;
  instructions: string;
  status: BookingStatus;
  assignedProviderId?: string;
  assignedProviderName?: string;
  isDemoSeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceProviderProfile {
  id: string;
  name: string;
  zone: string;
  acceptedWasteTypes: CollectionWasteType[];
  available: boolean;
  dailyCapacityKg: number;
  completedPickups: number;
  rating: number;
}

export interface RecyclingCentre {
  id: string;
  name: string;
  address: string;
  city: string;
  postalCode: string;
  mapX: number; // percentage position 10..90 for interactive demo map
  mapY: number;
  distanceKm: number;
  acceptedCategories: WasteCategory8[];
  openingHours: string;
  contactInfo: string;
  verified: boolean;
  isDemoSeed: boolean;
}

export type MarketplaceCategory =
  | 'Electronics'
  | 'Furniture'
  | 'Books'
  | 'Clothing'
  | 'Household Appliances'
  | 'Toys';

export type MarketplaceCondition = 'Like New' | 'Good' | 'Fair';

export interface MarketplaceRequest {
  id: string;
  requesterName: string;
  message: string;
  createdAt: string;
}

export interface MarketplaceListing {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  category: MarketplaceCategory;
  condition: MarketplaceCondition;
  listingType: 'Free Donation' | 'Low-Cost Resale';
  price: number;
  location: string;
  photos: string[];
  tags?: string[];
  aiConditionNotes?: string;
  status: 'Available' | 'Requested' | 'Claimed';
  requests: MarketplaceRequest[];
  isDemoSeed: boolean;
  createdAt: string;
}

export interface EcoExchangeDraftResult {
  isAmbiguousOrProhibited: boolean;
  validationMessage: string;
  title: string;
  category: MarketplaceCategory;
  condition: MarketplaceCondition;
  conditionNotes: string;
  description: string;
  listingRecommendation: 'Free Donation' | 'Low-Cost Resale';
  suggestedPrice: number;
  pricingOrImpactReason: string;
  tags: string[];
}

export type WasteReportIssue =
  | 'Uncollected Garbage'
  | 'Overflowing Bins'
  | 'Illegal Dumping'
  | 'Open Waste Burning'
  | 'Damaged Public Dustbins';

export type WasteReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'Resolved';

export interface WasteReport {
  id: string;
  reportCode: string;
  userId: string;
  reporterName: string;
  issueCategory: WasteReportIssue;
  location: string;
  description: string;
  photo?: string;
  status: WasteReportStatus;
  isDemoSeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: 'pickup' | 'recurring' | 'drive' | 'reminder';
  category: string;
  time: string;
  notes: string;
  isDemoSeed: boolean;
}

export interface EcoChallenge {
  id: string;
  title: string;
  description: string;
  cadence: 'Daily' | 'Weekly';
  target: number;
  progress: number;
  pointsReward: number;
  completed: boolean;
}

export interface EcoPointsEntry {
  id: string;
  action: string;
  points: number;
  status: 'Verified' | 'Demo' | 'Pending';
  createdAt: string;
}

export interface RewardCatalogItem {
  id: string;
  title: string;
  partner: string;
  pointsCost: number;
  description: string;
  category: string;
  redeemed: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface GuideCategoryEntry {
  id: string;
  category: string;
  shortTag: string;
  summary: string;
  binGuidance: string;
  examples: string[];
  preparationSteps: string[];
  doNotMix: string[];
  tips: string[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  avatarInitials: string;
  joinedAt: string;
  notificationPrefs: {
    pickupReminders: boolean;
    challengeAlerts: boolean;
    communityUpdates: boolean;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  source?: 'gemini' | 'offline';
  timestamp: string;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}
