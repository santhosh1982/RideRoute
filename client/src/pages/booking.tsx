import Navigation from "@/components/Navigation";
import BookingForm from "@/components/BookingForm";
import GoogleMap from "@/components/GoogleMap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Booking() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Header */}
      <section className="py-8 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Book Your Ride</h1>
            <p className="text-muted-foreground text-lg">Select your pickup and destination on the map</p>
          </div>
        </div>
      </section>

      {/* Main Booking Interface */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-1">
              <BookingForm />
            </div>

            {/* Interactive Map */}
            <div className="lg:col-span-2">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Select Locations</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-96 rounded-b-lg overflow-hidden">
                    <GoogleMap />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
