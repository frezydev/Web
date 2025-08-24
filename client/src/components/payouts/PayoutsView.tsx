import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { TrendingUp, Wallet, Clock, IndianRupee } from "lucide-react";
import type { Payment } from "@shared/schema";

export default function PayoutsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [upiId, setUpiId] = useState(user?.upiId || "");
  const [minPayout, setMinPayout] = useState("100");
  const [isRequestingPayout, setIsRequestingPayout] = useState(false);

  const { data: userStats } = useQuery({
    queryKey: ['/api/user', user?.id, 'stats'],
    enabled: !!user,
  });

  const { data: userPayments = [] } = useQuery({
    queryKey: user?.id ? ['/api/payments?userId=' + user.id] : ['/api/payments'],
    enabled: !!user,
  });

  const requestPayoutMutation = useMutation({
    mutationFn: ({ amount, upiId }: { amount: string; upiId: string }) =>
      apiRequest("POST", "/api/payments", {
        userId: user?.id,
        amount,
        upiId,
        status: 'pending'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id, 'stats'] });
      toast({
        title: "Payout Requested",
        description: "Your payout request has been submitted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Request Failed",
        description: "Failed to submit payout request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateUPIMutation = useMutation({
    mutationFn: (newUpiId: string) =>
      apiRequest("PUT", `/api/user/${user?.id}`, { upiId: newUpiId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id] });
      toast({
        title: "UPI ID Updated",
        description: "Your UPI ID has been updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update UPI ID. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRequestPayout = () => {
    if (!user || !upiId.trim()) {
      toast({
        title: "Missing Information",
        description: "Please add your UPI ID first",
        variant: "destructive",
      });
      return;
    }

    const availableBalance = parseFloat(user.availableBalance || '0');
    const minAmount = parseFloat(minPayout);

    if (availableBalance < minAmount) {
      toast({
        title: "Insufficient Balance",
        description: `Minimum payout amount is ₹${minAmount}`,
        variant: "destructive",
      });
      return;
    }

    requestPayoutMutation.mutate({
      amount: availableBalance.toString(),
      upiId: upiId.trim(),
    });
  };

  const handleUpdateUPI = () => {
    if (!upiId.trim()) return;
    updateUPIMutation.mutate(upiId.trim());
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-success/10 text-success';
      case 'processing':
        return 'bg-primary/10 text-primary';
      case 'pending':
        return 'bg-warning/10 text-warning';
      case 'failed':
        return 'bg-danger/10 text-danger';
      default:
        return 'bg-slate/10 text-slate-600';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Paid';
      case 'processing':
        return 'Processing';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  const totalEarnings = (userStats as any)?.totalEarnings || '0.00';
  const availableBalance = user?.availableBalance || '0.00';
  const processingAmount = (userPayments as Payment[])
    .filter((p: Payment) => p.status === 'processing')
    .reduce((sum: number, p: Payment) => sum + parseFloat(p.amount), 0)
    .toFixed(2);

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Earnings & Payouts
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Manage your earnings and payment information
        </p>
      </div>

      {/* Earnings Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="success-gradient text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Total Earnings</p>
                <p className="text-3xl font-bold" data-testid="text-total-earnings">
                  ₹{totalEarnings}
                </p>
              </div>
              <TrendingUp className="text-2xl text-white/60" />
            </div>
          </CardContent>
        </Card>

        <Card className="primary-gradient text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Available for Payout</p>
                <p className="text-3xl font-bold" data-testid="text-available-balance">
                  ₹{availableBalance}
                </p>
              </div>
              <Wallet className="text-2xl text-white/60" />
            </div>
          </CardContent>
        </Card>

        <Card className="warning-gradient text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Processing</p>
                <p className="text-3xl font-bold" data-testid="text-processing-amount">
                  ₹{processingAmount}
                </p>
              </div>
              <Clock className="text-2xl text-white/60" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Settings */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
            Payment Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="payout-upi" className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                UPI ID
              </Label>
              <div className="flex gap-2">
                <Input
                  id="payout-upi"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="Enter UPI ID (e.g., john@paytm)"
                  className="flex-1"
                  data-testid="input-payout-upi"
                />
                <Button 
                  onClick={handleUpdateUPI}
                  disabled={updateUPIMutation.isPending || !upiId.trim()}
                  data-testid="button-update-payout-upi"
                >
                  {updateUPIMutation.isPending ? "Updating..." : "Update"}
                </Button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Payments will be sent to this UPI ID
              </p>
            </div>
            
            <div>
              <Label htmlFor="min-payout" className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Minimum Payout
              </Label>
              <Select value={minPayout} onValueChange={setMinPayout}>
                <SelectTrigger data-testid="select-min-payout">
                  <SelectValue placeholder="Select minimum amount" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="100">₹100</SelectItem>
                  <SelectItem value="500">₹500</SelectItem>
                  <SelectItem value="1000">₹1000</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Minimum amount required for payout
              </p>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button 
              onClick={handleRequestPayout}
              disabled={
                requestPayoutMutation.isPending || 
                !upiId.trim() || 
                parseFloat(availableBalance) < parseFloat(minPayout)
              }
              className="bg-success hover:bg-success/90 text-white"
              data-testid="button-request-payout"
            >
              {requestPayoutMutation.isPending ? "Requesting..." : `Request Payout (₹${availableBalance})`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
            Payout History
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Date</th>
                  <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Amount</th>
                  <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">UPI ID</th>
                  <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Status</th>
                  <th className="text-left py-3 font-medium text-slate-700 dark:text-slate-300">Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {(userPayments as Payment[]).map((payment: Payment) => (
                  <tr key={payment.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-3" data-testid={`text-payout-date-${payment.id}`}>
                      {new Date(payment.requestedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 font-medium">
                      <div className="flex items-center gap-1">
                        <IndianRupee className="w-4 h-4" />
                        {payment.amount}
                      </div>
                    </td>
                    <td className="py-3" data-testid={`text-payout-upi-${payment.id}`}>
                      {payment.upiId}
                    </td>
                    <td className="py-3">
                      <Badge className={getStatusColor(payment.status)} data-testid={`badge-payout-status-${payment.id}`}>
                        {getStatusLabel(payment.status)}
                      </Badge>
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-400" data-testid={`text-transaction-id-${payment.id}`}>
                      {payment.transactionId || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {(userPayments as Payment[]).length === 0 && (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <Wallet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No payout history</p>
                <p className="text-sm">Your payout requests will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
