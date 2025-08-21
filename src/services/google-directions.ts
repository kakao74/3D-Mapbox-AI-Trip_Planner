import { TransitOption } from '@/types';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

export class GoogleDirectionsService {
  private static baseUrl = 'https://maps.googleapis.com/maps/api/directions/json';

  static async getTransitDirections(
    origin: [number, number],
    destination: [number, number],
    departureTime: Date = new Date()
  ): Promise<TransitOption[]> {
    const [originLat, originLng] = origin;
    const [destLat, destLng] = destination;
    const departureTimeStr = Math.floor(departureTime.getTime() / 1000);

    const response = await fetch(
      `${this.baseUrl}?origin=${originLat},${originLng}&destination=${destLat},${destLng}&mode=transit&departure_time=${departureTimeStr}&key=${GOOGLE_MAPS_API_KEY}`
    );

    if (!response.ok) {
      throw new Error('Failed to get transit directions');
    }

    const data = await response.json();

    if (data.status !== 'OK' || !data.routes.length) {
      // Fallback to taxi suggestions
      return this.getTaxiSuggestions(origin, destination);
    }

    const transitOptions: TransitOption[] = [];
    
    data.routes.forEach((route: any, index: number) => {
      route.legs.forEach((leg: any) => {
        leg.steps.forEach((step: any) => {
          if (step.travel_mode === 'TRANSIT') {
            const transitDetails = step.transit_details;
            transitOptions.push({
              id: `transit-${index}-${step.travel_mode}`,
              type: this.mapTransitType(transitDetails.line.vehicle.type),
              name: transitDetails.line.name || transitDetails.line.short_name,
              route: transitDetails.line.name,
              duration: step.duration.value / 60, // convert to minutes
              distance: step.distance.value, // in meters
              price: this.getTransitPrice(transitDetails.line.vehicle.type),
              schedule: `${transitDetails.departure_time.text} - ${transitDetails.arrival_time.text}`
            });
          }
        });
      });
    });

    return transitOptions.length > 0 ? transitOptions : this.getTaxiSuggestions(origin, destination);
  }

  private static getTaxiSuggestions(origin: [number, number], destination: [number, number]): TransitOption[] {
    const distance = this.calculateDistance(origin, destination);
    const duration = distance / 1000 * 2; // Rough estimate: 2 minutes per km
    
    return [
      {
        id: 'taxi-1',
        type: 'taxi',
        name: 'Taxi Service',
        duration: Math.round(duration),
        distance: Math.round(distance),
        price: this.getTaxiPrice(distance),
        schedule: 'Available 24/7'
      },
      {
        id: 'taxi-2',
        type: 'taxi',
        name: 'Ride Share (Uber/Lyft)',
        duration: Math.round(duration),
        distance: Math.round(distance),
        price: this.getTaxiPrice(distance * 0.8), // Usually cheaper than regular taxi
        schedule: 'Available 24/7'
      }
    ];
  }

  private static mapTransitType(googleType: string): 'bus' | 'train' | 'boat' | 'taxi' {
    switch (googleType.toLowerCase()) {
      case 'bus':
        return 'bus';
      case 'train':
      case 'subway':
      case 'tram':
        return 'train';
      case 'ferry':
        return 'boat';
      default:
        return 'bus';
    }
  }

  private static calculateDistance(origin: [number, number], destination: [number, number]): number {
    const [lat1, lng1] = origin;
    const [lat2, lng2] = destination;
    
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

  private static getTransitPrice(type: string): string {
    const prices: { [key: string]: string } = {
      'bus': '$2.50',
      'train': '$3.00',
      'subway': '$2.75',
      'tram': '$2.25',
      'ferry': '$5.00'
    };
    return prices[type.toLowerCase()] || '$2.50';
  }

  private static getTaxiPrice(distance: number): string {
    const baseFare = 3.50;
    const perKm = 2.50;
    const totalFare = baseFare + (distance / 1000) * perKm;
    return `$${totalFare.toFixed(2)}`;
  }
}
