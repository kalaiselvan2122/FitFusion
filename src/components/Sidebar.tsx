import { Link, useLocation } from "wouter";
import { LayoutDashboard, Activity, UserCircle, Salad, Dumbbell, BarChart3, LogOut, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: MessageSquare, label: "AI Chat", href: "/chat" },
  { icon: Activity, label: "Activity", href: "/activity" },
  { icon: BarChart3, label: "Progress", href: "/progress" },
  { icon: Salad, label: "Diet", href: "/diet" },
  { icon: Dumbbell, label: "Workouts", href: "/workouts" },
  { icon: UserCircle, label: "Profile", href: "/profile" },
];

export function Sidebar({ onLogout }: { onLogout: () => void }) {
  const [location] = useLocation();

  return (
    <div className="h-screen w-20 md:w-64 bg-card border-r border-border flex flex-col fixed left-0 top-0 z-50 transition-all duration-300">
      <div className="p-6 flex items-center justify-center md:justify-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/25">
          F
        </div>
        <span className="hidden md:block font-display font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
          FitFusion
        </span>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <button
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "group-hover:text-foreground")} />
                <span className="hidden md:block">{item.label}</span>
                {isActive && (
                  <div className="absolute right-0 w-1 h-8 bg-primary rounded-l-full md:hidden" />
                )}
              </button>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          className="w-full justify-center md:justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={onLogout}
        >
          <LogOut className="w-5 h-5" />
          <span className="hidden md:block">Logout</span>
        </Button>
      </div>
    </div>
  );
}
