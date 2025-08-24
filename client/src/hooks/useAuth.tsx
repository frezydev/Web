import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface AuthContextType {
  user: User | null;
  login: (code: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for OAuth callback in URL
    const urlParams = new URLSearchParams(window.location.search);
    const authStatus = urlParams.get('auth');
    const userData = urlParams.get('user');
    
    if (authStatus === 'success' && userData) {
      try {
        const user = JSON.parse(decodeURIComponent(userData));
        setUser(user);
        localStorage.setItem("taskflow_user", JSON.stringify(user));
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (error) {
        console.error('Failed to parse user data from URL:', error);
      }
    } else if (authStatus === 'error') {
      console.error('Discord authentication failed');
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      // Check if user is stored in localStorage
      const storedUser = localStorage.getItem("taskflow_user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          localStorage.removeItem("taskflow_user");
        }
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (code: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/discord", { code });
      const data = await response.json();
      setUser(data.user);
      localStorage.setItem("taskflow_user", JSON.stringify(data.user));
    } catch (error) {
      throw new Error("Login failed");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("taskflow_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
