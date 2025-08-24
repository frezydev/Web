import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { WebSocketProvider } from "@/hooks/useWebSocket";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

// Pages
import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import TasksView from "@/components/tasks/TasksView";
import PayoutsView from "@/components/payouts/PayoutsView";
import ChatView from "@/components/chat/ChatView";
import StoreView from "@/components/store/StoreView";
import AdminView from "@/components/admin/AdminView";
import Navigation from "@/components/Navigation";
import NotFound from "@/pages/not-found";

function MainApp() {
  const { user, isLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');

  const { data: userStats } = useQuery({
    queryKey: ['/api/user', user?.id, 'stats'],
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const totalEarnings = user.totalEarnings || '0.00';

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'tasks':
        return <TasksView />;
      case 'payouts':
        return <PayoutsView />;
      case 'store':
        return <StoreView />;
      case 'chat':
        return <ChatView />;
      case 'admin':
        return user.role === 'admin' ? <AdminView /> : <DashboardPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navigation 
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        totalEarnings={totalEarnings}
      />
      
      <div className="max-w-7xl mx-auto px-4 py-6 pb-20 md:pb-6">
        {renderContent()}
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={MainApp} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <AuthProvider>
            <WebSocketProvider>
              <Toaster />
              <Router />
            </WebSocketProvider>
          </AuthProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
