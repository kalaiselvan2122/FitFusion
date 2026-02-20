import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/Sidebar";
import NotFound from "@/pages/not-found";

// Pages
import AuthPage from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import Activity from "@/pages/Activity";
import Progress from "@/pages/Progress";
import Diet from "@/pages/Diet";
import Workouts from "@/pages/Workouts";
import Profile from "@/pages/Profile";
import Chat from "@/pages/Chat";

function PrivateRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  
  if (!user) return <Redirect to="/auth" />;

  return (
    <div className="flex min-h-screen bg-muted/20">
      <Sidebar onLogout={() => { /* Logout handled in hook but we can expose it here if needed or passed via context */ }} />
      {/* Sidebar handles its own logout logic internally via passed props or context in a real app, 
          here we will pass a dummy function because the hook handles logout logic inside Sidebar 
          Wait, I should wire it up properly. */}
      <LayoutWrapper>
        <Component />
      </LayoutWrapper>
    </div>
  );
}

// Wrapper to handle layout with sidebar offset
function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  
  // Re-render sidebar with correct logout handler context if needed, 
  // but since Sidebar is outside this wrapper in PrivateRoute, 
  // we need to pass logout to the Sidebar instance in PrivateRoute.
  // Let's refactor PrivateRoute slightly.
  return (
    <main className="flex-1 md:ml-64 p-4 md:p-8 lg:p-12 pb-24 md:pb-12 max-w-7xl mx-auto w-full">
      {children}
    </main>
  );
}

function PrivateLayout({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!user) return <Redirect to="/auth" />;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar onLogout={logout} />
      <main className="flex-1 pl-20 md:pl-64 transition-all duration-300">
        <div className="p-6 md:p-10 max-w-7xl mx-auto animate-in fade-in duration-500">
          <Component />
        </div>
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected Routes */}
      <Route path="/" component={() => <PrivateLayout component={Dashboard} />} />
      <Route path="/dashboard" component={() => <PrivateLayout component={Dashboard} />} />
      <Route path="/activity" component={() => <PrivateLayout component={Activity} />} />
      <Route path="/progress" component={() => <PrivateLayout component={Progress} />} />
      <Route path="/diet" component={() => <PrivateLayout component={Diet} />} />
      <Route path="/workouts" component={() => <PrivateLayout component={Workouts} />} />
      <Route path="/profile" component={() => <PrivateLayout component={Profile} />} />
      <Route path="/chat" component={() => <PrivateLayout component={Chat} />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
