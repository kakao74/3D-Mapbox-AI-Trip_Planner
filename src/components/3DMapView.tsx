'use client';

import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Location, ParkingSpot, TransitOption, RouteData } from '@/types';

// Set Mapbox access token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface MapViewProps {
  startLocation?: Location;
  targetLocation?: Location;
  waypoints?: Location[];
  parkingSpots?: ParkingSpot[];
  transitOptions?: TransitOption[];
  onLocationSelect?: (location: Location) => void;
  onRouteUpdate?: (route: RouteData) => void;
  show3D?: boolean;
  showWeather?: boolean;
  showTraffic?: boolean;
}

interface WeatherData {
  temperature: number;
  condition: string;
  icon: string;
}

export default function MapView({
  startLocation,
  targetLocation,
  waypoints = [],
  parkingSpots = [],
  transitOptions = [],
  onLocationSelect,
  onRouteUpdate,
  show3D = true,
  showWeather = true,
  showTraffic = false
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [currentRoute, setCurrentRoute] = useState<RouteData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mapStyle, setMapStyle] = useState<'satellite' | 'streets' | 'dark'>('streets');

  useEffect(() => {
    if (!mapContainer.current) return;

    // Initialize map
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: `mapbox://styles/mapbox/${mapStyle}-v12`,
      center: [-74.006, 40.7128], // Default to NYC
      zoom: 12,
      pitch: show3D ? 45 : 0,
      bearing: 0,
      antialias: true
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    
    // Add fullscreen control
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

    // Add 3D building layer
    if (show3D) {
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
    }

    // Add weather layer if enabled
    if (showWeather) {
      map.current.on('load', () => {
        if (map.current) {
          map.current.addSource('weather', {
            'type': 'raster',
            'tiles': [
              'https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=YOUR_OPENWEATHER_API_KEY'
            ],
            'tileSize': 256
          });

          map.current.addLayer({
            'id': 'weather-layer',
            'type': 'raster',
            'source': 'weather',
            'paint': {
              'raster-opacity': 0.3
            }
          });
        }
      });
    }

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, [mapStyle, show3D, showWeather]);

  // Update map when locations change
  useEffect(() => {
    if (!map.current || !startLocation && !targetLocation) return;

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

    // Add waypoint markers
    waypoints.forEach((waypoint, index) => {
      if (map.current) {
        const waypointMarker = new mapboxgl.Marker({
          color: '#0066ff',
          scale: 0.8
        })
          .setLngLat(waypoint.coordinates)
          .setPopup(
            new mapboxgl.Popup({ offset: 25 })
              .setHTML(`
                <div class="p-2">
                  <h3 class="font-bold text-blue-600">Waypoint ${index + 1}</h3>
                  <p class="text-sm">${waypoint.name}</p>
                  <p class="text-xs text-gray-500">${waypoint.address}</p>
                </div>
              `)
          )
          .addTo(map.current);
      }
    });

    // Add parking spot markers
    parkingSpots.forEach((spot) => {
      if (map.current) {
        const parkingMarker = new mapboxgl.Marker({
          color: '#ffaa00',
          scale: 0.6
        })
          .setLngLat(spot.coordinates)
          .setPopup(
            new mapboxgl.Popup({ offset: 25 })
              .setHTML(`
                <div class="p-2">
                  <h3 class="font-bold text-orange-600">Parking</h3>
                  <p class="text-sm">${spot.name}</p>
                  <p class="text-xs text-gray-500">${spot.address}</p>
                  <p class="text-xs text-gray-500">${spot.distance}m away</p>
                  <p class="text-xs text-gray-500">${spot.price || 'Free'}</p>
                </div>
              `)
          )
          .addTo(map.current);
      }
    });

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
  }, [startLocation, targetLocation, waypoints, parkingSpots]);

  // Calculate and display route
  useEffect(() => {
    if (!map.current || !startLocation || !targetLocation) return;

    setIsLoading(true);

    const calculateRoute = async () => {
      try {
        const coordinates = [startLocation.coordinates, ...waypoints.map(w => w.coordinates), targetLocation.coordinates];
        const profile = 'mapbox/driving'; // or 'mapbox/walking', 'mapbox/cycling'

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

  // Get weather data
  useEffect(() => {
    if (!showWeather || !targetLocation) return;

    const getWeather = async () => {
      try {
        const [lng, lat] = targetLocation.coordinates;
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=YOUR_OPENWEATHER_API_KEY&units=metric`
        );
        const data = await response.json();
        
        setWeatherData({
          temperature: Math.round(data.main.temp),
          condition: data.weather[0].main,
          icon: data.weather[0].icon
        });
      } catch (error) {
        console.error('Error fetching weather:', error);
      }
    };

    getWeather();
  }, [targetLocation, showWeather]);

  const toggleMapStyle = () => {
    const styles = ['streets', 'satellite', 'dark'];
    const currentIndex = styles.indexOf(mapStyle);
    const nextIndex = (currentIndex + 1) % styles.length;
    const newStyle = styles[nextIndex] as 'satellite' | 'streets' | 'dark';
    
    setMapStyle(newStyle);
    if (map.current) {
      map.current.setStyle(`mapbox://styles/mapbox/${newStyle}-v12`);
    }
  };

  const toggle3D = () => {
    if (map.current) {
      const currentPitch = map.current.getPitch();
      map.current.easeTo({
        pitch: currentPitch > 0 ? 0 : 45,
        duration: 1000
      });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[500px]">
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

      {/* Controls Panel */}
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 space-y-2">
        <button
          onClick={toggleMapStyle}
          className="w-full px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          {mapStyle === 'streets' ? 'Satellite' : mapStyle === 'satellite' ? 'Dark' : 'Streets'}
        </button>
        
        <button
          onClick={toggle3D}
          className="w-full px-3 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
        >
          Toggle 3D
        </button>
      </div>

      {/* Weather Widget */}
      {weatherData && showWeather && (
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3">
          <div className="flex items-center space-x-2">
            <img 
              src={`http://openweathermap.org/img/wn/${weatherData.icon}.png`}
              alt={weatherData.condition}
              className="w-8 h-8"
            />
            <div>
              <p className="text-sm font-medium">{weatherData.temperature}°C</p>
              <p className="text-xs text-gray-500">{weatherData.condition}</p>
            </div>
          </div>
        </div>
      )}

      {/* Route Info */}
      {currentRoute && (
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 max-w-xs">
          <h3 className="font-bold text-gray-800 mb-2">Route Information</h3>
          <div className="space-y-1 text-sm">
            <p><span className="font-medium">Distance:</span> {(currentRoute.distance / 1000).toFixed(1)} km</p>
            <p><span className="font-medium">Duration:</span> {Math.round(currentRoute.duration / 60)} min</p>
            {currentRoute.weight && (
              <p><span className="font-medium">Traffic:</span> {currentRoute.weight > 1000 ? 'Heavy' : 'Normal'}</p>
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
            <span>Parking</span>
          </div>
        </div>
      </div>
    </div>
  );
}
