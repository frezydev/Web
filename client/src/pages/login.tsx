import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { SiDiscord } from "react-icons/si";
import AdminLogin from "@/components/auth/AdminLogin";
import { Shield } from "lucide-react";
import logoUrl from "../assets/logo.png";

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const handleDiscordLogin = async () => {
    setIsLoading(true);
    try {
      // Get Discord OAuth URL from backend
      const response = await fetch('/api/auth/discord');
      const data = await response.json();
      
      if (data.authUrl) {
        // Redirect to Discord OAuth
        window.location.href = data.authUrl;
      } else {
        throw new Error('Failed to get Discord auth URL');
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Unable to start Discord authentication. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  if (showAdminLogin) {
    return <AdminLogin />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-md w-full mx-4">
        <Card className="shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="mb-8">
              <div className="flex justify-center mb-4">
                <img 
                  src={logoUrl} 
                  alt="Studio X Logo" 
                  className="h-12 w-auto"
                  data-testid="img-login-logo"
                />
              </div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                TaskFlow
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Your Part-Time Work Platform
              </p>
            </div>
            
            <div className="mb-8">
              <div className="w-16 h-16 discord-gradient rounded-full mx-auto mb-4 flex items-center justify-center">
                <SiDiscord className="text-white text-2xl" />
              </div>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">
                Welcome Back
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Sign in with Discord to access your tasks and earnings
              </p>
            </div>

            <Button 
              onClick={handleDiscordLogin}
              disabled={isLoading}
              className="w-full bg-discord hover:bg-discord/90 text-white font-medium py-3 px-4 transition-colors flex items-center justify-center gap-2"
              data-testid="button-discord-login"
            >
              <SiDiscord />
              {isLoading ? "Connecting..." : "Continue with Discord"}
            </Button>

            <div className="mt-6 space-y-4">
              <div className="flex items-center">
                <div className="flex-1 border-t border-slate-200 dark:border-slate-700"></div>
                <span className="px-3 text-xs text-slate-500 dark:text-slate-400">or</span>
                <div className="flex-1 border-t border-slate-200 dark:border-slate-700"></div>
              </div>
              
              <Button 
                variant="outline"
                onClick={() => setShowAdminLogin(true)}
                className="w-full flex items-center justify-center gap-2"
                data-testid="button-admin-access"
              >
                <Shield className="w-4 h-4" />
                Admin Access
              </Button>
              
              <div className="text-xs text-slate-500 dark:text-slate-400">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
