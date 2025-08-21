export interface Location {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number]; // [longitude, latitude]
  category?: string;
  type?: 'start' | 'destination' | 'waypoint' | 'current' | 'parking' | 'transit';
}

export interface TravelStyle {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface TravelMode {
  id: 'with-car' | 'without-car';
  name: string;
  description: string;
}

export interface ParkingSpot {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number];
  distance: number; // in meters
  type: 'street' | 'lot' | 'garage';
  price?: string;
  availability?: string;
}

export interface TransitOption {
  id: string;
  type: 'bus' | 'train' | 'boat' | 'taxi';
  name: string;
  route?: string;
  duration: number; // in minutes
  distance: number; // in meters
  price?: string;
  schedule?: string;
}

export interface ItineraryStop {
  id: string;
  location: Location;
  order: number;
  duration: number; // in minutes
  parkingSpots?: ParkingSpot[];
  transitOptions?: TransitOption[];
  travelTips?: string;
}

export interface TripPlan {
  id: string;
  title: string;
  description: string;
  travelStyle: TravelStyle;
  travelMode: TravelMode;
  itinerary?: {
    day: number;
    activities: {
      name: string;
      location: string;
      duration: number;
      distance?: number;
      description: string;
    }[];
  }[];
  stops: ItineraryStop[];
  totalDuration: number; // in minutes
  totalDistance: number; // in kilometers
  createdAt: Date;
}

export interface RouteData {
  distance: number;
  duration: number;
  weight?: number;
  geometry: {
    type: string;
    coordinates: number[][];
  };
}

export interface TripFormData {
  startLocation?: Location;
  destination: Location;
  travelStyle: string;
  travelMode: string;
  duration: number;
  budget: number;
  interests: string[];
  waypoints?: Location[];
  route?: RouteData;
  parkingSpots?: ParkingSpot[];
  transitOptions?: TransitOption[];
}
