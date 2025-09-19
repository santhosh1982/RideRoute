import { Card, CardContent } from "@/components/ui/card";
import { Car, CarFront, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

interface VehicleSelectorProps {
  selectedVehicle: "economy" | "premium" | "suv";
  onVehicleSelect: (vehicle: "economy" | "premium" | "suv") => void;
  estimatedPrice?: number | null;
}

export default function VehicleSelector({
  selectedVehicle,
  onVehicleSelect,
  estimatedPrice,
}: VehicleSelectorProps) {
  const vehicles = [
    {
      type: "economy" as const,
      name: "Economy",
      description: "4 seats • Best value",
      icon: Car,
      priceMultiplier: 1,
      color: "text-primary",
    },
    {
      type: "premium" as const,
      name: "Premium",
      description: "4 seats • Extra comfort",
      icon: CarFront,
      priceMultiplier: 1.5,
      color: "text-accent",
    },
    {
      type: "suv" as const,
      name: "SUV",
      description: "6 seats • More space",
      icon: Truck,
      priceMultiplier: 1.96,
      color: "text-secondary",
    },
  ];

  const calculateVehiclePrice = (basePrice: number, multiplier: number) => {
    return (basePrice * multiplier).toFixed(2);
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="font-semibold text-foreground mb-4">Vehicle Type</h3>
        <div className="space-y-3">
          {vehicles.map((vehicle) => {
            const Icon = vehicle.icon;
            const isSelected = selectedVehicle === vehicle.type;
            const vehiclePrice = estimatedPrice 
              ? calculateVehiclePrice(estimatedPrice, vehicle.priceMultiplier)
              : null;

            return (
              <div
                key={vehicle.type}
                className={cn(
                  "border rounded-lg p-4 cursor-pointer transition-colors",
                  isSelected 
                    ? "border-primary bg-primary/5" 
                    : "border-border hover:border-primary"
                )}
                onClick={() => onVehicleSelect(vehicle.type)}
                data-testid={`vehicle-option-${vehicle.type}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon className={cn("text-xl", vehicle.color)} size={24} />
                    <div>
                      <h4 className="font-medium">{vehicle.name}</h4>
                      <p className="text-sm text-muted-foreground">{vehicle.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {vehiclePrice ? (
                      <>
                        <span className="font-semibold" data-testid={`price-${vehicle.type}`}>
                          ${vehiclePrice}
                        </span>
                        <p className="text-xs text-muted-foreground">Est. price</p>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Calculate price</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
