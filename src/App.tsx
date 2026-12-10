import { EcoSortProvider, useEcoSort } from './context/EcoSortContext';
import { AppShell } from './components/layout/AppShell';
import { ToastRack } from './components/ui/ToastRack';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { UserDashboard } from './pages/UserDashboard';
import { AIScannerPage } from './pages/AIScannerPage';
import { EcoBotPage } from './pages/EcoBotPage';
import { RecyclingGuidePage } from './pages/RecyclingGuidePage';
import { RecyclingQuizPage } from './pages/RecyclingQuizPage';
import { BookCollectionPage } from './pages/BookCollectionPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { RecyclingLocatorPage } from './pages/RecyclingLocatorPage';
import { EcoExchangePage } from './pages/EcoExchangePage';
import { ReportWastePage } from './pages/ReportWastePage';
import { CollectionCalendarPage } from './pages/CollectionCalendarPage';
import { EcoRewardsPage } from './pages/EcoRewardsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function EcoSortRouter() {
  const { currentPage, currentUser } = useEcoSort();

  if (currentPage === 'landing') {
    return <LandingPage />;
  }

  if (currentPage === 'auth') {
    return <AuthPage />;
  }

  // Guide and Locator can be viewed publicly even when logged out
  if (!currentUser && currentPage === 'guide') {
    return <RecyclingGuidePage />;
  }
  if (!currentUser && currentPage === 'locator') {
    return <RecyclingLocatorPage />;
  }

  if (!currentUser) {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <UserDashboard />;
      case 'scanner':
        return <AIScannerPage />;
      case 'ecobot':
        return <EcoBotPage />;
      case 'guide':
        return <RecyclingGuidePage />;
      case 'quiz':
        return <RecyclingQuizPage />;
      case 'book':
        return <BookCollectionPage />;
      case 'bookings':
        return <MyBookingsPage />;
      case 'locator':
        return <RecyclingLocatorPage />;
      case 'ecoexchange':
        return <EcoExchangePage />;
      case 'my-listings':
        return <EcoExchangePage myListingsOnly />;
      case 'report-waste':
        return <ReportWastePage />;
      case 'calendar':
        return <CollectionCalendarPage />;
      case 'rewards':
        return <EcoRewardsPage />;
      case 'profile':
        return <ProfileSettingsPage />;
      case 'provider':
        return currentUser.role === 'provider' || currentUser.role === 'admin' ? (
          <ProviderDashboardPage />
        ) : (
          <UserDashboard />
        );
      case 'admin':
        return currentUser.role === 'admin' ? (
          <AdminDashboardPage />
        ) : (
          <UserDashboard />
        );
      default:
        return currentUser.role === 'admin' ? <AdminDashboardPage /> : <UserDashboard />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
}

export default function App() {
  return (
    <EcoSortProvider>
      <EcoSortRouter />
      <ToastRack />
    </EcoSortProvider>
  );
}
