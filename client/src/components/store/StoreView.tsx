import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { ShoppingCart, Package, IndianRupee, Star, Tag, Filter } from "lucide-react";
import type { StoreItem } from "@shared/schema";

export default function StoreView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);
  const [quantity, setQuantity] = useState(1);

  const { data: items = [], isLoading } = useQuery<StoreItem[]>({
    queryKey: ['/api/store/items'],
  });

  const { data: userStats } = useQuery<{ totalEarnings: string }>({
    queryKey: ['/api/user', user?.id, 'stats'],
    enabled: !!user,
  });

  const purchaseMutation = useMutation({
    mutationFn: ({ itemId, quantity, userId }: { itemId: string; quantity: number; userId: string }) =>
      apiRequest("POST", "/api/store/purchase", { itemId, quantity, userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/store/items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user', user?.id, 'stats'] });
      setSelectedItem(null);
      setQuantity(1);
      toast({
        title: "Purchase Successful!",
        description: "Your item has been purchased successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Purchase Failed",
        description: error.response?.data?.message || "Failed to purchase item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = () => {
    if (!selectedItem || !user) return;
    purchaseMutation.mutate({
      itemId: selectedItem.id,
      quantity,
      userId: user.id,
    });
  };

  const filteredItems = (items as StoreItem[]).filter((item: StoreItem) => {
    if (categoryFilter === "all") return true;
    return item.category === categoryFilter;
  });

  const categories = Array.from(new Set((items as StoreItem[]).map((item: StoreItem) => item.category)));

  const totalCost = selectedItem ? parseFloat(selectedItem.price) * quantity : 0;
  const userBalance = parseFloat(userStats?.totalEarnings || '0');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-800 dark:border-slate-100"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            TaskFlow Store
          </h2>
          {user && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-600 dark:text-slate-400">Your Balance:</span>
              <div className="flex items-center gap-1 font-semibold text-green-600 dark:text-green-400">
                <IndianRupee className="w-4 h-4" />
                {userBalance.toFixed(2)}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40" data-testid="select-category-filter">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-16 h-16 mx-auto text-slate-400 mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-2">
            No items available
          </h3>
          <p className="text-slate-500 dark:text-slate-500">
            Check back later for new items in the store!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item: StoreItem) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow overflow-hidden">
              {/* Item Banner */}
              {item.banner && (
                <div className="w-full h-48 overflow-hidden">
                  <img 
                    src={item.banner} 
                    alt={`${item.name} banner`}
                    className="w-full h-48 object-cover bg-slate-100 dark:bg-slate-700 hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                    data-testid={`img-item-banner-${item.id}`}
                  />
                </div>
              )}
              
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-2" data-testid={`text-item-name-${item.id}`}>
                        {item.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                        {item.description}
                      </p>
                    </div>
                    <Badge variant="outline" className="ml-2">
                      <Tag className="w-3 h-3 mr-1" />
                      {item.category}
                    </Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400 text-sm">Price:</span>
                      <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100 text-lg">
                        <IndianRupee className="w-5 h-5" />
                        {parseFloat(item.price).toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400 text-sm">Stock:</span>
                      <div className="flex items-center gap-1">
                        <Package className="w-4 h-4" />
                        <span className={`font-medium ${item.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {item.stock > 0 ? `${item.stock} available` : 'Out of stock'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          className="w-full"
                          disabled={item.stock === 0 || !user}
                          onClick={() => setSelectedItem(item)}
                          data-testid={`button-buy-item-${item.id}`}
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          {item.stock === 0 ? 'Out of Stock' : !user ? 'Login to Purchase' : 'Buy Now'}
                        </Button>
                      </DialogTrigger>
                      
                      {selectedItem && (
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Purchase: {selectedItem.name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              {selectedItem.banner && (
                                <img 
                                  src={selectedItem.banner} 
                                  alt={selectedItem.name}
                                  className="w-16 h-16 object-cover rounded-md"
                                />
                              )}
                              <div className="flex-1">
                                <h4 className="font-semibold">{selectedItem.name}</h4>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  ₹{parseFloat(selectedItem.price).toFixed(2)} each
                                </p>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Quantity:
                              </label>
                              <Input
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, Math.min(selectedItem.stock, parseInt(e.target.value) || 1)))}
                                min={1}
                                max={selectedItem.stock}
                                data-testid="input-quantity"
                              />
                            </div>
                            
                            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg space-y-2">
                              <div className="flex justify-between">
                                <span>Total Cost:</span>
                                <span className="font-bold">₹{totalCost.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Your Balance:</span>
                                <span className={userBalance >= totalCost ? 'text-green-600' : 'text-red-500'}>
                                  ₹{userBalance.toFixed(2)}
                                </span>
                              </div>
                              {userBalance < totalCost && (
                                <p className="text-sm text-red-500">
                                  Insufficient balance. Complete more tasks to earn money.
                                </p>
                              )}
                            </div>
                            
                            <div className="flex gap-2">
                              <Button 
                                onClick={handlePurchase}
                                disabled={userBalance < totalCost || purchaseMutation.isPending}
                                className="flex-1"
                                data-testid="button-confirm-purchase"
                              >
                                {purchaseMutation.isPending ? "Processing..." : "Confirm Purchase"}
                              </Button>
                              <Button 
                                variant="outline" 
                                onClick={() => {
                                  setSelectedItem(null);
                                  setQuantity(1);
                                }}
                                className="flex-1"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      )}
                    </Dialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}