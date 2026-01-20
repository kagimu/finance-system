import { useState } from 'react';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { Dashboard } from './components/dashboard/Dashboard';
import { Header } from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import TransactionsView from './components/views/TransactionsView';
import BudgetsView from './components/views/BudgetsView';
import AnalyticsView from './components/views/AnalyticsView';
import GoalsView from './components/views/GoalsView';
import SettingsView from './components/views/SettingsView';

function App() {
  const { isAuthenticated } = useAuthStore();
  const { hasCompletedOnboarding } = useAppStore();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  if (!hasCompletedOnboarding) {
    return <OnboardingFlow />;
  }

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'transactions':
        return <TransactionsView />;
      case 'budgets':
        return <BudgetsView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'goals':
        return <GoalsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="hidden md:block">
        <Header />
      </div>
      <div className="pb-16 md:pb-0">
        {renderView()}
      </div>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;