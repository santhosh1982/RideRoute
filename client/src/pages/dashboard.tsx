import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import WalletCard from "@/components/WalletCard";
import TripHistory from "@/components/TripHistory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, CreditCard, Settings } from "lucide-react";

export default function Dashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Header */}
      <section className="py-8 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Manage your rides, wallet, and account</p>
          </div>
        </div>
      </section>

      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Wallet Section */}
            <div className="lg:col-span-1">
              <WalletCard />
            </div>

            {/* Trip History */}
            <div className="lg:col-span-2">
              <TripHistory />
            </div>
          </div>

          {/* Account Management */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3 mb-4">
                  <User className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-semibold text-foreground">Profile</h3>
                </div>
                <p className="text-muted-foreground mb-4">Update your personal information and preferences</p>
                <Button variant="outline" className="w-full" data-testid="button-edit-profile">
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3 mb-4">
                  <CreditCard className="h-6 w-6 text-secondary" />
                  <h3 className="text-lg font-semibold text-foreground">Payment Methods</h3>
                </div>
                <p className="text-muted-foreground mb-4">Manage your payment options and billing</p>
                <Button variant="outline" className="w-full" data-testid="button-manage-cards">
                  Manage Cards
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Settings className="h-6 w-6 text-accent" />
                  <h3 className="text-lg font-semibold text-foreground">Settings</h3>
                </div>
                <p className="text-muted-foreground mb-4">Customize your app experience and notifications</p>
                <Button variant="outline" className="w-full" data-testid="button-app-settings">
                  App Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
