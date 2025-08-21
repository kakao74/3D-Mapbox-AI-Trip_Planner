'use client';

import React from 'react';
import { TripPlan, ItineraryStop } from '@/types';
import { MapPin, Clock, Car, Bus, Train, Ship } from 'lucide-react';

interface ItineraryDisplayProps {
  tripPlan: TripPlan;
  onExportPDF?: () => void;
  onExportHTML?: () => void;
}

export default function ItineraryDisplay({ tripPlan, onExportPDF, onExportHTML }: ItineraryDisplayProps) {
  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'bus':
        return <Bus className="w-4 h-4" />;
      case 'train':
        return <Train className="w-4 h-4" />;
      case 'boat':
        return <Ship className="w-4 h-4" />;
      case 'taxi':
        return <Car className="w-4 h-4" />;
      default:
        return <Bus className="w-4 h-4" />;
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDistance = (meters: number) => {
    return meters >= 1000 ? `${(meters / 1000).toFixed(1)}km` : `${meters}m`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{tripPlan.title}</h1>
        <p className="text-gray-600 mb-4">{tripPlan.description}</p>
        
        <div className="flex justify-center items-center space-x-6 text-sm text-gray-500">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {formatDuration(tripPlan.totalDuration)}
          </div>
          <div className="flex items-center">
            <MapPin className="w-4 h-4 mr-1" />
            {tripPlan.stops.length} stops
          </div>
          <div className="flex items-center">
            {tripPlan.travelMode.id === 'with-car' ? (
              <Car className="w-4 h-4 mr-1" />
            ) : (
              <Bus className="w-4 h-4 mr-1" />
            )}
            {tripPlan.travelMode.name}
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex justify-center space-x-4 mt-6">
          <button
            onClick={onExportPDF}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Export PDF
          </button>
          <button
            onClick={onExportHTML}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Export HTML
          </button>
        </div>
      </div>

      {/* Itinerary Stops */}
      <div className="space-y-6">
        {tripPlan.stops.map((stop, index) => (
          <div key={stop.id} className="border border-gray-200 rounded-lg p-6">
            {/* Stop Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mr-3">
                  {index + 1}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{stop.location.name}</h3>
                  <p className="text-gray-600 text-sm">{stop.location.address}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Duration</div>
                <div className="font-medium">{formatDuration(stop.duration)}</div>
              </div>
            </div>

            {/* Travel Tips */}
            {stop.travelTips && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">💡 Travel Tips</h4>
                <p className="text-blue-700 text-sm">{stop.travelTips}</p>
              </div>
            )}

            {/* Parking Spots (for car travel) */}
            {tripPlan.travelMode.id === 'with-car' && stop.parkingSpots && stop.parkingSpots.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                  <Car className="w-4 h-4 mr-2" />
                  Nearby Parking
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {stop.parkingSpots.slice(0, 4).map((spot) => (
                    <div key={spot.id} className="p-3 border border-gray-200 rounded-lg">
                      <div className="font-medium text-sm">{spot.name}</div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>{formatDistance(spot.distance)} away</div>
                        <div className="flex justify-between">
                          <span className="capitalize">{spot.type}</span>
                          <span className="font-medium">{spot.price}</span>
                        </div>
                        <div className="text-xs text-gray-500">{spot.availability}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transit Options (for public transport) */}
            {tripPlan.travelMode.id === 'without-car' && stop.transitOptions && stop.transitOptions.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                  <Bus className="w-4 h-4 mr-2" />
                  Transit Options
                </h4>
                <div className="space-y-2">
                  {stop.transitOptions.slice(0, 3).map((option) => (
                    <div key={option.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center">
                        {getTransportIcon(option.type)}
                        <div className="ml-2">
                          <div className="font-medium text-sm">{option.name}</div>
                          {option.route && (
                            <div className="text-xs text-gray-600">{option.route}</div>
                          )}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-medium">{formatDuration(option.duration)}</div>
                        <div className="text-gray-600">{option.price}</div>
                        {option.schedule && (
                          <div className="text-xs text-gray-500">{option.schedule}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-8 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Trip Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-gray-600">Total Duration</div>
            <div className="font-medium">{formatDuration(tripPlan.totalDuration)}</div>
          </div>
          <div>
            <div className="text-gray-600">Total Distance</div>
            <div className="font-medium">{tripPlan.totalDistance.toFixed(1)} km</div>
          </div>
          <div>
            <div className="text-gray-600">Travel Mode</div>
            <div className="font-medium">{tripPlan.travelMode.name}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
