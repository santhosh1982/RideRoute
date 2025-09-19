import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";
import GoogleMap from "./GoogleMap";
import VehicleSelector from "./VehicleSelector";
import PriceBreakdown from "./PriceBreakdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Navigation } from "lucide-react";

interface MapLocation {
  lat: number;
  lng: number;
  address?: string;
}

const bookingSchema = z.object({
  pickupAddress: z.string().min(1, "Pickup address is required"),
  destinationAddress: z.string().min(1, "Destination address is required"),
  vehicleType: z.enum(["economy", "premium", "suv"]),
  scheduledAt: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function BookingForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [pickup, setPickup] = useState<MapLocation | null>(null);
  const [destination, setDestination] = useState<MapLocation | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<"economy" | "premium" | "suv">("economy");
  const [estimatedPrice, setEstimatedPrice] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      pickupAddress: "",
      destinationAddress: "",
      vehicleType: "economy",
      scheduledAt: "",
    },
  });

  // Calculate price when pickup, destination, or vehicle type changes
  useEffect(() => {
    if (pickup && destination) {
      calculateDistance();
    }
  }, [pickup, destination, selectedVehicle]);

  const calculateDistance = () => {
    if (!pickup || !destination) return;

    const service = new google.maps.DistanceMatrixService();
    service.getDistanceMatrix(
      {
        origins: [pickup],
        destinations: [destination],
        travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.METRIC,
      },
      async (response, status) => {
        if (status === "OK" && response?.rows[0]?.elements[0]?.status === "OK") {
          const element = response.rows[0].elements[0];
          const distanceInKm = element.distance.value / 1000;
          setDistance(distanceInKm);

          // Calculate price
          try {
            const priceResponse = await apiRequest("POST", "/api/calculate-price", {
              distance: distanceInKm,
              vehicleType: selectedVehicle,
            });
            const priceData = await priceResponse.json();
            setEstimatedPrice(parseFloat(priceData.estimatedPrice));
          } catch (error) {
            console.error("Error calculating price:", error);
          }
        }
      }
    );
  };

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingFormData & { pickupLat: number; pickupLng: number; destinationLat: number; destinationLng: number; estimatedPrice: number; distance: number }) => {
      const response = await apiRequest("POST", "/api/bookings", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Created",
        description: "Your ride has been booked successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      form.reset();
      setPickup(null);
      setDestination(null);
      setEstimatedPrice(null);
      setDistance(null);
    },
    onError: (error: any) => {
      if (isUnauthorizedError(error)) {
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
      
      toast({
        title: "Booking Failed",
        description: error.message || "Failed to create booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BookingFormData) => {
    if (!pickup || !destination) {
      toast({
        title: "Missing Locations",
        description: "Please select both pickup and destination locations on the map.",
        variant: "destructive",
      });
      return;
    }

    if (!estimatedPrice || !distance) {
      toast({
        title: "Price Calculation",
        description: "Please wait for price calculation to complete.",
        variant: "destructive",
      });
      return;
    }

    bookingMutation.mutate({
      ...data,
      pickupLat: pickup.lat,
      pickupLng: pickup.lng,
      destinationLat: destination.lat,
      destinationLng: destination.lng,
      estimatedPrice,
      distance,
      vehicleType: selectedVehicle,
    });
  };

  const handlePickupChange = (location: MapLocation) => {
    setPickup(location);
    if (location.address) {
      form.setValue("pickupAddress", location.address);
    }
  };

  const handleDestinationChange = (location: MapLocation) => {
    setDestination(location);
    if (location.address) {
      form.setValue("destinationAddress", location.address);
    }
  };

  return (
    <div className="space-y-6">
      {/* Location Inputs */}
      <Card>
        <CardHeader>
          <CardTitle>Trip Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="pickup">
              <MapPin className="inline w-4 h-4 mr-2 text-secondary" />
              Pickup Location
            </Label>
            <Input
              id="pickup"
              {...form.register("pickupAddress")}
              placeholder="Enter pickup address or click on map"
              className="mt-1"
              data-testid="input-pickup-address"
            />
            {form.formState.errors.pickupAddress && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.pickupAddress.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="destination">
              <Navigation className="inline w-4 h-4 mr-2 text-destructive" />
              Destination
            </Label>
            <Input
              id="destination"
              {...form.register("destinationAddress")}
              placeholder="Where to? Click on map to select"
              className="mt-1"
              data-testid="input-destination-address"
            />
            {form.formState.errors.destinationAddress && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.destinationAddress.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                {...form.register("scheduledAt")}
                className="mt-1"
                data-testid="input-booking-date"
              />
            </div>
            <div>
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                className="mt-1"
                data-testid="input-booking-time"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Selection */}
      <VehicleSelector
        selectedVehicle={selectedVehicle}
        onVehicleSelect={setSelectedVehicle}
        estimatedPrice={estimatedPrice}
      />

      {/* Price Breakdown */}
      {estimatedPrice && distance && (
        <PriceBreakdown
          distance={distance}
          vehicleType={selectedVehicle}
          estimatedPrice={estimatedPrice}
        />
      )}

      {/* Submit Button */}
      <Button
        onClick={form.handleSubmit(onSubmit)}
        disabled={bookingMutation.isPending || !user}
        className="w-full"
        size="lg"
        data-testid="button-find-driver"
      >
        {bookingMutation.isPending ? "Creating Booking..." : "Find Driver"}
      </Button>

      {!user && (
        <p className="text-center text-sm text-muted-foreground">
          Please{" "}
          <button 
            onClick={() => window.location.href = '/api/login'}
            className="text-primary hover:underline"
            data-testid="link-login"
          >
            sign in
          </button>{" "}
          to book a ride
        </p>
      )}

      {/* Map for mobile/smaller screens */}
      <Card className="lg:hidden">
        <CardHeader>
          <CardTitle>Select Locations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-64 rounded-b-lg overflow-hidden">
            <GoogleMap
              pickup={pickup || undefined}
              destination={destination || undefined}
              onPickupChange={handlePickupChange}
              onDestinationChange={handleDestinationChange}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
