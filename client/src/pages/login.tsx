import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { SiDiscord } from "react-icons/si";

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleDiscordLogin = async () => {
    setIsLoading(true);
    try {
      // In a real implementation, this would redirect to Discord OAuth
      // For demo purposes, we'll use a mock code
      await login("mock_discord_code");
      toast({
        title: "Welcome to TaskFlow!",
        description: "Successfully logged in with Discord",
      });
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Unable to authenticate with Discord. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-md w-full mx-4">
        <Card className="shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="mb-8">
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

            <div className="mt-6 text-xs text-slate-500 dark:text-slate-400">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
