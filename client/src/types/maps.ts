export interface MapLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface RouteData {
  distance: number; // in kilometers
  duration: number; // in minutes
  polyline?: string;
}

export interface PriceCalculation {
  baseFare: number;
  distanceCharge: number;
  timeCharge?: number;
  total: number;
}

export type VehicleType = 'economy' | 'premium' | 'suv';

export interface VehicleOption {
  type: VehicleType;
  name: string;
  description: string;
  priceMultiplier: number;
  capacity: number;
}

export interface BookingData {
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  vehicleType: VehicleType;
  distance?: number;
  duration?: number;
  estimatedPrice: number;
  scheduledAt?: string;
  paymentMethod: 'wallet' | 'stripe';
}

export interface TripStatus {
  id: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  driverLocation?: MapLocation;
  estimatedArrival?: string;
}

export interface GoogleMapsConfig {
  apiKey: string;
  libraries: string[];
  region?: string;
  language?: string;
}
