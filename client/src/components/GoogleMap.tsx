import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoadScript, GoogleMap as GoogleMapComponent, Marker, DirectionsRenderer } from "@react-google-maps/api";
import { useToast } from "@/hooks/use-toast";

const libraries: ["places"] = ["places"];

interface MapLocation {
  lat: number;
  lng: number;
  address?: string;
}

interface GoogleMapProps {
  onPickupChange?: (location: MapLocation) => void;
  onDestinationChange?: (location: MapLocation) => void;
  pickup?: MapLocation;
  destination?: MapLocation;
}

export default function GoogleMap({ 
  onPickupChange, 
  onDestinationChange, 
  pickup, 
  destination 
}: GoogleMapProps) {
  const { toast } = useToast();
  const mapRef = useRef<google.maps.Map>();
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);

  // Get Google Maps configuration
  const { data: config } = useQuery({
    queryKey: ["/api/config/maps"],
    retry: false,
  });

  const mapOptions = {
    zoom: 13,
    center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
  };

  const onMapLoad = (map: google.maps.Map) => {
    mapRef.current = map;

    // Try to get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          map.setCenter(userLocation);
          map.setZoom(15);
        },
        (error) => {
          console.warn("Could not get user location:", error);
        }
      );
    }
  };

  const handleMapClick = (event: google.maps.MapMouseEvent) => {
    if (!event.latLng) return;

    const clickedLocation = {
      lat: event.latLng.lat(),
      lng: event.latLng.lng(),
    };

    // Use Google Geocoding API to get address
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: clickedLocation }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const locationWithAddress = {
          ...clickedLocation,
          address: results[0].formatted_address,
        };

        // If no pickup is set, set as pickup; otherwise set as destination
        if (!pickup) {
          onPickupChange?.(locationWithAddress);
        } else if (!destination) {
          onDestinationChange?.(locationWithAddress);
        } else {
          // Both are set, replace destination
          onDestinationChange?.(locationWithAddress);
        }
      }
    });
  };

  // Calculate route when both pickup and destination are set
  useEffect(() => {
    if (pickup && destination && mapRef.current) {
      const directionsService = new google.maps.DirectionsService();
      
      directionsService.route(
        {
          origin: pickup,
          destination: destination,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === "OK" && result) {
            setDirections(result);
          } else {
            toast({
              title: "Route Error",
              description: "Could not calculate route between locations",
              variant: "destructive",
            });
          }
        }
      );
    } else {
      setDirections(null);
    }
  }, [pickup, destination, toast]);

  if (!(config as any)?.apiKey) {
    return (
      <div className="h-full bg-muted rounded-lg flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Google Maps not configured</p>
          <p className="text-sm text-muted-foreground mt-1">
            Contact support to enable map features
          </p>
        </div>
      </div>
    );
  }

  return (
    <LoadScript googleMapsApiKey={(config as any)?.apiKey} libraries={libraries}>
      <GoogleMapComponent
        mapContainerStyle={{ width: "100%", height: "100%" }}
        options={mapOptions}
        onLoad={onMapLoad}
        onClick={handleMapClick}
      >
        {pickup && (
          <Marker
            position={pickup}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#10B981",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            }}
            title="Pickup Location"
          />
        )}
        
        {destination && (
          <Marker
            position={destination}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#EF4444",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            }}
            title="Destination"
          />
        )}

        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: "#3B82F6",
                strokeWeight: 4,
                strokeOpacity: 0.8,
              },
            }}
          />
        )}
      </GoogleMapComponent>
    </LoadScript>
  );
}
