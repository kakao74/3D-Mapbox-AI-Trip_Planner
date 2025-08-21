import { ParkingSpot, TransitOption } from '@/types';

export class OpenAIClientService {
  static async generateParkingTips(
    locationName: string,
    parkingSpots: ParkingSpot[]
  ): Promise<string> {
    try {
      const response = await fetch('/api/openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'parking-tips',
          data: { locationName, parkingSpots }
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate parking tips');
      }

      const { result } = await response.json();
      return result;
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      return this.getFallbackParkingTips(parkingSpots);
    }
  }

  static async generateTransitTips(
    locationName: string,
    transitOptions: TransitOption[]
  ): Promise<string> {
    try {
      const response = await fetch('/api/openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'transit-tips',
          data: { locationName, transitOptions }
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate transit tips');
      }

      const { result } = await response.json();
      return result;
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      return this.getFallbackTransitTips(transitOptions);
    }
  }

  static async generateItinerarySummary(
    tripPlan: any,
    travelMode: string
  ): Promise<string> {
    try {
      const response = await fetch('/api/openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'itinerary-summary',
          data: { tripPlan, travelMode }
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate itinerary summary');
      }

      const { result } = await response.json();
      return result;
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      return 'Get ready for an exciting journey with carefully planned stops and travel options!';
    }
  }

  private static getFallbackParkingTips(parkingSpots: ParkingSpot[]): string {
    const closest = parkingSpots.sort((a, b) => a.distance - b.distance)[0];
    return `💡 Parking Tip: The closest option is ${closest.name} (${closest.distance}m away). ${closest.price === 'Free' ? 'Great news - it\'s free!' : `Cost: ${closest.price}`}. Consider arriving early for better availability.`;
  }

  private static getFallbackTransitTips(transitOptions: TransitOption[]): string {
    const fastest = transitOptions.sort((a, b) => a.duration - b.duration)[0];
    return `🚌 Transit Tip: The fastest option is ${fastest.name} (${fastest.duration}min). Cost: ${fastest.price}. ${fastest.schedule ? `Schedule: ${fastest.schedule}` : 'Available 24/7'}. Consider downloading a transit app for real-time updates.`;
  }
}
