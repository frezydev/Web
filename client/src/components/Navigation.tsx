import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  Home, 
  ListTodo, 
  Wallet, 
  ShoppingBag,
  MessageCircle, 
  Settings,
  ChevronDown,
  Moon,
  Sun
} from "lucide-react";
import logoUrl from "../assets/logo.png";

interface NavigationProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  totalEarnings: string;
}

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'payouts', label: 'Payouts', icon: Wallet },
  { id: 'chat', label: 'Chat', icon: MessageCircle },
];

export default function Navigation({ currentTab, onTabChange, totalEarnings }: NavigationProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!user) return null;

  const isAdmin = user.role === 'admin';

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src={logoUrl} 
              alt="Studio X Logo" 
              className="h-8 w-auto"
              data-testid="img-website-logo"
            />
            <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="sm"
                    onClick={() => onTabChange(item.id)}
                    className={cn(
                      "px-3 py-1.5 text-sm font-medium transition-colors",
                      currentTab === item.id
                        ? "bg-primary text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    )}
                    data-testid={`nav-tab-${item.id}`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </Button>
                );
              })}
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onTabChange('admin')}
                  className={cn(
                    "px-3 py-1.5 text-sm font-medium transition-colors",
                    currentTab === 'admin'
                      ? "bg-primary text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  )}
                  data-testid="nav-tab-admin"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <span className="text-slate-600 dark:text-slate-400">Balance:</span>
              <Badge variant="secondary" className="bg-success/10 text-success">
                ₹{totalEarnings}
              </Badge>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200"
              data-testid="button-theme-toggle"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user.avatar || undefined} alt={user.username} />
                <AvatarFallback>{user.username[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <div className="text-sm font-medium text-slate-800 dark:text-slate-100" data-testid="text-username">
                  {user.username}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Online</div>
              </div>
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-600">
                <ChevronDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 px-4 py-2 z-50">
        <div className="flex justify-around">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 px-3",
                  currentTab === item.id
                    ? "text-primary"
                    : "text-slate-400 dark:text-slate-500"
                )}
                data-testid={`mobile-nav-${item.id}`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{item.label}</span>
              </Button>
            );
          })}
          {isAdmin && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTabChange('admin')}
              className={cn(
                "flex flex-col items-center gap-1 py-2 px-3",
                currentTab === 'admin'
                  ? "text-primary"
                  : "text-slate-400 dark:text-slate-500"
              )}
              data-testid="mobile-nav-admin"
            >
              <Settings className="w-5 h-5" />
              <span className="text-xs">Admin</span>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
