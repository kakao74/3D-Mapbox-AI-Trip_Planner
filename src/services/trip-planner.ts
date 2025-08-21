import { TripPlan, TripFormData, ItineraryStop, Location } from '@/types';
import { TRAVEL_STYLES, TRAVEL_MODES } from '@/data/constants';
import { MapboxService } from './mapbox';
import { GoogleDirectionsService } from './google-directions';
import { OpenAIClientService } from './openai-client';
import { createDemoTripPlan } from './demo-data';

export class TripPlannerService {
  static async createTripPlan(formData: TripFormData): Promise<TripPlan> {
    try {
      // Check if we have API keys for real data
      const hasMapboxKey = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
      const hasOpenAIKey = process.env.OPENAI_API_KEY;
      const hasGoogleKey = process.env.GOOGLE_MAPS_API_KEY;

      // If we don't have all required API keys, use demo data
      if (!hasMapboxKey || !hasOpenAIKey || !hasGoogleKey) {
        console.log('Using demo data - API keys not configured');
        return createDemoTripPlan(formData.destination, formData.travelStyle, formData.travelMode);
      }

      // Step 1: Geocode the destination
      const locations = await MapboxService.geocode(formData.destination);
      if (locations.length === 0) {
        throw new Error('Could not find the specified destination');
      }

      const destinationLocation = locations[0];
      
      // Step 2: Generate sample stops based on travel style and interests
      const stops = await this.generateSampleStops(
        destinationLocation,
        formData.travelStyle,
        formData.interests,
        formData.duration
      );

      // Step 3: Enrich stops with travel information based on travel mode
      const enrichedStops = await this.enrichStopsWithTravelInfo(
        stops,
        formData.travelMode
      );

      // Step 4: Calculate total duration and distance
      const totalDuration = enrichedStops.reduce((sum, stop) => sum + stop.duration, 0);
      const totalDistance = this.calculateTotalDistance(enrichedStops);

      // Step 5: Generate trip summary
      const summary = await OpenAIClientService.generateItinerarySummary(
        { title: formData.destination, totalDuration, stops: enrichedStops },
        formData.travelMode
      );

      // Step 6: Create the trip plan
      const tripPlan: TripPlan = {
        id: `trip-${Date.now()}`,
        title: `${formData.destination} Adventure`,
        description: summary,
        travelStyle: TRAVEL_STYLES.find(s => s.id === formData.travelStyle)!,
        travelMode: TRAVEL_MODES.find(m => m.id === formData.travelMode as any)!,
        itinerary: [
          {
            day: 1,
            activities: enrichedStops.map(stop => ({
              name: stop.location.name,
              location: stop.location.address,
              duration: stop.duration,
              distance: 0.8, // Demo distance
              description: stop.travelTips || 'Explore this amazing location!'
            }))
          }
        ],
        stops: enrichedStops,
        totalDuration,
        totalDistance,
        createdAt: new Date()
      };

      return tripPlan;
    } catch (error) {
      console.error('Error creating trip plan:', error);
      
      // Fallback to demo data if API calls fail
      console.log('Falling back to demo data due to API error');
      return createDemoTripPlan(formData.destination, formData.travelStyle, formData.travelMode);
    }
  }

  private static async generateSampleStops(
    destination: Location,
    travelStyle: string,
    interests: string[],
    duration: number
  ): Promise<ItineraryStop[]> {
    // Generate sample locations based on travel style and interests
    const sampleLocations = this.getSampleLocations(destination, travelStyle, interests, duration);
    
    const stops: ItineraryStop[] = [];
    
    for (let i = 0; i < sampleLocations.length; i++) {
      const location = sampleLocations[i];
      const stop: ItineraryStop = {
        id: `stop-${i + 1}`,
        location,
        order: i + 1,
        duration: this.getRandomDuration(60, 180), // 1-3 hours
      };
      stops.push(stop);
    }

    return stops;
  }

  private static async enrichStopsWithTravelInfo(
    stops: ItineraryStop[],
    travelMode: string
  ): Promise<ItineraryStop[]> {
    const enrichedStops = [...stops];

    for (let i = 0; i < enrichedStops.length; i++) {
      const stop = enrichedStops[i];
      
      try {
        if (travelMode === 'with-car') {
          // Get parking spots for car travel
          const parkingSpots = await MapboxService.searchNearbyParking(stop.location.coordinates);
          stop.parkingSpots = parkingSpots;

          // Generate parking tips
          if (parkingSpots.length > 0) {
            stop.travelTips = await OpenAIClientService.generateParkingTips(
              stop.location.name,
              parkingSpots
            );
          }
        } else if (travelMode === 'without-car') {
          // Get transit options for public transport
          if (i > 0) {
            const previousStop = enrichedStops[i - 1];
            const transitOptions = await GoogleDirectionsService.getTransitDirections(
              previousStop.location.coordinates,
              stop.location.coordinates
            );
            stop.transitOptions = transitOptions;

            // Generate transit tips
            if (transitOptions.length > 0) {
              stop.travelTips = await OpenAIClientService.generateTransitTips(
                stop.location.name,
                transitOptions
              );
            }
          }
        }
      } catch (error) {
        console.error(`Error enriching stop ${i + 1}:`, error);
        // Continue with other stops even if one fails
      }
    }

    return enrichedStops;
  }

  private static getSampleLocations(
    destination: Location,
    travelStyle: string,
    interests: string[],
    duration: number
  ): Location[] {
    // This is a simplified version - in a real app, you'd use a more sophisticated
    // algorithm to find relevant places based on the destination, style, and interests
    
    const baseLocations: Location[] = [
      {
        id: '1',
        name: 'City Center',
        address: 'Downtown Area',
        coordinates: destination.coordinates,
        category: 'attraction'
      },
      {
        id: '2',
        name: 'Local Museum',
        address: 'Cultural District',
        coordinates: [destination.coordinates[0] + 0.01, destination.coordinates[1] + 0.01] as [number, number],
        category: 'museum'
      },
      {
        id: '3',
        name: 'Historic Landmark',
        address: 'Old Town',
        coordinates: [destination.coordinates[0] - 0.01, destination.coordinates[1] - 0.01] as [number, number],
        category: 'historic'
      },
      {
        id: '4',
        name: 'Local Restaurant',
        address: 'Food District',
        coordinates: [destination.coordinates[0] + 0.02, destination.coordinates[1] - 0.02] as [number, number],
        category: 'restaurant'
      },
      {
        id: '5',
        name: 'Shopping Center',
        address: 'Retail District',
        coordinates: [destination.coordinates[0] - 0.02, destination.coordinates[1] + 0.02] as [number, number],
        category: 'shopping'
      }
    ];

    // Adjust locations based on travel style
    let selectedLocations = baseLocations;
    
    if (travelStyle === 'adventure') {
      selectedLocations = selectedLocations.filter(loc => 
        ['park', 'outdoor', 'adventure'].includes(loc.category || '')
      );
    } else if (travelStyle === 'cultural') {
      selectedLocations = selectedLocations.filter(loc => 
        ['museum', 'historic', 'cultural'].includes(loc.category || '')
      );
    } else if (travelStyle === 'foodie') {
      selectedLocations = selectedLocations.filter(loc => 
        ['restaurant', 'cafe', 'market'].includes(loc.category || '')
      );
    }

    // Limit based on duration (roughly 2-3 stops per day)
    const maxStops = Math.min(duration * 2 + 1, selectedLocations.length);
    return selectedLocations.slice(0, maxStops);
  }

  private static getRandomDuration(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private static calculateTotalDistance(stops: ItineraryStop[]): number {
    if (stops.length < 2) return 0;
    
    let totalDistance = 0;
    for (let i = 1; i < stops.length; i++) {
      const prev = stops[i - 1].location.coordinates;
      const curr = stops[i].location.coordinates;
      totalDistance += this.calculateDistance(prev, curr);
    }
    
    return totalDistance / 1000; // Convert to kilometers
  }

  private static calculateDistance(coord1: [number, number], coord2: [number, number]): number {
    const [lng1, lat1] = coord1;
    const [lng2, lat2] = coord2;
    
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
}
