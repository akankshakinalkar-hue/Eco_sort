import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  Camera,
  ClipboardList,
  Flag,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  ShieldCheck,
  Store,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useEcoSort } from '../../context/EcoSortContext';
import { AppPage, UserRole } from '../../types/ecosort';

interface NavSection {
  title: string;
  items: Array<{
    page: AppPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Core AI & Education',
    items: [
      { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { page: 'scanner', label: 'AI Waste Scanner', icon: Camera },
      { page: 'ecobot', label: 'EcoBot Assistant', icon: MessageSquare },
      { page: 'guide', label: 'Recycling Guide', icon: BookOpen },
      { page: 'quiz', label: 'Recycling Quiz', icon: HelpCircle },
    ],
  },
  {
    title: 'Services & Community',
    items: [
      { page: 'book', label: 'Book Waste Collection', icon: Truck },
      { page: 'bookings', label: 'My Bookings', icon: ClipboardList },
      { page: 'locator', label: 'Recycling Centre Locator', icon: MapPin },
      { page: 'ecoexchange', label: 'EcoExchange Marketplace', icon: Store },
      { page: 'my-listings', label: 'My Listings', icon: Package },
      { page: 'report-waste', label: 'Report Waste', icon: Flag },
      { page: 'calendar', label: 'Collection Calendar', icon: CalendarDays },
    ],
  },
  {
    title: 'Engagement & Account',
    items: [
      { page: 'rewards', label: 'EcoRewards & Challenges', icon: Award },
      { page: 'profile', label: 'My Profile & Settings', icon: User },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    currentPage,
    navigate,
    logout,
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    totalEcoPoints,
  } = useEcoSort();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const activeRole: UserRole = currentUser?.role ?? 'user';
  const isAdmin = activeRole === 'admin';
  const isProvider = activeRole === 'provider';

  const handleNav = (page: AppPage) => {
    navigate(page);
    setMobileMenuOpen(false);
  };

  const adminNavItems: Array<{
    page: AppPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { page: 'admin', label: 'Admin Dashboard', icon: ShieldCheck },
    { page: 'locator', label: 'Recycling Centres', icon: MapPin },
    { page: 'profile', label: 'Profile & Settings', icon: User },
  ];

  const providerNavItems: Array<{
    page: AppPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { page: 'provider', label: 'Provider Dashboard', icon: Truck },
    { page: 'locator', label: 'Recycling Centres', icon: MapPin },
    { page: 'profile', label: 'Profile & Settings', icon: User },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-4 border-b border-[#D4DDD0] flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNav(isAdmin ? 'admin' : isProvider ? 'provider' : 'landing')}
          className="text-left cursor-pointer"
        >
          <span className="font-heading text-2xl font-extrabold text-[#173B2D] tracking-tight block leading-none">
            ecosort*
          </span>
          <span className="text-[11px] font-medium text-[#556B5E] mt-1 block">
            {isAdmin ? 'Admin Portal' : isProvider ? 'Provider Portal' : 'Member Workspace'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-full text-[#556B5E] hover:bg-[#F4F3EB]"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Primary Workspace">
        {isAdmin ? (
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-bold tracking-wide text-[#556B5E]">
              Platform Administration
            </p>
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#173B2D] text-white'
                      : 'text-[#1A261E] hover:bg-[#C4D6B0]/45'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ) : isProvider ? (
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-bold tracking-wide text-[#556B5E]">
              Provider Operations
            </p>
            {providerNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#173B2D] text-white'
                      : 'text-[#1A261E] hover:bg-[#C4D6B0]/45'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              <p className="px-3 text-[11px] font-bold tracking-wide text-[#556B5E]">
                {section.title}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => handleNav(item.page)}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#173B2D] text-white'
                        : 'text-[#1A261E] hover:bg-[#C4D6B0]/45'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </nav>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-[#D4DDD0] bg-[#F4F3EB]/70 space-y-2">
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#F5DC73] border border-[#1E2B22]/15 text-[#1A261E] text-xs font-extrabold flex items-center justify-center shrink-0">
              {currentUser?.avatarInitials ?? 'ES'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#173B2D] truncate">
                {currentUser?.name ?? 'EcoSort Member'}
              </p>
              <p className="text-[11px] text-[#556B5E] capitalize">
                {isAdmin ? (
                  'Platform Admin'
                ) : (
                  <>
                    {activeRole} · <span className="tabular-nums font-semibold">{totalEcoPoints} pts</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#D4DDD0] bg-white hover:border-[#173B2D] text-xs font-bold text-[#173B2D] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F3EB] text-[#1A261E]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#D4DDD0] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#173B2D]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 bg-[#F4F3EB]/95 backdrop-blur-sm border-b border-[#D4DDD0] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-full border border-[#D4DDD0] bg-white text-[#1A261E] hover:bg-[#C4D6B0]/30 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-[#4C5E52]">
              <span className="font-bold text-[#173B2D]">
                {isAdmin ? 'Admin Portal' : isProvider ? 'Provider Portal' : 'EcoSort Member'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isAdmin
                  ? 'Platform verification & dispatch console'
                  : 'Local persistence · Gemini AI waste intelligence'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">

            {/* Notifications Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded-full border border-[#D4DDD0] bg-white text-[#1A261E] hover:bg-[#C4D6B0]/30 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#173B2D] text-[#F5DC73] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white border border-[#D4DDD0] rounded-[24px] shadow-xl p-3.5 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-[#E6ECE4]">
                    <span className="text-xs font-bold text-[#173B2D]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-[#27845A] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1.5">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left p-2.5 rounded-2xl border transition-colors cursor-pointer ${
                          n.read
                            ? 'bg-white border-transparent text-[#556B5E]'
                            : 'bg-[#F4F3EB] border-[#C4D6B0] text-[#1A261E]'
                        }`}
                      >
                        <p className="text-xs font-bold">{n.title}</p>
                        <p className="text-[11px] mt-0.5 leading-snug">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {!isAdmin && (
              <button
                type="button"
                onClick={() => navigate('profile')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D4DDD0] bg-white text-xs font-bold text-[#173B2D] hover:bg-[#C4D6B0]/30 cursor-pointer whitespace-nowrap"
              >
                <span>Profile</span>
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isAdmin
                  ? 'bg-[#173B2D] hover:bg-[#27845A] text-white'
                  : 'border border-[#D4DDD0] bg-white text-[#173B2D] hover:border-[#173B2D]'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
