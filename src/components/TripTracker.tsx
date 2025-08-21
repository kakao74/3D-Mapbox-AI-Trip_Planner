'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Location, TripPlan } from '@/types';

interface TripTrackerProps {
  tripPlan: TripPlan;
  currentLocation?: Location;
  onLocationUpdate?: (location: Location) => void;
  onTripComplete?: () => void;
}

interface TripProgress {
  currentWaypoint: number;
  completedWaypoints: number[];
  totalDistance: number;
  traveledDistance: number;
  estimatedTimeRemaining: number;
  isCompleted: boolean;
}

interface TripStats {
  totalDistance: number;
  totalDuration: number;
  waypointsVisited: number;
  waypointsRemaining: number;
  averageSpeed: number;
  fuelConsumption?: number;
  carbonFootprint?: number;
}

export default function TripTracker({
  tripPlan,
  currentLocation,
  onLocationUpdate,
  onTripComplete
}: TripTrackerProps) {
  const [progress, setProgress] = useState<TripProgress>({
    currentWaypoint: 0,
    completedWaypoints: [],
    totalDistance: 0,
    traveledDistance: 0,
    estimatedTimeRemaining: 0,
    isCompleted: false
  });

  const [stats, setStats] = useState<TripStats>({
    totalDistance: 0,
    totalDuration: 0,
    waypointsVisited: 0,
    waypointsRemaining: 0,
    averageSpeed: 0
  });

  const [isTracking, setIsTracking] = useState(false);
  const [trackingHistory, setTrackingHistory] = useState<Location[]>([]);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate initial trip statistics
  useEffect(() => {
    if (tripPlan.itinerary) {
      const totalDistance = tripPlan.itinerary.reduce((total, day) => {
        return total + day.activities.reduce((dayTotal, activity) => {
          return dayTotal + (activity.distance || 0);
        }, 0);
      }, 0);

      const totalDuration = tripPlan.itinerary.reduce((total, day) => {
        return total + day.activities.reduce((dayTotal, activity) => {
          return dayTotal + (activity.duration || 0);
        }, 0);
      }, 0);

      const waypointsCount = tripPlan.itinerary.reduce((total, day) => {
        return total + day.activities.length;
      }, 0);

      setStats({
        totalDistance,
        totalDuration,
        waypointsVisited: 0,
        waypointsRemaining: waypointsCount,
        averageSpeed: 0,
        fuelConsumption: totalDistance * 0.08, // Rough estimate: 8L/100km
        carbonFootprint: totalDistance * 0.2 // Rough estimate: 0.2kg CO2/km
      });

      setProgress(prev => ({
        ...prev,
        totalDistance,
        estimatedTimeRemaining: totalDuration
      }));
    }
  }, [tripPlan]);

  // Start trip tracking
  const startTracking = () => {
    setIsTracking(true);
    setStartTime(new Date());
    setLastUpdateTime(new Date());
    setTrackingHistory([]);

    // Simulate location updates every 5 seconds
    intervalRef.current = setInterval(() => {
      updateLocation();
    }, 5000);
  };

  // Stop trip tracking
  const stopTracking = () => {
    setIsTracking(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Update current location (simulated for demo)
  const updateLocation = () => {
    if (!tripPlan.itinerary || !isTracking) return;

    // Simulate movement along the route
    const currentTime = new Date();
    const timeDiff = (currentTime.getTime() - (lastUpdateTime?.getTime() || currentTime.getTime())) / 1000;
    
    // Calculate new position based on time and speed
    const speed = 50; // km/h average speed
    const distanceTraveled = (speed * timeDiff) / 3600; // Convert to km

    // Update progress
    setProgress(prev => {
      const newTraveledDistance = Math.min(prev.traveledDistance + distanceTraveled, prev.totalDistance);
      const progressPercentage = newTraveledDistance / prev.totalDistance;
      
      // Determine current waypoint based on progress
      const totalWaypoints = tripPlan.itinerary?.reduce((total, day) => total + day.activities.length, 0) || 0;
      const currentWaypoint = Math.floor(progressPercentage * totalWaypoints);
      
      // Check if waypoint is completed
      const completedWaypoints = [];
      for (let i = 0; i < currentWaypoint; i++) {
        completedWaypoints.push(i);
      }

      const isCompleted = newTraveledDistance >= prev.totalDistance;

      return {
        ...prev,
        traveledDistance: newTraveledDistance,
        currentWaypoint,
        completedWaypoints,
        estimatedTimeRemaining: isCompleted ? 0 : (prev.totalDistance - newTraveledDistance) / speed * 3600,
        isCompleted
      };
    });

    setLastUpdateTime(currentTime);
    setStats(prev => ({
      ...prev,
      waypointsVisited: progress.currentWaypoint,
      waypointsRemaining: Math.max(0, (tripPlan.itinerary?.reduce((total, day) => total + day.activities.length, 0) || 0) - progress.currentWaypoint),
      averageSpeed: speed
    }));

    // Simulate location update
    if (onLocationUpdate) {
      const simulatedLocation: Location = {
        name: `Current Location`,
        address: `Traveling to ${tripPlan.destination}`,
        coordinates: [-74.006 + (Math.random() - 0.5) * 0.01, 40.7128 + (Math.random() - 0.5) * 0.01],
        type: 'current'
      };
      onLocationUpdate(simulatedLocation);
      setTrackingHistory(prev => [...prev, simulatedLocation]);
    }

    // Check if trip is completed
    if (progress.isCompleted) {
      stopTracking();
      onTripComplete?.();
    }
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatDistance = (km: number): string => {
    return `${km.toFixed(1)} km`;
  };

  const getProgressPercentage = (): number => {
    if (progress.totalDistance === 0) return 0;
    return (progress.traveledDistance / progress.totalDistance) * 100;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">Trip Tracker</h3>
        <div className="flex space-x-2">
          {!isTracking ? (
            <button
              onClick={startTracking}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Start Trip
            </button>
          ) : (
            <button
              onClick={stopTracking}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Stop Trip
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{getProgressPercentage().toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${getProgressPercentage()}%` }}
          ></div>
        </div>
      </div>

      {/* Trip Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{formatDistance(progress.traveledDistance)}</div>
          <div className="text-xs text-gray-600">Traveled</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{formatDistance(progress.totalDistance)}</div>
          <div className="text-xs text-gray-600">Total Distance</div>
        </div>
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">{formatTime(progress.estimatedTimeRemaining)}</div>
          <div className="text-xs text-gray-600">ETA</div>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">{stats.waypointsVisited}/{stats.waypointsVisited + stats.waypointsRemaining}</div>
          <div className="text-xs text-gray-600">Waypoints</div>
        </div>
      </div>

      {/* Current Status */}
      <div className="mb-6">
        <h4 className="font-semibold text-gray-800 mb-3">Current Status</h4>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Current Waypoint</p>
              <p className="font-medium">
                {tripPlan.itinerary?.[0]?.activities[progress.currentWaypoint]?.name || 'Starting point'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Average Speed</p>
              <p className="font-medium">{stats.averageSpeed} km/h</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trip Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="font-semibold text-gray-800 mb-3">Trip Details</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Title:</span>
              <span className="font-medium">{tripPlan.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-medium">{tripPlan.totalDuration} minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Travel Style:</span>
              <span className="font-medium">{tripPlan.travelStyle.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Travel Mode:</span>
              <span className="font-medium">{tripPlan.travelMode.name}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-gray-800 mb-3">Environmental Impact</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Fuel Consumption:</span>
              <span className="font-medium">{stats.fuelConsumption?.toFixed(1)} L</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Carbon Footprint:</span>
              <span className="font-medium">{stats.carbonFootprint?.toFixed(1)} kg CO2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tracking Time:</span>
              <span className="font-medium">
                {startTime ? formatTime((Date.now() - startTime.getTime()) / 1000) : '0h 0m'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tracking History */}
      {trackingHistory.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold text-gray-800 mb-3">Recent Locations</h4>
          <div className="max-h-32 overflow-y-auto space-y-2">
            {trackingHistory.slice(-5).map((location, index) => (
              <div key={index} className="flex items-center space-x-3 text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">{location.name}</span>
                <span className="text-gray-400">
                  {location.coordinates[0].toFixed(4)}, {location.coordinates[1].toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
