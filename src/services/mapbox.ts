import { Location, ParkingSpot } from '@/types';

const MAPBOX_ACCESS_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

export class MapboxService {
  private static baseUrl = 'https://api.mapbox.com';

  static async geocode(query: string): Promise<Location[]> {
    const response = await fetch(
      `${this.baseUrl}/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_ACCESS_TOKEN}&types=place,poi&limit=5`
    );
    
    if (!response.ok) {
      throw new Error('Failed to geocode location');
    }

    const data = await response.json();
    return data.features.map((feature: any) => ({
      id: feature.id,
      name: feature.place_name,
      address: feature.place_name,
      coordinates: feature.center,
      category: feature.properties?.category
    }));
  }

  static async searchNearbyParking(coordinates: [number, number], radius: number = 1000): Promise<ParkingSpot[]> {
    const [lng, lat] = coordinates;
    const response = await fetch(
      `${this.baseUrl}/geocoding/v5/mapbox.places/parking.json?proximity=${lng},${lat}&access_token=${MAPBOX_ACCESS_TOKEN}&types=poi&limit=10`
    );

    if (!response.ok) {
      throw new Error('Failed to search parking spots');
    }

    const data = await response.json();
    return data.features.map((feature: any, index: number) => {
      const [parkingLng, parkingLat] = feature.center;
      const distance = this.calculateDistance(lat, lng, parkingLat, parkingLng);
      
      return {
        id: feature.id,
        name: feature.text,
        address: feature.place_name,
        coordinates: feature.center,
        distance: Math.round(distance),
        type: this.determineParkingType(feature.properties?.category),
        price: this.getRandomPrice(),
        availability: this.getRandomAvailability()
      };
    }).filter((spot: ParkingSpot) => spot.distance <= radius);
  }

  static async getWalkingDirections(from: [number, number], to: [number, number]): Promise<{
    distance: number;
    duration: number;
  }> {
    const [fromLng, fromLat] = from;
    const [toLng, toLat] = to;
    
    const response = await fetch(
      `${this.baseUrl}/directions/v5/mapbox/walking/${fromLng},${fromLat};${toLng},${toLat}?access_token=${MAPBOX_ACCESS_TOKEN}`
    );

    if (!response.ok) {
      throw new Error('Failed to get walking directions');
    }

    const data = await response.json();
    const route = data.routes[0];
    
    return {
      distance: route.distance, // in meters
      duration: route.duration / 60 // convert to minutes
    };
  }

  private static calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  private static determineParkingType(category: string): 'street' | 'lot' | 'garage' {
    if (category?.includes('garage')) return 'garage';
    if (category?.includes('lot')) return 'lot';
    return 'street';
  }

  private static getRandomPrice(): string {
    const prices = ['Free', '$2/hour', '$5/hour', '$10/day', '$15/day'];
    return prices[Math.floor(Math.random() * prices.length)];
  }

  private static getRandomAvailability(): string {
    const availability = ['Available', 'Limited', 'Full'];
    return availability[Math.floor(Math.random() * availability.length)];
  }
}
