'use client';

import React, { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Location, TripPlan, RouteData } from '@/types';
import TripTracker from './TripTracker';

// Set Mapbox access token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface EnhancedMapWithTrackingProps {
  tripPlan: TripPlan | null;
  startLocation?: Location;
  targetLocation?: Location;
  waypoints?: Location[];
  onLocationSelect?: (location: Location) => void;
  onRouteUpdate?: (route: RouteData) => void;
  show3D?: boolean;
  showWeather?: boolean;
  showTraffic?: boolean;
  showPOI?: boolean;
}

interface TripTrackingData {
  currentLocation?: Location;
  trackingPath: Location[];
  completedWaypoints: number[];
  isTracking: boolean;
}

export default function EnhancedMapWithTracking({
  tripPlan,
  startLocation,
  targetLocation,
  waypoints = [],
  onLocationSelect,
  onRouteUpdate,
  show3D = true,
  showWeather = true,
  showTraffic = false,
  showPOI = false
}: EnhancedMapWithTrackingProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [currentRoute, setCurrentRoute] = useState<RouteData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mapStyle, setMapStyle] = useState<'satellite' | 'streets' | 'dark' | 'light' | 'outdoors' | 'navigation'>('streets');
  const [layers, setLayers] = useState({
    '3d': show3D,
    traffic: showTraffic,
    poi: showPOI,
    weather: showWeather
  });
  const [trackingData, setTrackingData] = useState<TripTrackingData>({
    trackingPath: [],
    completedWaypoints: [],
    isTracking: false
  });
  const [showTripTracker, setShowTripTracker] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: `mapbox://styles/mapbox/${mapStyle}-v12`,
      center: [-74.006, 40.7128], // Default to NYC
      zoom: 12,
      pitch: layers['3d'] ? 45 : 0,
      bearing: 0,
      antialias: true,
      preserveDrawingBuffer: true
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right');

    // Add geolocate control
    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true
      },
      trackUserLocation: true,
      showUserHeading: true
    });
    map.current.addControl(geolocate, 'top-left');

    // Add scale control
    map.current.addControl(new mapboxgl.ScaleControl({
      maxWidth: 80,
      unit: 'metric'
    }), 'bottom-left');

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  // Handle map style changes
  useEffect(() => {
    if (map.current) {
      map.current.setStyle(`mapbox://styles/mapbox/${mapStyle}-v12`);
    }
  }, [mapStyle]);

  // Add 3D layers
  useEffect(() => {
    if (!map.current || !layers['3d']) return;

    map.current.on('load', () => {
      if (map.current) {
        // Add 3D building layer
        map.current.addLayer({
          'id': '3d-buildings',
          'source': 'composite',
          'source-layer': 'building',
          'filter': ['==', 'extrude', 'true'],
          'type': 'fill-extrusion',
          'minzoom': 15,
          'paint': {
            'fill-extrusion-color': '#aaa',
            'fill-extrusion-height': [
              'interpolate',
              ['linear'],
              ['zoom'],
              15,
              0,
              15.05,
              ['get', 'height']
            ],
            'fill-extrusion-base': [
              'interpolate',
              ['linear'],
              ['zoom'],
              15,
              0,
              15.05,
              ['get', 'min_height']
            ],
            'fill-extrusion-opacity': 0.6
          }
        });

        // Add terrain
        map.current.addSource('mapbox-terrain', {
          'type': 'vector',
          'url': 'mapbox://mapbox.mapbox-terrain-v2'
        });

        map.current.addLayer({
          'id': 'terrain',
          'type': 'hillshade',
          'source': 'mapbox-terrain',
          'source-layer': 'hillshade',
          'paint': {
            'hillshade-shadow-color': '#000000',
            'hillshade-highlight-color': '#FFFFFF',
            'hillshade-accent-color': '#000000'
          }
        });
      }
    });
  }, [layers['3d']]);

  // Update markers and route
  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    const markers = document.querySelectorAll('.mapboxgl-marker');
    markers.forEach(marker => marker.remove());

    // Add start location marker
    if (startLocation && map.current) {
      const startMarker = new mapboxgl.Marker({
        color: '#00ff00',
        scale: 1.2
      })
        .setLngLat(startLocation.coordinates)
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div class="p-2">
                <h3 class="font-bold text-green-600">Start Location</h3>
                <p class="text-sm">${startLocation.name}</p>
                <p class="text-xs text-gray-500">${startLocation.address}</p>
              </div>
            `)
        )
        .addTo(map.current);
    }

    // Add target location marker
    if (targetLocation && map.current) {
      const targetMarker = new mapboxgl.Marker({
        color: '#ff0000',
        scale: 1.2
      })
        .setLngLat(targetLocation.coordinates)
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div class="p-2">
                <h3 class="font-bold text-red-600">Destination</h3>
                <p class="text-sm">${targetLocation.name}</p>
                <p class="text-xs text-gray-500">${targetLocation.address}</p>
              </div>
            `)
        )
        .addTo(map.current);
    }

    // Add waypoint markers with completion status
    waypoints.forEach((waypoint, index) => {
      if (map.current) {
        const isCompleted = trackingData.completedWaypoints.includes(index);
        const waypointMarker = new mapboxgl.Marker({
          color: isCompleted ? '#10b981' : '#0066ff',
          scale: isCompleted ? 1.0 : 0.8
        })
          .setLngLat(waypoint.coordinates)
          .setPopup(
            new mapboxgl.Popup({ offset: 25 })
              .setHTML(`
                <div class="p-2">
                  <h3 class="font-bold ${isCompleted ? 'text-green-600' : 'text-blue-600'}">Waypoint ${index + 1}</h3>
                  <p class="text-sm">${waypoint.name}</p>
                  <p class="text-xs text-gray-500">${waypoint.address}</p>
                  <p class="text-xs ${isCompleted ? 'text-green-600' : 'text-gray-500'}">
                    ${isCompleted ? '✓ Completed' : 'Pending'}
                  </p>
                </div>
              `)
          )
          .addTo(map.current);
      }
    });

    // Add current location marker if tracking
    if (trackingData.currentLocation && trackingData.isTracking && map.current) {
      const currentLocationMarker = new mapboxgl.Marker({
        color: '#f59e0b',
        scale: 1.5
      })
        .setLngLat(trackingData.currentLocation.coordinates)
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div class="p-2">
                <h3 class="font-bold text-orange-600">Current Location</h3>
                <p class="text-sm">${trackingData.currentLocation.name}</p>
                <p class="text-xs text-gray-500">${trackingData.currentLocation.address}</p>
                <p class="text-xs text-orange-600">Live tracking active</p>
              </div>
            `)
        )
        .addTo(map.current);
    }

    // Add tracking path
    if (trackingData.trackingPath.length > 1) {
      // Remove existing tracking path
      if (map.current.getLayer('tracking-path')) {
        map.current.removeLayer('tracking-path');
      }
      if (map.current.getSource('tracking-path')) {
        map.current.removeSource('tracking-path');
      }

      // Add new tracking path
      map.current.addSource('tracking-path', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: trackingData.trackingPath.map(loc => loc.coordinates)
          }
        }
      });

      map.current.addLayer({
        id: 'tracking-path',
        type: 'line',
        source: 'tracking-path',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#f59e0b',
          'line-width': 3,
          'line-opacity': 0.8
        }
      });
    }

    // Fit map to show all markers
    if (startLocation || targetLocation || waypoints.length > 0) {
      const bounds = new mapboxgl.LngLatBounds();
      
      if (startLocation) bounds.extend(startLocation.coordinates);
      if (targetLocation) bounds.extend(targetLocation.coordinates);
      waypoints.forEach(waypoint => bounds.extend(waypoint.coordinates));
      
      map.current.fitBounds(bounds, {
        padding: 50,
        duration: 1000
      });
    }
  }, [startLocation, targetLocation, waypoints, trackingData]);

  // Calculate and display route
  useEffect(() => {
    if (!map.current || !startLocation || !targetLocation) return;

    setIsLoading(true);

    const calculateRoute = async () => {
      try {
        const coordinates = [
          startLocation.coordinates,
          ...waypoints.map(w => w.coordinates),
          targetLocation.coordinates
        ];
        const profile = 'mapbox/driving';

        const query = coordinates
          .map(coord => coord.join(','))
          .join(';');

        const response = await fetch(
          `https://api.mapbox.com/directions/v5/${profile}/${query}?geometries=geojson&access_token=${mapboxgl.accessToken}`
        );

        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          setCurrentRoute(route);

          // Remove existing route layer
          if (map.current?.getLayer('route')) {
            map.current.removeLayer('route');
          }
          if (map.current?.getSource('route')) {
            map.current.removeSource('route');
          }

          // Add new route layer
          map.current?.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: route.geometry
            }
          });

          map.current?.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#3b82f6',
              'line-width': 4,
              'line-opacity': 0.8
            }
          });

          onRouteUpdate?.(route);
        }
      } catch (error) {
        console.error('Error calculating route:', error);
      } finally {
        setIsLoading(false);
      }
    };

    calculateRoute();
  }, [startLocation, targetLocation, waypoints, onRouteUpdate]);

  const handleLocationUpdate = (location: Location) => {
    setTrackingData(prev => ({
      ...prev,
      currentLocation: location,
      trackingPath: [...prev.trackingPath, location]
    }));
  };

  const handleTripComplete = () => {
    setTrackingData(prev => ({
      ...prev,
      isTracking: false
    }));
  };

  const handleStyleChange = (style: string) => {
    setMapStyle(style as 'satellite' | 'streets' | 'dark' | 'light' | 'outdoors' | 'navigation');
  };

  const handleLayerToggle = (layer: string, enabled: boolean) => {
    setLayers(prev => ({
      ...prev,
      [layer]: enabled
    }));
  };

  return (
    <div className="relative w-full h-full min-h-[600px]">
      {/* Map Container */}
      <div ref={mapContainer} className="w-full h-full rounded-lg" />
      
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
          <div className="bg-white p-4 rounded-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm">Calculating route...</p>
          </div>
        </div>
      )}

      {/* Trip Tracker Toggle */}
      {tripPlan && (
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={() => setShowTripTracker(!showTripTracker)}
            className="bg-white rounded-lg shadow-lg p-3 hover:bg-gray-50 transition-colors"
            title="Trip Tracker"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3" />
            </svg>
          </button>
        </div>
      )}

      {/* Trip Tracker Panel */}
      {showTripTracker && tripPlan && (
        <div className="absolute top-16 left-4 z-10 w-80 max-h-96 overflow-y-auto">
          <TripTracker
            tripPlan={tripPlan}
            currentLocation={trackingData.currentLocation}
            onLocationUpdate={handleLocationUpdate}
            onTripComplete={handleTripComplete}
          />
        </div>
      )}

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-lg p-3">
        <div className="space-y-2">
          <button
            onClick={() => handleStyleChange(mapStyle === 'streets' ? 'satellite' : 'streets')}
            className="w-full px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            {mapStyle === 'streets' ? 'Satellite' : 'Streets'}
          </button>
          
          <button
            onClick={() => handleLayerToggle('3d', !layers['3d'])}
            className={`w-full px-3 py-2 text-sm rounded transition-colors ${
              layers['3d'] 
                ? 'bg-green-600 text-white hover:bg-green-700' 
                : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
            }`}
          >
            3D View
          </button>

          <button
            onClick={() => handleLayerToggle('traffic', !layers.traffic)}
            className={`w-full px-3 py-2 text-sm rounded transition-colors ${
              layers.traffic 
                ? 'bg-orange-600 text-white hover:bg-orange-700' 
                : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
            }`}
          >
            Traffic
          </button>
        </div>
      </div>

      {/* Route Information */}
      {currentRoute && (
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 max-w-xs">
          <h3 className="font-bold text-gray-800 mb-2">Route Information</h3>
          <div className="space-y-1 text-sm">
            <p><span className="font-medium">Distance:</span> {(currentRoute.distance / 1000).toFixed(1)} km</p>
            <p><span className="font-medium">Duration:</span> {Math.round(currentRoute.duration / 60)} min</p>
            {trackingData.isTracking && (
              <p><span className="font-medium">Status:</span> <span className="text-green-600">Live tracking</span></p>
            )}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-3">
        <h3 className="font-bold text-gray-800 mb-2 text-sm">Legend</h3>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Start</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Destination</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Waypoints</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span>Current Location</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-600 rounded-full"></div>
            <span>Completed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
