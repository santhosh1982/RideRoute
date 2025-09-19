import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, History, Wallet } from "lucide-react";
import { useLocation } from "wouter";

export default function WalletCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Fetch wallet balance
  const { data: walletData, isLoading } = useQuery({
    queryKey: ["/api/wallet/balance"],
    enabled: !!user,
    retry: false,
  });

  // Fetch recent transactions
  const { data: transactions } = useQuery({
    queryKey: ["/api/wallet/transactions"],
    enabled: !!user,
    retry: false,
  });

  const handleAddMoney = () => {
    setLocation("/checkout");
  };

  const handleViewTransactions = () => {
    // You could implement a modal or separate page for transactions
    toast({
      title: "Transaction History",
      description: "Opening transaction history...",
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-8 bg-muted rounded w-1/2"></div>
            <div className="h-10 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const balance = (walletData as any)?.balance || (user as any)?.walletBalance || "0.00";
  const recentTransactions = (transactions as any)?.slice(0, 3) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="h-5 w-5 text-accent" />
            <span>Wallet</span>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Balance Display */}
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground mb-2" data-testid="text-wallet-balance">
            ${balance}
          </div>
          <p className="text-muted-foreground">Current Balance</p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button 
            onClick={handleAddMoney} 
            className="w-full"
            data-testid="button-add-money"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Money
          </Button>
          <Button 
            variant="outline" 
            onClick={handleViewTransactions} 
            className="w-full"
            data-testid="button-transaction-history"
          >
            <History className="mr-2 h-4 w-4" />
            Transaction History
          </Button>
        </div>

        {/* Recent Transactions Preview */}
        {recentTransactions.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3">Recent Activity</h4>
            <div className="space-y-2">
              {recentTransactions.map((transaction: any) => (
                <div 
                  key={transaction.id} 
                  className="flex justify-between items-center text-sm"
                  data-testid={`transaction-${transaction.id}`}
                >
                  <span className="text-muted-foreground truncate">
                    {transaction.description}
                  </span>
                  <span 
                    className={
                      transaction.type === 'credit' 
                        ? 'text-secondary font-medium' 
                        : 'text-destructive font-medium'
                    }
                  >
                    {transaction.type === 'credit' ? '+' : '-'}${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
