import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AppNotification,
  AppPage,
  BookingStatus,
  CalendarEvent,
  ChatMessage,
  CollectionBooking,
  EcoChallenge,
  EcoPointsEntry,
  MarketplaceListing,
  RecyclingCentre,
  RewardCatalogItem,
  ScanHistoryItem,
  ServiceProviderProfile,
  ToastNotice,
  UserAccount,
  UserRole,
  WasteReport,
  WasteReportStatus,
} from '../types/ecosort';
import {
  DEMO_USERS_BY_ROLE,
  INITIAL_BOOKINGS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CHALLENGES,
  INITIAL_MARKETPLACE_LISTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POINTS_LEDGER,
  INITIAL_PROVIDERS,
  INITIAL_RECYCLING_CENTRES,
  INITIAL_REWARD_CATALOG,
  INITIAL_SCAN_HISTORY,
  INITIAL_WASTE_REPORTS,
} from '../data/demoData';
import { hasClientGeminiKey } from '../services/geminiService';

const STORAGE_KEY = 'ecosort_platform_state_v1';

interface PersistedState {
  currentUser: UserAccount | null;
  scans: ScanHistoryItem[];
  bookings: CollectionBooking[];
  providers: ServiceProviderProfile[];
  centres: RecyclingCentre[];
  listings: MarketplaceListing[];
  reports: WasteReport[];
  calendarEvents: CalendarEvent[];
  challenges: EcoChallenge[];
  pointsLedger: EcoPointsEntry[];
  rewardsCatalog: RewardCatalogItem[];
  quizBestScore: number | null;
  quizAttempts: number;
  notifications: AppNotification[];
  chatHistory: ChatMessage[];
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        currentUser: parsed.currentUser ?? null,
        scans: parsed.scans ?? INITIAL_SCAN_HISTORY,
        bookings: parsed.bookings ?? INITIAL_BOOKINGS,
        providers: parsed.providers ?? INITIAL_PROVIDERS,
        centres: parsed.centres ?? INITIAL_RECYCLING_CENTRES,
        listings: parsed.listings ?? INITIAL_MARKETPLACE_LISTINGS,
        reports: parsed.reports ?? INITIAL_WASTE_REPORTS,
        calendarEvents: parsed.calendarEvents ?? INITIAL_CALENDAR_EVENTS,
        challenges: parsed.challenges ?? INITIAL_CHALLENGES,
        pointsLedger: parsed.pointsLedger ?? INITIAL_POINTS_LEDGER,
        rewardsCatalog: parsed.rewardsCatalog ?? INITIAL_REWARD_CATALOG,
        quizBestScore: parsed.quizBestScore ?? null,
        quizAttempts: parsed.quizAttempts ?? 0,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        chatHistory: parsed.chatHistory ?? [],
      };
    }
  } catch {
    // Ignore corrupt localStorage and use defaults
  }

  return {
    currentUser: null,
    scans: INITIAL_SCAN_HISTORY,
    bookings: INITIAL_BOOKINGS,
    providers: INITIAL_PROVIDERS,
    centres: INITIAL_RECYCLING_CENTRES,
    listings: INITIAL_MARKETPLACE_LISTINGS,
    reports: INITIAL_WASTE_REPORTS,
    calendarEvents: INITIAL_CALENDAR_EVENTS,
    challenges: INITIAL_CHALLENGES,
    pointsLedger: INITIAL_POINTS_LEDGER,
    rewardsCatalog: INITIAL_REWARD_CATALOG,
    quizBestScore: null,
    quizAttempts: 0,
    notifications: INITIAL_NOTIFICATIONS,
    chatHistory: [],
  };
}

interface EcoSortContextValue extends PersistedState {
  currentPage: AppPage;
  navigate: (page: AppPage) => void;
  geminiConfigured: boolean | null;
  totalEcoPoints: number;
  verifiedPoints: number;
  demoPoints: number;
  unreadNotifications: number;
  toasts: ToastNotice[];
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;

  // Auth & Profile
  loginAsDemoRole: (role: UserRole, redirectPage?: AppPage) => void;
  loginWithCredentials: (email: string, role?: UserRole) => void;
  signUpDemo: (name: string, email: string, city: string, role: UserRole) => void;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<UserAccount, 'name' | 'city' | 'notificationPrefs'>>) => void;

  // AI Scanner & EcoBot
  addScanResult: (scan: Omit<ScanHistoryItem, 'id' | 'userId' | 'isDemoSeed' | 'createdAt'>) => ScanHistoryItem;
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;

  // Bookings & Providers
  createBooking: (
    data: Omit<CollectionBooking, 'id' | 'bookingCode' | 'userId' | 'userName' | 'status' | 'isDemoSeed' | 'createdAt' | 'updatedAt'>
  ) => CollectionBooking;
  updateBookingStatus: (id: string, status: BookingStatus, providerId?: string) => void;
  rescheduleBooking: (id: string, preferredDate: string, timeSlot: string) => void;
  cancelBooking: (id: string) => void;
  toggleProviderAvailability: (providerId: string) => void;

  // Locator / Centres
  addCentre: (data: Omit<RecyclingCentre, 'id' | 'isDemoSeed' | 'mapX' | 'mapY'>) => void;
  toggleCentreVerified: (id: string) => void;

  // EcoExchange
  createListing: (
    data: Omit<MarketplaceListing, 'id' | 'ownerId' | 'ownerName' | 'status' | 'requests' | 'isDemoSeed' | 'createdAt'>
  ) => void;
  updateListing: (id: string, updates: Partial<MarketplaceListing>) => void;
  deleteListing: (id: string) => void;
  requestListing: (id: string, message: string) => void;
  markListingClaimed: (id: string) => void;

  // Reports
  createReport: (
    data: Omit<WasteReport, 'id' | 'reportCode' | 'userId' | 'reporterName' | 'status' | 'isDemoSeed' | 'createdAt' | 'updatedAt'>
  ) => WasteReport;
  updateReportStatus: (id: string, status: WasteReportStatus) => void;

  // Calendar
  addCalendarEvent: (data: Omit<CalendarEvent, 'id' | 'isDemoSeed'>) => void;
  deleteCalendarEvent: (id: string) => void;

  // Rewards & Quiz
  recordQuizAttempt: (score: number, total: number) => void;
  redeemReward: (id: string) => void;
  advanceSegregationChallenge: () => void;

  // Notifications & Reset
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const EcoSortContext = createContext<EcoSortContextValue | null>(null);

export function EcoSortProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/login' && !state.currentUser) {
      return 'auth';
    }
    if (!state.currentUser) return 'landing';
    if (state.currentUser.role === 'admin') return 'admin';
    if (state.currentUser.role === 'provider') return 'provider';
    return 'dashboard';
  });
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota warnings
    }
  }, [state]);

  useEffect(() => {
    fetch('/api/health')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || !contentType.includes('application/json')) {
          setGeminiConfigured(hasClientGeminiKey());
          return;
        }
        const data = await res.json();
        setGeminiConfigured(Boolean(data?.geminiConfigured) || hasClientGeminiKey());
      })
      .catch(() => {
        setGeminiConfigured(hasClientGeminiKey());
      });
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pushPointsAndNotification = useCallback(
    (
      prev: PersistedState,
      action: string,
      points: number,
      status: EcoPointsEntry['status'],
      notifTitle?: string,
      notifMsg?: string
    ): Partial<PersistedState> => {
      const entry: EcoPointsEntry = {
        id: `pts-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        action,
        points,
        status,
        createdAt: new Date().toISOString(),
      };
      const notifications =
        notifTitle && notifMsg
          ? [
              {
                id: `notif-${Date.now()}`,
                title: notifTitle,
                message: notifMsg,
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ]
          : prev.notifications;

      return {
        pointsLedger: [entry, ...prev.pointsLedger],
        notifications,
      };
    },
    []
  );

  const loginAsDemoRole = useCallback(
    (role: UserRole, redirectPage?: AppPage) => {
      const account = DEMO_USERS_BY_ROLE[role];
      setState((prev) => ({
        ...prev,
        currentUser: account,
      }));
      const target: AppPage =
        redirectPage ??
        (role === 'provider'
          ? 'provider'
          : role === 'admin'
            ? 'admin'
            : 'dashboard');
      navigate(target);
      showToast(`Signed in as ${account.name} (${role.toUpperCase()} Demo)`, 'info');
    },
    [navigate, showToast]
  );

  const loginWithCredentials = useCallback(
    (email: string, role: UserRole = 'user') => {
      const base = DEMO_USERS_BY_ROLE[role];
      const namePart = email.split('@')[0]?.replace(/[._]/g, ' ') || base.name;
      const formattedName = namePart
        .split(' ')
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
        .join(' ');
      const initials = formattedName
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');

      setState((prev) => ({
        ...prev,
        currentUser: {
          ...base,
          name: formattedName || base.name,
          email,
          avatarInitials: initials || base.avatarInitials,
        },
      }));
      navigate(role === 'provider' ? 'provider' : role === 'admin' ? 'admin' : 'dashboard');
      showToast('Signed in (Demo Auth Mode)', 'success');
    },
    [navigate, showToast]
  );

  const signUpDemo = useCallback(
    (name: string, email: string, city: string, role: UserRole) => {
      const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
      const account: UserAccount = {
        id: `demo-${role}-${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        role,
        city: city.trim() || 'Greenwood Metro',
        avatarInitials: initials || 'ES',
        joinedAt: new Date().toISOString().slice(0, 10),
        notificationPrefs: {
          pickupReminders: true,
          challengeAlerts: true,
          communityUpdates: true,
        },
      };
      setState((prev) => ({ ...prev, currentUser: account }));
      navigate(role === 'provider' ? 'provider' : role === 'admin' ? 'admin' : 'dashboard');
      showToast(`Welcome to EcoSort, ${account.name}!`, 'success');
    },
    [navigate, showToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
    navigate('auth');
    showToast('Signed out of EcoSort', 'info');
  }, [navigate, showToast]);

  const updateProfile = useCallback(
    (updates: Partial<Pick<UserAccount, 'name' | 'city' | 'notificationPrefs'>>) => {
      setState((prev) => {
        if (!prev.currentUser) return prev;
        const nextName = updates.name ?? prev.currentUser.name;
        const initials = nextName
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() ?? '')
          .join('');
        return {
          ...prev,
          currentUser: {
            ...prev.currentUser,
            ...updates,
            avatarInitials: initials || prev.currentUser.avatarInitials,
          },
        };
      });
      showToast('Profile settings saved', 'success');
    },
    [showToast]
  );

  const addScanResult = useCallback(
    (
      scan: Omit<ScanHistoryItem, 'id' | 'userId' | 'isDemoSeed' | 'createdAt'>
    ): ScanHistoryItem => {
      const created: ScanHistoryItem = {
        ...scan,
        id: `scan-${Date.now()}`,
        userId: state.currentUser?.id ?? 'demo-user-01',
        isDemoSeed: false,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const updatedChallenges = prev.challenges.map((ch) => {
          if (ch.id === 'chg-2' && !ch.completed && !created.isAmbiguous) {
            const nextProg = Math.min(ch.target, ch.progress + 1);
            return {
              ...ch,
              progress: nextProg,
              completed: nextProg >= ch.target,
            };
          }
          return ch;
        });

        const pointsDelta = created.isAmbiguous
          ? {}
          : pushPointsAndNotification(
              prev,
              `AI Scan: ${created.objectName}`,
              20,
              'Verified'
            );

        return {
          ...prev,
          scans: [created, ...prev.scans],
          challenges: updatedChallenges,
          ...pointsDelta,
        };
      });

      return created;
    },
    [pushPointsAndNotification, state.currentUser?.id]
  );

  const setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>> =
    useCallback((updater) => {
      setState((prev) => ({
        ...prev,
        chatHistory:
          typeof updater === 'function' ? updater(prev.chatHistory) : updater,
      }));
    }, []);

  const createBooking = useCallback(
    (
      data: Omit<
        CollectionBooking,
        'id' | 'bookingCode' | 'userId' | 'userName' | 'status' | 'isDemoSeed' | 'createdAt' | 'updatedAt'
      >
    ): CollectionBooking => {
      const now = new Date().toISOString();
      const codeNum = Math.floor(1000 + Math.random() * 9000);
      const booking: CollectionBooking = {
        ...data,
        id: `bk-${Date.now()}`,
        bookingCode: `ECO-BK-${codeNum}`,
        userId: state.currentUser?.id ?? 'demo-user-01',
        userName: state.currentUser?.name ?? 'Demo Resident',
        status: 'Pending',
        isDemoSeed: false,
        createdAt: now,
        updatedAt: now,
      };

      const calEvent: CalendarEvent = {
        id: `cal-bk-${booking.id}`,
        title: `${booking.wasteType} Pickup (${booking.bookingCode})`,
        date: booking.preferredDate,
        type: 'pickup',
        category: booking.wasteType,
        time: booking.timeSlot,
        notes: booking.address,
        isDemoSeed: false,
      };

      setState((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
        calendarEvents: [...prev.calendarEvents, calEvent],
        ...pushPointsAndNotification(
          prev,
          `Scheduled Pickup (${booking.bookingCode})`,
          30,
          'Pending',
          'Collection Booked (Demo)',
          `Booking ${booking.bookingCode} created for ${booking.preferredDate}.`
        ),
      }));

      showToast(`Booking confirmed: ${booking.bookingCode}`, 'success');
      return booking;
    },
    [pushPointsAndNotification, showToast, state.currentUser]
  );

  const updateBookingStatus = useCallback(
    (id: string, status: BookingStatus, providerId?: string) => {
      setState((prev) => {
        const provider = providerId
          ? prev.providers.find((p) => p.id === providerId)
          : undefined;
        let updatedCode = '';
        const nextBookings = prev.bookings.map((b) => {
          if (b.id !== id) return b;
          updatedCode = b.bookingCode;
          return {
            ...b,
            status,
            assignedProviderId: provider ? provider.id : b.assignedProviderId,
            assignedProviderName: provider ? provider.name : b.assignedProviderName,
            updatedAt: new Date().toISOString(),
          };
        });

        const extra =
          status === 'Collected' && updatedCode
            ? pushPointsAndNotification(
                prev,
                `Collection Completed (${updatedCode})`,
                50,
                'Verified',
                'Pickup Collected',
                `Booking ${updatedCode} was marked as Collected.`
              )
            : {};

        return {
          ...prev,
          bookings: nextBookings,
          ...extra,
        };
      });
      showToast(`Booking status updated to ${status}`, 'info');
    },
    [pushPointsAndNotification, showToast]
  );

  const rescheduleBooking = useCallback(
    (id: string, preferredDate: string, timeSlot: string) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === id
            ? { ...b, preferredDate, timeSlot, updatedAt: new Date().toISOString() }
            : b
        ),
        calendarEvents: prev.calendarEvents.map((ev) =>
          ev.id === `cal-bk-${id}` ? { ...ev, date: preferredDate, time: timeSlot } : ev
        ),
      }));
      showToast('Pickup rescheduled', 'success');
    },
    [showToast]
  );

  const cancelBooking = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === id
            ? { ...b, status: 'Cancelled', updatedAt: new Date().toISOString() }
            : b
        ),
      }));
      showToast('Booking cancelled', 'info');
    },
    [showToast]
  );

  const toggleProviderAvailability = useCallback(
    (providerId: string) => {
      setState((prev) => ({
        ...prev,
        providers: prev.providers.map((p) =>
          p.id === providerId ? { ...p, available: !p.available } : p
        ),
      }));
      showToast('Service availability updated', 'info');
    },
    [showToast]
  );

  const addCentre = useCallback(
    (data: Omit<RecyclingCentre, 'id' | 'isDemoSeed' | 'mapX' | 'mapY'>) => {
      const centre: RecyclingCentre = {
        ...data,
        id: `ctr-${Date.now()}`,
        mapX: Math.floor(20 + Math.random() * 60),
        mapY: Math.floor(20 + Math.random() * 60),
        isDemoSeed: false,
      };
      setState((prev) => ({
        ...prev,
        centres: [centre, ...prev.centres],
      }));
      showToast(`Added centre: ${centre.name}`, 'success');
    },
    [showToast]
  );

  const toggleCentreVerified = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        centres: prev.centres.map((c) =>
          c.id === id ? { ...c, verified: !c.verified } : c
        ),
      }));
      showToast('Centre verification status updated', 'info');
    },
    [showToast]
  );

  const createListing = useCallback(
    (
      data: Omit<
        MarketplaceListing,
        'id' | 'ownerId' | 'ownerName' | 'status' | 'requests' | 'isDemoSeed' | 'createdAt'
      >
    ) => {
      const listing: MarketplaceListing = {
        ...data,
        id: `mkt-${Date.now()}`,
        ownerId: state.currentUser?.id ?? 'demo-user-01',
        ownerName: state.currentUser?.name ?? 'Demo User',
        status: 'Available',
        requests: [],
        isDemoSeed: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        listings: [listing, ...prev.listings],
        ...pushPointsAndNotification(
          prev,
          `EcoExchange Listing: ${listing.title}`,
          25,
          'Verified'
        ),
      }));
      showToast(`Listed on EcoExchange: ${listing.title}`, 'success');
    },
    [pushPointsAndNotification, showToast, state.currentUser]
  );

  const updateListing = useCallback(
    (id: string, updates: Partial<MarketplaceListing>) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((l) => (l.id === id ? { ...l, ...updates } : l)),
      }));
      showToast('Listing updated', 'success');
    },
    [showToast]
  );

  const deleteListing = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.filter((l) => l.id !== id),
      }));
      showToast('Listing removed', 'info');
    },
    [showToast]
  );

  const requestListing = useCallback(
    (id: string, message: string) => {
      const reqItem = {
        id: `req-${Date.now()}`,
        requesterName: state.currentUser?.name ?? 'Community Member',
        message: message.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((l) =>
          l.id === id
            ? {
                ...l,
                status: l.status === 'Available' ? 'Requested' : l.status,
                requests: [reqItem, ...l.requests],
              }
            : l
        ),
      }));
      showToast('Request sent to item lister', 'success');
    },
    [showToast, state.currentUser?.name]
  );

  const markListingClaimed = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((l) =>
          l.id === id ? { ...l, status: 'Claimed' } : l
        ),
      }));
      showToast('Item marked as claimed / donated', 'success');
    },
    [showToast]
  );

  const createReport = useCallback(
    (
      data: Omit<
        WasteReport,
        'id' | 'reportCode' | 'userId' | 'reporterName' | 'status' | 'isDemoSeed' | 'createdAt' | 'updatedAt'
      >
    ): WasteReport => {
      const now = new Date().toISOString();
      const codeNum = Math.floor(1000 + Math.random() * 9000);
      const report: WasteReport = {
        ...data,
        id: `rpt-${Date.now()}`,
        reportCode: `ECO-RPT-${codeNum}`,
        userId: state.currentUser?.id ?? 'demo-user-01',
        reporterName: state.currentUser?.name ?? 'Community Resident',
        status: 'Submitted',
        isDemoSeed: false,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        reports: [report, ...prev.reports],
        ...pushPointsAndNotification(
          prev,
          `Community Waste Report (${report.reportCode})`,
          35,
          'Verified',
          'Waste Issue Reported',
          `Report ${report.reportCode} submitted for ${report.issueCategory}.`
        ),
      }));
      showToast(`Report submitted: ${report.reportCode}`, 'success');
      return report;
    },
    [pushPointsAndNotification, showToast, state.currentUser]
  );

  const updateReportStatus = useCallback(
    (id: string, status: WasteReportStatus) => {
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r
        ),
      }));
      showToast(`Report updated to ${status}`, 'info');
    },
    [showToast]
  );

  const addCalendarEvent = useCallback(
    (data: Omit<CalendarEvent, 'id' | 'isDemoSeed'>) => {
      const ev: CalendarEvent = {
        ...data,
        id: `cal-${Date.now()}`,
        isDemoSeed: false,
      };
      setState((prev) => ({
        ...prev,
        calendarEvents: [...prev.calendarEvents, ev],
      }));
      showToast(`Added reminder: ${ev.title}`, 'success');
    },
    [showToast]
  );

  const deleteCalendarEvent = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
      }));
      showToast('Calendar reminder removed', 'info');
    },
    [showToast]
  );

  const recordQuizAttempt = useCallback(
    (score: number, total: number) => {
      const pct = Math.round((score / total) * 100);
      setState((prev) => {
        const nextBest =
          prev.quizBestScore === null ? pct : Math.max(prev.quizBestScore, pct);
        const passed = pct >= 70;
        const nextChallenges = prev.challenges.map((ch) =>
          ch.id === 'chg-3' && passed
            ? { ...ch, progress: 1, completed: true }
            : ch
        );
        const pts = passed ? 75 : 25;
        return {
          ...prev,
          quizBestScore: nextBest,
          quizAttempts: prev.quizAttempts + 1,
          challenges: nextChallenges,
          ...pushPointsAndNotification(
            prev,
            `Recycling Quiz Completed (${score}/${total})`,
            pts,
            'Verified'
          ),
        };
      });
      showToast(`Quiz finished: ${score}/${total} (${pct}%)`, 'success');
    },
    [pushPointsAndNotification, showToast]
  );

  const redeemReward = useCallback(
    (id: string) => {
      setState((prev) => {
        const reward = prev.rewardsCatalog.find((r) => r.id === id);
        if (!reward || reward.redeemed) return prev;
        const balance = prev.pointsLedger.reduce((acc, e) => acc + e.points, 0);
        if (balance < reward.pointsCost) {
          showToast('Not enough Eco Points for this demo reward yet.', 'warning');
          return prev;
        }
        return {
          ...prev,
          rewardsCatalog: prev.rewardsCatalog.map((r) =>
            r.id === id ? { ...r, redeemed: true } : r
          ),
          ...pushPointsAndNotification(
            prev,
            `Redeemed Demo Reward: ${reward.title}`,
            -reward.pointsCost,
            'Demo',
            'Demo Reward Redeemed',
            `${reward.title} unlocked in Demo Mode.`
          ),
        };
      });
      showToast('Demo reward redeemed!', 'success');
    },
    [pushPointsAndNotification, showToast]
  );

  const advanceSegregationChallenge = useCallback(() => {
    setState((prev) => {
      const target = prev.challenges.find((c) => c.id === 'chg-1');
      if (!target || target.completed) return prev;
      const nextProg = Math.min(target.target, target.progress + 1);
      const justCompleted = nextProg >= target.target;
      const nextChallenges = prev.challenges.map((c) =>
        c.id === 'chg-1'
          ? { ...c, progress: nextProg, completed: justCompleted }
          : c
      );
      const extra = justCompleted
        ? pushPointsAndNotification(
            prev,
            'Completed Daily Segregation Challenge',
            target.pointsReward,
            'Verified'
          )
        : {};
      return {
        ...prev,
        challenges: nextChallenges,
        ...extra,
      };
    });
    showToast('Segregation progress logged (+1)', 'success');
  }, [pushPointsAndNotification, showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState((prev) => ({
      currentUser: prev.currentUser,
      scans: INITIAL_SCAN_HISTORY,
      bookings: INITIAL_BOOKINGS,
      providers: INITIAL_PROVIDERS,
      centres: INITIAL_RECYCLING_CENTRES,
      listings: INITIAL_MARKETPLACE_LISTINGS,
      reports: INITIAL_WASTE_REPORTS,
      calendarEvents: INITIAL_CALENDAR_EVENTS,
      challenges: INITIAL_CHALLENGES,
      pointsLedger: INITIAL_POINTS_LEDGER,
      rewardsCatalog: INITIAL_REWARD_CATALOG,
      quizBestScore: null,
      quizAttempts: 0,
      notifications: INITIAL_NOTIFICATIONS,
      chatHistory: [],
    }));
    showToast('All demo data reset to defaults', 'info');
  }, [showToast]);

  const totalEcoPoints = useMemo(
    () => state.pointsLedger.reduce((sum, entry) => sum + entry.points, 0),
    [state.pointsLedger]
  );

  const verifiedPoints = useMemo(
    () =>
      state.pointsLedger
        .filter((e) => e.status === 'Verified')
        .reduce((sum, e) => sum + e.points, 0),
    [state.pointsLedger]
  );

  const demoPoints = useMemo(
    () =>
      state.pointsLedger
        .filter((e) => e.status === 'Demo')
        .reduce((sum, e) => sum + e.points, 0),
    [state.pointsLedger]
  );

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  return (
    <EcoSortContext.Provider
      value={{
        ...state,
        currentPage,
        navigate,
        geminiConfigured,
        totalEcoPoints,
        verifiedPoints,
        demoPoints,
        unreadNotifications,
        toasts,
        showToast,
        dismissToast,
        loginAsDemoRole,
        loginWithCredentials,
        signUpDemo,
        logout,
        updateProfile,
        addScanResult,
        setChatHistory,
        createBooking,
        updateBookingStatus,
        rescheduleBooking,
        cancelBooking,
        toggleProviderAvailability,
        addCentre,
        toggleCentreVerified,
        createListing,
        updateListing,
        deleteListing,
        requestListing,
        markListingClaimed,
        createReport,
        updateReportStatus,
        addCalendarEvent,
        deleteCalendarEvent,
        recordQuizAttempt,
        redeemReward,
        advanceSegregationChallenge,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </EcoSortContext.Provider>
  );
}

export function useEcoSort() {
  const ctx = useContext(EcoSortContext);
  if (!ctx) {
    throw new Error('useEcoSort must be used within EcoSortProvider');
  }
  return ctx;
}
