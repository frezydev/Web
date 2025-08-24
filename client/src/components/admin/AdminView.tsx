import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertTaskSchema, insertStoreItemSchema, type StoreItem } from "@shared/schema";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Users, 
  ListTodo, 
  Clock, 
  Wallet,
  CheckCircle,
  XCircle,
  RotateCcw,
  IndianRupee,
  Shield,
  BarChart3,
  Settings,
  UserCheck,
  UserX,
  TrendingUp,
  Target,
  DollarSign,
  Image,
  Upload,
  ShoppingBag,
  Package,
  Plus,
  Edit,
  Trash2
} from "lucide-react";
import type { TaskWithRelations, PaymentWithUser } from "@shared/schema";

export default function AdminView() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Only allow admin users
  if (!user || user.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Access Denied
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          You don't have permission to access the admin panel.
        </p>
      </div>
    );
  }

  const { data: adminStats } = useQuery({
    queryKey: ['/api/admin/stats'],
  });

  const { data: pendingTasks = [] } = useQuery({
    queryKey: ['/api/admin/tasks/pending'],
  });

  const { data: pendingPayments = [] } = useQuery({
    queryKey: ['/api/admin/payments/pending'],
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  const { data: analytics } = useQuery({
    queryKey: ['/api/admin/analytics'],
  });

  const { data: storeItems = [] } = useQuery({
    queryKey: ['/api/store/items'],
  });

  // Task creation form
  const taskForm = useForm({
    resolver: zodResolver(insertTaskSchema.extend({
      deadline: insertTaskSchema.shape.deadline.transform(val => new Date(val))
    })),
    defaultValues: {
      title: "",
      description: "",
      reward: "",
      deadline: new Date(),
      category: "",
      banner: "",
      createdBy: user.id,
      status: 'available' as const,
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/tasks", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      taskForm.reset();
      toast({
        title: "Task Created",
        description: "New task has been created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const reviewTaskMutation = useMutation({
    mutationFn: ({ taskId, approved, reviewNotes }: { taskId: string; approved: boolean; reviewNotes?: string }) =>
      apiRequest("POST", `/api/admin/tasks/${taskId}/review`, { approved, reviewNotes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tasks/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Task Reviewed",
        description: "Task has been reviewed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Review Failed",
        description: "Failed to review task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updatePaymentMutation = useMutation({
    mutationFn: ({ paymentId, status, transactionId }: { paymentId: string; status: string; transactionId?: string }) =>
      apiRequest("PUT", `/api/admin/payments/${paymentId}`, { status, transactionId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/payments/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "Payment Updated",
        description: "Payment status has been updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiRequest("PUT", `/api/admin/users/${userId}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "User Role Updated",
        description: "User role has been updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update user role. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deactivateUserMutation = useMutation({
    mutationFn: (userId: string) =>
      apiRequest("DELETE", `/api/admin/users/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "User Deactivated",
        description: "User has been deactivated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Deactivation Failed",
        description: "Failed to deactivate user. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onCreateTask = (data: any) => {
    createTaskMutation.mutate(data);
  };

  const handleReviewTask = (taskId: string, approved: boolean, reviewNotes?: string) => {
    reviewTaskMutation.mutate({ taskId, approved, reviewNotes });
  };

  const handleUpdatePayment = (paymentId: string, status: string, transactionId?: string) => {
    updatePaymentMutation.mutate({ paymentId, status, transactionId });
  };

  const handleUpdateUserRole = (userId: string, role: string) => {
    updateUserRoleMutation.mutate({ userId, role });
  };

  const handleDeactivateUser = (userId: string) => {
    if (window.confirm('Are you sure you want to deactivate this user? This action cannot be undone.')) {
      deactivateUserMutation.mutate(userId);
    }
  };

  // Store item form
  const storeForm = useForm({
    resolver: zodResolver(insertStoreItemSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      category: "",
      stock: 0,
      banner: "",
      isActive: true,
    },
  });

  const [selectedStoreItem, setSelectedStoreItem] = useState<StoreItem | null>(null);
  const [isEditingStoreItem, setIsEditingStoreItem] = useState(false);

  // Store mutations
  const createStoreItemMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/store/items", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/store/items'] });
      storeForm.reset();
      toast({
        title: "Store Item Created",
        description: "New store item has been created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create store item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateStoreItemMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      apiRequest("PUT", `/api/store/items/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/store/items'] });
      setSelectedStoreItem(null);
      setIsEditingStoreItem(false);
      toast({
        title: "Store Item Updated",
        description: "Store item has been updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update store item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteStoreItemMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/store/items/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/store/items'] });
      toast({
        title: "Store Item Deleted",
        description: "Store item has been deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Deletion Failed",
        description: "Failed to delete store item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onCreateStoreItem = (data: any) => {
    createStoreItemMutation.mutate(data);
  };

  const handleEditStoreItem = (item: StoreItem) => {
    setSelectedStoreItem(item);
    setIsEditingStoreItem(true);
    storeForm.reset({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      stock: item.stock,
      banner: item.banner || "",
      isActive: item.isActive,
    });
  };

  const onUpdateStoreItem = (data: any) => {
    if (selectedStoreItem) {
      updateStoreItemMutation.mutate({ id: selectedStoreItem.id, data });
    }
  };

  const handleDeleteStoreItem = (id: string) => {
    if (window.confirm('Are you sure you want to delete this store item? This action cannot be undone.')) {
      deleteStoreItemMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'paid':
        return 'bg-success/10 text-success';
      case 'processing':
        return 'bg-primary/10 text-primary';
      case 'pending':
      case 'completed':
        return 'bg-warning/10 text-warning';
      case 'rejected':
      case 'failed':
        return 'bg-danger/10 text-danger';
      default:
        return 'bg-slate/10 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Admin Panel
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Manage tasks, users, and payouts
        </p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Total Users</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-admin-total-users">
                  {(adminStats as any)?.totalUsers || 0}
                </p>
              </div>
              <Users className="text-primary text-xl" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Active Tasks</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-admin-active-tasks">
                  {(adminStats as any)?.activeTasks || 0}
                </p>
              </div>
              <ListTodo className="text-success text-xl" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Pending Reviews</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-admin-pending-reviews">
                  {(adminStats as any)?.pendingReviews || 0}
                </p>
              </div>
              <Clock className="text-warning text-xl" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 text-sm">Total Payouts</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-admin-total-payouts">
                  ₹{(adminStats as any)?.totalPayouts || '0.00'}
                </p>
              </div>
              <Wallet className="text-discord text-xl" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Tabs */}
      <Card>
        <CardContent className="p-6">
          <Tabs defaultValue="create-task" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="create-task" data-testid="tab-create-task">Create Task</TabsTrigger>
              <TabsTrigger value="review-tasks" data-testid="tab-review-tasks">Review Tasks</TabsTrigger>
              <TabsTrigger value="store-management" data-testid="tab-store-management">Store</TabsTrigger>
              <TabsTrigger value="manage-payouts" data-testid="tab-manage-payouts">Manage Payouts</TabsTrigger>
              <TabsTrigger value="user-management" data-testid="tab-user-management">User Management</TabsTrigger>
              <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            </TabsList>

            {/* Create Task Tab */}
            <TabsContent value="create-task" className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Create New Task
              </h3>
              
              <form onSubmit={taskForm.handleSubmit(onCreateTask)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="task-title">Task Title</Label>
                    <Input
                      id="task-title"
                      {...taskForm.register("title")}
                      placeholder="Enter task title"
                      data-testid="input-task-title"
                    />
                    {taskForm.formState.errors.title && (
                      <p className="text-sm text-danger mt-1">{taskForm.formState.errors.title.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="task-reward">Reward Amount (₹)</Label>
                    <Input
                      id="task-reward"
                      type="number"
                      step="0.01"
                      {...taskForm.register("reward")}
                      placeholder="100"
                      data-testid="input-task-reward"
                    />
                    {taskForm.formState.errors.reward && (
                      <p className="text-sm text-danger mt-1">{taskForm.formState.errors.reward.message}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="task-description">Description</Label>
                  <Textarea
                    id="task-description"
                    {...taskForm.register("description")}
                    rows={4}
                    placeholder="Describe the task requirements..."
                    data-testid="textarea-task-description"
                  />
                  {taskForm.formState.errors.description && (
                    <p className="text-sm text-danger mt-1">{taskForm.formState.errors.description.message}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="task-deadline">Deadline</Label>
                    <Input
                      id="task-deadline"
                      type="date"
                      {...taskForm.register("deadline")}
                      data-testid="input-task-deadline"
                    />
                    {taskForm.formState.errors.deadline && (
                      <p className="text-sm text-danger mt-1">{taskForm.formState.errors.deadline.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="task-category">Category</Label>
                    <Select onValueChange={(value) => taskForm.setValue("category", value)}>
                      <SelectTrigger data-testid="select-task-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Content Creation">Content Creation</SelectItem>
                        <SelectItem value="Data Entry">Data Entry</SelectItem>
                        <SelectItem value="Social Media">Social Media</SelectItem>
                        <SelectItem value="Testing">Testing</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {taskForm.formState.errors.category && (
                      <p className="text-sm text-danger mt-1">{taskForm.formState.errors.category.message}</p>
                    )}
                  </div>
                </div>
                
                {/* Banner Section */}
                <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <Image className="w-5 h-5 text-primary" />
                    <Label className="text-lg font-medium text-slate-800 dark:text-slate-100">Task Banner</Label>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Add a visual banner to make your task more appealing and informative
                  </p>
                  
                  <div>
                    <Label htmlFor="task-banner">Banner Image URL</Label>
                    <Input
                      id="task-banner"
                      {...taskForm.register("banner")}
                      placeholder="https://example.com/banner-image.jpg"
                      data-testid="input-task-banner"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Enter a URL to an image that will be displayed as the task banner (optional)
                    </p>
                    {taskForm.formState.errors.banner && (
                      <p className="text-sm text-danger mt-1">{taskForm.formState.errors.banner.message}</p>
                    )}
                  </div>
                  
                  {/* Banner Preview */}
                  {taskForm.watch("banner") && (
                    <div className="mt-4">
                      <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">Banner Preview:</Label>
                      <div className="mt-2 border border-slate-200 dark:border-slate-600 rounded-lg overflow-hidden">
                        <img 
                          src={taskForm.watch("banner")} 
                          alt="Task banner preview"
                          className="w-full h-32 object-cover bg-slate-100 dark:bg-slate-700"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            const container = (e.target as HTMLImageElement).parentElement;
                            if (container) {
                              container.innerHTML = `
                                <div class="flex items-center justify-center h-32 bg-slate-100 dark:bg-slate-700 text-slate-500">
                                  <div class="text-center">
                                    <div class="text-lg">⚠️</div>
                                    <div class="text-sm">Invalid image URL</div>
                                  </div>
                                </div>
                              `;
                            }
                          }}
                          data-testid="img-banner-preview"
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <Button 
                    type="submit" 
                    disabled={createTaskMutation.isPending}
                    className="flex items-center gap-2"
                    data-testid="button-create-task"
                  >
                    <Upload className="w-4 h-4" />
                    {createTaskMutation.isPending ? "Creating..." : "Create Task with Banner"}
                  </Button>
                </div>
              </form>
            </TabsContent>

            {/* Review Tasks Tab */}
            <TabsContent value="review-tasks" className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Tasks Pending Review
              </h3>
              
              <div className="space-y-4">
                {(pendingTasks as TaskWithRelations[]).map((task: TaskWithRelations) => (
                  <Card key={task.id} className="border border-slate-200 dark:border-slate-700">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-800 dark:text-slate-100" data-testid={`text-review-task-title-${task.id}`}>
                            {task.title}
                          </h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            Submitted by: <span className="font-medium">{task.assignee?.username}</span>
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Submitted: {task.submittedAt ? new Date(task.submittedAt).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                            <IndianRupee className="w-4 h-4" />
                            {task.reward}
                          </div>
                          <Badge className="bg-warning/10 text-warning">Pending Review</Badge>
                        </div>
                      </div>
                      
                      {task.submissionText && (
                        <div className="mb-4">
                          <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">Submission Details:</p>
                          <div className="bg-slate-50 dark:bg-slate-800 rounded p-3 text-sm text-slate-600 dark:text-slate-400" data-testid={`text-submission-${task.id}`}>
                            {task.submissionText}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => handleReviewTask(task.id, true)}
                          disabled={reviewTaskMutation.isPending}
                          className="bg-success hover:bg-success/90 text-white"
                          data-testid={`button-approve-task-${task.id}`}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button 
                          onClick={() => handleReviewTask(task.id, false)}
                          disabled={reviewTaskMutation.isPending}
                          variant="destructive"
                          data-testid={`button-reject-task-${task.id}`}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                        <Button 
                          onClick={() => handleReviewTask(task.id, false, "Please revise and resubmit")}
                          disabled={reviewTaskMutation.isPending}
                          className="bg-warning hover:bg-warning/90 text-white"
                          data-testid={`button-revision-task-${task.id}`}
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Request Revision
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {(pendingTasks as TaskWithRelations[]).length === 0 && (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">No pending reviews</p>
                    <p className="text-sm">All task submissions have been reviewed</p>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Manage Payouts Tab */}
            <TabsContent value="manage-payouts" className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Manage Payouts
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">User</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Amount</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">UPI ID</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Requested</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Status</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(pendingPayments as PaymentWithUser[]).map((payment: PaymentWithUser) => (
                      <tr key={payment.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={payment.user.avatar || undefined} alt={payment.user.username} />
                              <AvatarFallback className="text-xs">
                                {payment.user.username[0].toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span data-testid={`text-payout-user-${payment.id}`}>{payment.user.username}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-1 font-medium">
                            <IndianRupee className="w-4 h-4" />
                            {payment.amount}
                          </div>
                        </td>
                        <td className="py-3" data-testid={`text-payout-upi-${payment.id}`}>
                          {payment.upiId}
                        </td>
                        <td className="py-3">
                          {new Date(payment.requestedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          <Badge className={getStatusColor(payment.status)} data-testid={`badge-payout-status-${payment.id}`}>
                            {payment.status}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            {payment.status === 'pending' && (
                              <>
                                <Button 
                                  onClick={() => handleUpdatePayment(payment.id, 'processing')}
                                  disabled={updatePaymentMutation.isPending}
                                  size="sm"
                                  className="bg-primary hover:bg-primary/90 text-white"
                                  data-testid={`button-process-payout-${payment.id}`}
                                >
                                  Process
                                </Button>
                                <Button 
                                  onClick={() => handleUpdatePayment(payment.id, 'paid', `TXN${Date.now()}`)}
                                  disabled={updatePaymentMutation.isPending}
                                  size="sm"
                                  className="bg-success hover:bg-success/90 text-white"
                                  data-testid={`button-mark-paid-${payment.id}`}
                                >
                                  Mark Paid
                                </Button>
                              </>
                            )}
                            {payment.status === 'processing' && (
                              <Button 
                                onClick={() => handleUpdatePayment(payment.id, 'paid', `TXN${Date.now()}`)}
                                disabled={updatePaymentMutation.isPending}
                                size="sm"
                                className="bg-success hover:bg-success/90 text-white"
                                data-testid={`button-mark-paid-${payment.id}`}
                              >
                                Mark Paid
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {(pendingPayments as PaymentWithUser[]).length === 0 && (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <Wallet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">No pending payouts</p>
                    <p className="text-sm">All payout requests have been processed</p>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* User Management Tab */}
            <TabsContent value="user-management" className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                User Management
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">User</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Role</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Total Earnings</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Joined</th>
                      <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(allUsers as any[]).map((userItem: any) => (
                      <tr key={userItem.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={userItem.avatar || undefined} alt={userItem.username} />
                              <AvatarFallback className="text-xs">
                                {userItem.username[0].toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="font-medium" data-testid={`text-user-name-${userItem.id}`}>
                                {userItem.username}
                              </span>
                              <p className="text-xs text-slate-500">{userItem.discordTag}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <Badge 
                            className={userItem.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-slate/10 text-slate-600'}
                            data-testid={`badge-user-role-${userItem.id}`}
                          >
                            {userItem.role}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-1">
                            <IndianRupee className="w-4 h-4" />
                            {userItem.totalEarnings || '0.00'}
                          </div>
                        </td>
                        <td className="py-3">
                          {new Date(userItem.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            {userItem.role !== 'admin' && (
                              <Button 
                                onClick={() => handleUpdateUserRole(userItem.id, 'admin')}
                                disabled={updateUserRoleMutation.isPending}
                                size="sm"
                                className="bg-primary hover:bg-primary/90 text-white"
                                data-testid={`button-promote-user-${userItem.id}`}
                              >
                                <UserCheck className="w-4 h-4 mr-1" />
                                Make Admin
                              </Button>
                            )}
                            {userItem.role === 'admin' && userItem.id !== user.id && (
                              <Button 
                                onClick={() => handleUpdateUserRole(userItem.id, 'user')}
                                disabled={updateUserRoleMutation.isPending}
                                size="sm"
                                variant="outline"
                                data-testid={`button-demote-user-${userItem.id}`}
                              >
                                <UserX className="w-4 h-4 mr-1" />
                                Remove Admin
                              </Button>
                            )}
                            {userItem.id !== user.id && (
                              <Button 
                                onClick={() => handleDeactivateUser(userItem.id)}
                                disabled={deactivateUserMutation.isPending}
                                size="sm"
                                variant="destructive"
                                data-testid={`button-deactivate-user-${userItem.id}`}
                              >
                                <UserX className="w-4 h-4 mr-1" />
                                Deactivate
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {(allUsers as any[]).length === 0 && (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">No users found</p>
                    <p className="text-sm">Users will appear here once they sign up</p>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Store Management Tab */}
            <TabsContent value="store-management" className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Store Management
              </h3>

              {/* Store Item Creation Form */}
              <Card className="mb-6">
                <CardContent className="p-6">
                  <h4 className="text-md font-semibold text-slate-800 dark:text-slate-100 mb-4">
                    {isEditingStoreItem ? 'Edit Store Item' : 'Create New Store Item'}
                  </h4>
                  
                  <form onSubmit={storeForm.handleSubmit(isEditingStoreItem ? onUpdateStoreItem : onCreateStoreItem)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="item-name">Item Name</Label>
                        <Input
                          id="item-name"
                          {...storeForm.register("name")}
                          placeholder="Enter item name"
                          data-testid="input-item-name"
                        />
                        {storeForm.formState.errors.name && (
                          <p className="text-sm text-danger mt-1">{storeForm.formState.errors.name.message}</p>
                        )}
                      </div>
                      
                      <div>
                        <Label htmlFor="item-price">Price (₹)</Label>
                        <Input
                          id="item-price"
                          type="number"
                          step="0.01"
                          {...storeForm.register("price")}
                          placeholder="99.99"
                          data-testid="input-item-price"
                        />
                        {storeForm.formState.errors.price && (
                          <p className="text-sm text-danger mt-1">{storeForm.formState.errors.price.message}</p>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="item-description">Description</Label>
                      <Textarea
                        id="item-description"
                        {...storeForm.register("description")}
                        rows={4}
                        placeholder="Describe the item..."
                        data-testid="textarea-item-description"
                      />
                      {storeForm.formState.errors.description && (
                        <p className="text-sm text-danger mt-1">{storeForm.formState.errors.description.message}</p>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="item-category">Category</Label>
                        <Input
                          id="item-category"
                          {...storeForm.register("category")}
                          placeholder="Electronics, Clothing, etc."
                          data-testid="input-item-category"
                        />
                        {storeForm.formState.errors.category && (
                          <p className="text-sm text-danger mt-1">{storeForm.formState.errors.category.message}</p>
                        )}
                      </div>
                      
                      <div>
                        <Label htmlFor="item-stock">Stock Quantity</Label>
                        <Input
                          id="item-stock"
                          type="number"
                          {...storeForm.register("stock")}
                          placeholder="10"
                          data-testid="input-item-stock"
                        />
                        {storeForm.formState.errors.stock && (
                          <p className="text-sm text-danger mt-1">{storeForm.formState.errors.stock.message}</p>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="item-banner">Banner Image URL (Optional)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="item-banner"
                          {...storeForm.register("banner")}
                          placeholder="https://example.com/banner.jpg"
                          data-testid="input-item-banner"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="px-3"
                          data-testid="button-item-banner-upload"
                        >
                          <Upload className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      {/* Banner Preview */}
                      {storeForm.watch("banner") && (
                        <div className="mt-2">
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Preview:</p>
                          <img 
                            src={storeForm.watch("banner")} 
                            alt="Banner preview"
                            className="w-full max-w-md h-32 object-cover rounded-md border bg-slate-100 dark:bg-slate-700"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                            data-testid="img-item-banner-preview"
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2 pt-4">
                      <Button 
                        type="submit" 
                        disabled={createStoreItemMutation.isPending || updateStoreItemMutation.isPending}
                        data-testid="button-submit-store-item"
                      >
                        <ShoppingBag className="w-4 h-4 mr-2" />
                        {isEditingStoreItem ? 'Update Item' : 'Create Item'}
                      </Button>
                      
                      {isEditingStoreItem && (
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => {
                            setIsEditingStoreItem(false);
                            setSelectedStoreItem(null);
                            storeForm.reset();
                          }}
                          data-testid="button-cancel-edit"
                        >
                          Cancel Edit
                        </Button>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Store Items List */}
              <div className="overflow-x-auto">
                <h4 className="text-md font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  Store Items ({(storeItems as StoreItem[]).length})
                </h4>
                
                {(storeItems as StoreItem[]).length === 0 ? (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">No store items yet</p>
                    <p className="text-sm">Create your first store item above</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(storeItems as StoreItem[]).map((item: StoreItem) => (
                      <Card key={item.id} className="overflow-hidden">
                        {item.banner && (
                          <div className="w-full h-32 overflow-hidden">
                            <img 
                              src={item.banner} 
                              alt={`${item.name} banner`}
                              className="w-full h-32 object-cover bg-slate-100 dark:bg-slate-700"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                        
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between">
                              <h5 className="font-semibold text-slate-800 dark:text-slate-100" data-testid={`text-store-item-name-${item.id}`}>
                                {item.name}
                              </h5>
                              <Badge variant="outline">
                                {item.category}
                              </Badge>
                            </div>
                            
                            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                              {item.description}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100">
                                <IndianRupee className="w-4 h-4" />
                                {parseFloat(item.price).toFixed(2)}
                              </div>
                              <div className="flex items-center gap-1 text-sm">
                                <Package className="w-4 h-4" />
                                <span className={item.stock > 0 ? 'text-green-600' : 'text-red-500'}>
                                  {item.stock}
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex gap-1 pt-2">
                              <Button 
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditStoreItem(item)}
                                data-testid={`button-edit-item-${item.id}`}
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                              <Button 
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteStoreItem(item.id)}
                                data-testid={`button-delete-item-${item.id}`}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Analytics & Insights
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">Task Completion Rate</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-completion-rate">
                          {(analytics as any)?.taskCompletionRate || 0}%
                        </p>
                      </div>
                      <Target className="text-success text-xl" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">Avg Task Reward</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100" data-testid="text-avg-reward">
                          ₹{(analytics as any)?.averageTaskReward || '0.00'}
                        </p>
                      </div>
                      <DollarSign className="text-primary text-xl" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">Payment Status</p>
                        <div className="flex gap-2 mt-2">
                          <Badge className="bg-warning/10 text-warning text-xs">
                            {(analytics as any)?.paymentStats?.pending || 0} Pending
                          </Badge>
                          <Badge className="bg-success/10 text-success text-xs">
                            {(analytics as any)?.paymentStats?.paid || 0} Paid
                          </Badge>
                        </div>
                      </div>
                      <Wallet className="text-warning text-xl" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Top Earners */}
              <Card>
                <CardContent className="p-6">
                  <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Top Earners
                  </h4>
                  
                  <div className="space-y-3">
                    {((analytics as any)?.topEarners || []).map((earner: any, index: number) => (
                      <div key={earner.username} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-primary font-bold">#{index + 1}</span>
                          </div>
                          <span className="font-medium text-slate-800 dark:text-slate-100" data-testid={`text-top-earner-${index}`}>
                            {earner.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                          <IndianRupee className="w-4 h-4" />
                          {earner.earnings}
                        </div>
                      </div>
                    ))}
                    
                    {((analytics as any)?.topEarners || []).length === 0 && (
                      <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                        <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">No earnings data yet</p>
                        <p className="text-sm">Top earners will appear here once tasks are completed</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
