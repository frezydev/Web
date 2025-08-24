import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { Calendar, IndianRupee, Filter, Star, Clock } from "lucide-react";
import type { Task } from "@shared/schema";

export default function TasksView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [submissionText, setSubmissionText] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: statusFilter === 'available' ? ['/api/tasks?status=available'] : ['/api/tasks?userId=' + (user?.id || '')],
  });

  const assignTaskMutation = useMutation({
    mutationFn: ({ taskId, userId }: { taskId: string; userId: string }) =>
      apiRequest("POST", `/api/tasks/${taskId}/assign`, { userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        title: "Task Started",
        description: "You've successfully started working on this task",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitTaskMutation = useMutation({
    mutationFn: ({ taskId, submissionText }: { taskId: string; submissionText: string }) =>
      apiRequest("POST", `/api/tasks/${taskId}/submit`, { submissionText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      setSubmissionText("");
      setSelectedTaskId(null);
      toast({
        title: "Task Submitted",
        description: "Your task submission has been sent for review",
      });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Failed to submit task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartTask = (taskId: string) => {
    if (!user) return;
    assignTaskMutation.mutate({ taskId, userId: user.id });
  };

  const handleSubmitTask = () => {
    if (!selectedTaskId || !submissionText.trim()) return;
    submitTaskMutation.mutate({ taskId: selectedTaskId, submissionText: submissionText.trim() });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-success/10 text-success';
      case 'in_progress':
        return 'bg-primary/10 text-primary';
      case 'completed':
        return 'bg-warning/10 text-warning';
      case 'approved':
        return 'bg-success/10 text-success';
      case 'rejected':
        return 'bg-danger/10 text-danger';
      default:
        return 'bg-slate/10 text-slate-600';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Under Review';
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  const getDifficultyStars = (reward: string) => {
    const amount = parseFloat(reward);
    if (amount >= 200) return 3;
    if (amount >= 100) return 2;
    return 1;
  };

  const filteredTasks = (tasks as Task[]).filter((task: Task) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "available") return task.status === "available";
    if (statusFilter === "my_tasks") return task.assignedTo === user?.id;
    return task.status === statusFilter;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          {statusFilter === 'available' ? 'Available Tasks' : 'My Tasks'}
        </h2>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" data-testid="select-task-filter">
              <SelectValue placeholder="Filter tasks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tasks</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="my_tasks">My Tasks</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Under Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map((task: Task) => (
          <Card key={task.id} className="hover:shadow-md transition-shadow overflow-hidden">
            {/* Task Banner */}
            {task.banner && (
              <div className="w-full h-40 overflow-hidden">
                <img 
                  src={task.banner} 
                  alt={`${task.title} banner`}
                  className="w-full h-40 object-cover bg-slate-100 dark:bg-slate-700 hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                  data-testid={`img-task-banner-${task.id}`}
                />
              </div>
            )}
            
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-2" data-testid={`text-task-title-${task.id}`}>
                    {task.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                    {task.description}
                  </p>
                </div>
                <Badge className={`ml-2 ${getStatusColor(task.status)}`} data-testid={`badge-task-status-${task.id}`}>
                  {getStatusLabel(task.status)}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Reward:</span>
                  <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                    <IndianRupee className="w-4 h-4" />
                    {task.reward}
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Deadline:</span>
                  <div className="flex items-center gap-1 text-slate-800 dark:text-slate-100">
                    <Calendar className="w-4 h-4" />
                    {new Date(task.deadline).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Difficulty:</span>
                  <div className="flex items-center gap-1">
                    {[...Array(3)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < getDifficultyStars(task.reward) 
                            ? "text-warning fill-warning" 
                            : "text-slate-300 dark:text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                {task.status === 'available' && (
                  <Button 
                    onClick={() => handleStartTask(task.id)}
                    disabled={assignTaskMutation.isPending}
                    className="w-full"
                    data-testid={`button-start-task-${task.id}`}
                  >
                    {assignTaskMutation.isPending ? "Starting..." : "Start Task"}
                  </Button>
                )}
                
                {task.status === 'in_progress' && task.assignedTo === user?.id && (
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      data-testid={`button-continue-task-${task.id}`}
                    >
                      Continue Task
                    </Button>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          className="w-full bg-success hover:bg-success/90"
                          onClick={() => setSelectedTaskId(task.id)}
                          data-testid={`button-submit-task-${task.id}`}
                        >
                          Mark as Complete
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Submit Task: {task.title}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                              Describe your work and provide any relevant details or links:
                            </label>
                            <Textarea
                              value={submissionText}
                              onChange={(e) => setSubmissionText(e.target.value)}
                              placeholder="Describe what you accomplished, provide links to your work, screenshots, or any other relevant information..."
                              rows={6}
                              data-testid="textarea-submission"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              onClick={handleSubmitTask}
                              disabled={!submissionText.trim() || submitTaskMutation.isPending}
                              className="flex-1"
                              data-testid="button-confirm-submit"
                            >
                              {submitTaskMutation.isPending ? "Submitting..." : "Submit Task"}
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => {
                                setSelectedTaskId(null);
                                setSubmissionText("");
                              }}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
                
                {task.status === 'completed' && task.assignedTo === user?.id && (
                  <div className="text-center py-3">
                    <Clock className="w-8 h-8 text-warning mx-auto mb-2" />
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Waiting for admin review
                    </p>
                  </div>
                )}
                
                {(task.status === 'approved' || task.status === 'rejected') && task.assignedTo === user?.id && (
                  <Button 
                    disabled 
                    className="w-full cursor-not-allowed"
                    variant={task.status === 'approved' ? 'default' : 'destructive'}
                  >
                    {task.status === 'approved' ? 'Approved' : 'Rejected'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-slate-500 dark:text-slate-400">
            <h3 className="text-lg font-medium mb-2">No tasks found</h3>
            <p className="text-sm">
              {statusFilter === 'available' 
                ? "No tasks are currently available. Check back later!"
                : "You haven't started any tasks yet. Browse available tasks to get started."
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
