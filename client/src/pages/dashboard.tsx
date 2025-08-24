import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { 
  IndianRupee, 
  CheckCircle, 
  Clock, 
  Calendar,
  Save,
  Circle
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [upiId, setUpiId] = useState(user?.upiId || "");
  const [isUpdatingUPI, setIsUpdatingUPI] = useState(false);

  const { data: userStats } = useQuery({
    queryKey: ['/api/user', user?.id, 'stats'],
    enabled: !!user,
  });

  const { data: recentTasks } = useQuery({
    queryKey: user?.id ? ['/api/tasks?userId=' + user.id] : ['/api/tasks'],
    enabled: !!user,
  });

  const handleUpdateUPI = async () => {
    if (!user || !upiId.trim()) return;
    
    setIsUpdatingUPI(true);
    try {
      await apiRequest("PUT", `/api/user/${user.id}`, { upiId: upiId.trim() });
      
      queryClient.invalidateQueries({ queryKey: ['/api/user', user.id] });
      
      toast({
        title: "UPI ID Updated",
        description: "Your UPI ID has been updated successfully",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update UPI ID. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingUPI(false);
    }
  };

  if (!user) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'paid':
        return 'bg-success/10 text-success';
      case 'in_progress':
        return 'bg-primary/10 text-primary';
      case 'completed':
        return 'bg-warning/10 text-warning';
      default:
        return 'bg-slate/10 text-slate-600';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Approved';
      case 'paid':
        return 'Paid';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Under Review';
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Total Earnings</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-total-earnings">
                  ₹{(userStats as any)?.totalEarnings || '0.00'}
                </p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <IndianRupee className="text-success text-lg" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Completed Tasks</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-completed-tasks">
                  {(userStats as any)?.completedTasks || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-primary text-lg" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Pending Tasks</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-pending-tasks">
                  {(userStats as any)?.pendingTasks || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Clock className="text-warning text-lg" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">This Month</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-monthly-earnings">
                  ₹{(userStats as any)?.monthlyEarnings || '0.00'}
                </p>
              </div>
              <div className="w-12 h-12 bg-discord/10 rounded-lg flex items-center justify-center">
                <Calendar className="text-discord text-lg" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile & Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Section */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
              Profile
            </h3>
            
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="w-16 h-16">
                <AvatarImage src={user.avatar || undefined} alt={user.username} />
                <AvatarFallback className="text-lg">
                  {user.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-100" data-testid="text-profile-username">
                  {user.username}
                </h4>
                <p className="text-slate-600 dark:text-slate-400 text-sm" data-testid="text-discord-tag">
                  {user.discordTag}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Circle className="w-2 h-2 fill-success text-success" />
                  <span className="text-xs text-success">Online</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <Label htmlFor="upi-id" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  UPI ID
                </Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="upi-id"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="Enter UPI ID"
                    className="flex-1"
                    data-testid="input-upi-id"
                  />
                  <Button 
                    onClick={handleUpdateUPI}
                    disabled={isUpdatingUPI || !upiId.trim()}
                    size="sm"
                    data-testid="button-update-upi"
                  >
                    <Save className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your UPI ID to receive payments
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Recent Tasks */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                Recent Tasks
              </h3>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {/* Will be handled by parent component */}}
                data-testid="button-view-all-tasks"
              >
                View All
              </Button>
            </div>
            
            <div className="space-y-3">
              {(recentTasks as any)?.slice(0, 3).map((task: any) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-800 dark:text-slate-100" data-testid={`text-task-title-${task.id}`}>
                      {task.title}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      ₹{task.reward}
                    </p>
                  </div>
                  <Badge 
                    className={getStatusColor(task.status)}
                    data-testid={`badge-task-status-${task.id}`}
                  >
                    {getStatusLabel(task.status)}
                  </Badge>
                </div>
              ))}
              
              {(!recentTasks || (recentTasks as any)?.length === 0) && (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  <p>No recent tasks found</p>
                  <p className="text-sm">Start working on tasks to see them here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
