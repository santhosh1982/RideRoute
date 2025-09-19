import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface PriceBreakdownProps {
  distance: number;
  vehicleType: "economy" | "premium" | "suv";
  estimatedPrice: number;
}

export default function PriceBreakdown({
  distance,
  vehicleType,
  estimatedPrice,
}: PriceBreakdownProps) {
  const baseFare = 5.0;
  const perKmRates = {
    economy: 1.5,
    premium: 2.25,
    suv: 2.95,
  };
  
  const rate = perKmRates[vehicleType];
  const distanceCharge = distance * rate;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Base fare</span>
            <span data-testid="text-base-fare">${baseFare.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Distance ({distance.toFixed(1)} km)
            </span>
            <span data-testid="text-distance-charge">${distanceCharge.toFixed(2)}</span>
          </div>
          
          <Separator />
          
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span data-testid="text-total-price">${estimatedPrice.toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
