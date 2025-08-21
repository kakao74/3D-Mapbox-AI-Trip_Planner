import { TripPlan, ItineraryStop, Location, ParkingSpot, TransitOption } from '@/types';
import { TRAVEL_STYLES, TRAVEL_MODES } from '@/data/constants';

export const createDemoTripPlan = (destination: string, travelStyle: string, travelMode: string): TripPlan => {
  const demoStops: ItineraryStop[] = [
    {
      id: 'stop-1',
      location: {
        id: '1',
        name: `${destination} City Center`,
        address: 'Downtown Area, Main Street',
        coordinates: [-74.006, 40.7128] as [number, number],
        category: 'attraction'
      },
      order: 1,
      duration: 120,
      travelTips: '💡 Perfect starting point! The city center is easily accessible and offers great photo opportunities. Consider visiting early morning to avoid crowds.',
      ...(travelMode === 'with-car' && {
        parkingSpots: [
          {
            id: 'parking-1',
            name: 'Central Parking Garage',
            address: '123 Main St',
            coordinates: [-74.0065, 40.713] as [number, number],
            distance: 150,
            type: 'garage',
            price: '$5/hour',
            availability: 'Available'
          },
          {
            id: 'parking-2',
            name: 'Street Parking',
            address: 'Main St & 5th Ave',
            coordinates: [-74.0055, 40.7125] as [number, number],
            distance: 200,
            type: 'street',
            price: '$2/hour',
            availability: 'Limited'
          }
        ]
      }),
      ...(travelMode === 'without-car' && {
        transitOptions: [
          {
            id: 'transit-1',
            type: 'bus',
            name: 'City Bus Line 1',
            route: 'Downtown Express',
            duration: 15,
            distance: 800,
            price: '$2.50',
            schedule: 'Every 10 minutes'
          },
          {
            id: 'transit-2',
            type: 'train',
            name: 'Metro Line A',
            route: 'Central Station',
            duration: 8,
            distance: 600,
            price: '$3.00',
            schedule: 'Every 5 minutes'
          }
        ]
      })
    },
    {
      id: 'stop-2',
      location: {
        id: '2',
        name: `${destination} Museum of Art`,
        address: 'Cultural District, Museum Row',
        coordinates: [-74.007, 40.7135] as [number, number],
        category: 'museum'
      },
      order: 2,
      duration: 180,
      travelTips: '🎨 Don\'t miss the special exhibitions on the 3rd floor! Free admission on the first Sunday of each month. Photography is allowed in most galleries.',
      ...(travelMode === 'with-car' && {
        parkingSpots: [
          {
            id: 'parking-3',
            name: 'Museum Parking Lot',
            address: '456 Art Ave',
            coordinates: [-74.0075, 40.714] as [number, number],
            distance: 100,
            type: 'lot',
            price: 'Free with museum ticket',
            availability: 'Available'
          }
        ]
      }),
      ...(travelMode === 'without-car' && {
        transitOptions: [
          {
            id: 'transit-3',
            type: 'bus',
            name: 'Cultural Bus Line',
            route: 'Museum District',
            duration: 12,
            distance: 500,
            price: '$2.50',
            schedule: 'Every 15 minutes'
          }
        ]
      })
    },
    {
      id: 'stop-3',
      location: {
        id: '3',
        name: `${destination} Historic District`,
        address: 'Old Town, Heritage Square',
        coordinates: [-74.005, 40.712] as [number, number],
        category: 'historic'
      },
      order: 3,
      duration: 90,
      travelTips: '🏛️ Take a guided walking tour to learn about the fascinating history! The best photo spots are at sunset. Many buildings have interesting architectural details.',
      ...(travelMode === 'with-car' && {
        parkingSpots: [
          {
            id: 'parking-4',
            name: 'Historic District Garage',
            address: '789 Heritage Blvd',
            coordinates: [-74.0055, 40.7125] as [number, number],
            distance: 120,
            type: 'garage',
            price: '$4/hour',
            availability: 'Available'
          }
        ]
      }),
      ...(travelMode === 'without-car' && {
        transitOptions: [
          {
            id: 'transit-4',
            type: 'train',
            name: 'Heritage Line',
            route: 'Old Town Station',
            duration: 10,
            distance: 400,
            price: '$2.75',
            schedule: 'Every 12 minutes'
          }
        ]
      })
    }
  ];

  return {
    id: `demo-trip-${Date.now()}`,
    title: `${destination} Adventure`,
    description: `Experience the best of ${destination} with this carefully curated itinerary! From the bustling city center to historic landmarks, this trip offers a perfect blend of culture, history, and local flavor. Whether you're exploring by car with convenient parking options or using the excellent public transport system, you'll discover the heart and soul of this amazing destination.`,
    travelStyle: TRAVEL_STYLES.find(s => s.id === travelStyle) || TRAVEL_STYLES[0],
    travelMode: TRAVEL_MODES.find(m => m.id === travelMode as any) || TRAVEL_MODES[0],
    itinerary: [
      {
        day: 1,
        activities: demoStops.map(stop => ({
          name: stop.location.name,
          location: stop.location.address,
          duration: stop.duration,
          distance: 0.8, // Demo distance
          description: stop.travelTips || 'Explore this amazing location!'
        }))
      }
    ],
    stops: demoStops,
    totalDuration: demoStops.reduce((sum, stop) => sum + stop.duration, 0),
    totalDistance: 2.5,
    createdAt: new Date()
  };
};
