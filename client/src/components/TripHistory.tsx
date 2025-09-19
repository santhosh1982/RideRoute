import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Car, CarFront, Truck, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function TripHistory() {
  const { user } = useAuth();

  // Fetch user bookings
  const { data: bookings, isLoading } = useQuery({
    queryKey: ["/api/bookings"],
    enabled: !!user,
    retry: false,
  });

  const getVehicleIcon = (vehicleType: string) => {
    switch (vehicleType) {
      case "economy":
        return Car;
      case "premium":
        return CarFront;
      case "suv":
        return Truck;
      default:
        return Car;
    }
  };

  const getVehicleColor = (vehicleType: string) => {
    switch (vehicleType) {
      case "economy":
        return "text-primary";
      case "premium":
        return "text-accent";
      case "suv":
        return "text-secondary";
      default:
        return "text-primary";
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "secondary";
      case "in_progress":
        return "default";
      case "confirmed":
        return "outline";
      case "cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-secondary";
      case "in_progress":
        return "text-primary";
      case "confirmed":
        return "text-accent";
      case "cancelled":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Trips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse border rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-muted rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                  <div className="h-6 bg-muted rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const trips = bookings || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Trips</CardTitle>
      </CardHeader>
      <CardContent>
        {(trips as any)?.length === 0 ? (
          <div className="text-center py-8">
            <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No trips yet</h3>
            <p className="text-muted-foreground mb-4">
              Book your first ride to get started!
            </p>
            <Button data-testid="button-book-first-ride">Book Your First Ride</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {(trips as any)?.slice(0, 5).map((trip: any) => {
              const VehicleIcon = getVehicleIcon(trip.vehicleType);
              const vehicleColor = getVehicleColor(trip.vehicleType);
              
              return (
                <div 
                  key={trip.id} 
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                  data-testid={`trip-${trip.id}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                        <VehicleIcon className={`h-5 w-5 ${vehicleColor}`} />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">
                          {trip.pickupAddress.split(',')[0]} 
                          <ArrowRight className="inline h-4 w-4 mx-2" />
                          {trip.destinationAddress.split(',')[0]}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(trip.createdAt), "MMM dd, yyyy • h:mm a")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-foreground">
                        ${trip.finalPrice || trip.estimatedPrice}
                      </span>
                      <div className="mt-1">
                        <Badge 
                          variant={getStatusVariant(trip.status)}
                          className="text-xs"
                        >
                          {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  {trip.distance && (
                    <div className="text-xs text-muted-foreground">
                      {parseFloat(trip.distance).toFixed(1)} km • {trip.vehicleType.charAt(0).toUpperCase() + trip.vehicleType.slice(1)}
                    </div>
                  )}
                </div>
              );
            })}

            {(trips as any)?.length > 5 && (
              <Button variant="outline" className="w-full mt-4" data-testid="button-view-all-trips">
                View All Trips <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
