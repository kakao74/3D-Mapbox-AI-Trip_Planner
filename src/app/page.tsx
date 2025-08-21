'use client';

import React, { useState } from 'react';
import EnhancedTripPlanningForm from '@/components/EnhancedTripPlanningForm';
import ItineraryDisplay from '@/components/ItineraryDisplay';
import EnhancedMapWithTracking from '@/components/EnhancedMapWithTracking';
import { TripFormData, TripPlan, Location } from '@/types';
import { TripPlannerService } from '@/services/trip-planner';
import { exportToPDF, exportToHTML } from '@/utils/export';

// Check if we're in demo mode (client-side check)
const isDemoMode = !process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

export default function Home() {
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startLocation, setStartLocation] = useState<Location | undefined>();
  const [targetLocation, setTargetLocation] = useState<Location | undefined>();
  const [waypoints, setWaypoints] = useState<Location[]>([]);
  const [currentRoute, setCurrentRoute] = useState<RouteData | null>(null);

  const handleFormSubmit = async (formData: TripFormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const plan = await TripPlannerService.createTripPlan(formData);
      setTripPlan(plan);
      
      // Set locations for map display
      if (formData.startLocation) {
        setStartLocation(formData.startLocation);
      }
      if (formData.destination) {
        setTargetLocation(formData.destination);
      }
      if (formData.waypoints) {
        setWaypoints(formData.waypoints);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!tripPlan) return;
    try {
      await exportToPDF(tripPlan);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  const handleExportHTML = () => {
    if (!tripPlan) return;
    try {
      exportToHTML(tripPlan);
    } catch (error) {
      console.error('Error exporting HTML:', error);
      alert('Failed to export HTML. Please try again.');
    }
  };

  const handleNewTrip = () => {
    setTripPlan(null);
    setError(null);
    setStartLocation(undefined);
    setTargetLocation(undefined);
    setWaypoints([]);
    setCurrentRoute(null);
  };

  const handleRouteUpdate = (route: RouteData) => {
    setCurrentRoute(route);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🗺️ AI Trip Planner
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Plan your perfect trip with AI-powered recommendations and interactive 3D maps. 
            Get personalized itineraries with real-time tracking and route optimization.
          </p>
          
          {/* Demo Mode Indicator */}
          {isDemoMode && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md mx-auto">
              <div className="flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-sm font-medium text-yellow-800">
                  Demo Mode - Using sample data
                </span>
              </div>
            </div>
          )}


        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  {error}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        {!tripPlan ? (
          <EnhancedTripPlanningForm onSubmit={handleFormSubmit} isLoading={isLoading} />
        ) : (
          <div className="space-y-6">
            {/* Back Button */}
            <div className="max-w-4xl mx-auto">
              <button
                onClick={handleNewTrip}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Plan Another Trip
              </button>
            </div>

            {/* Trip Plan with Map */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Itinerary */}
              <div>
                <ItineraryDisplay
                  tripPlan={tripPlan}
                  onExportPDF={handleExportPDF}
                  onExportHTML={handleExportHTML}
                />
              </div>

              {/* Right Column - Map */}
              <div className="h-[600px] lg:h-[800px]">
                <EnhancedMapWithTracking
                  tripPlan={tripPlan}
                  startLocation={startLocation}
                  targetLocation={targetLocation}
                  waypoints={waypoints}
                  onRouteUpdate={handleRouteUpdate}
                  show3D={true}
                  showWeather={true}
                  showTraffic={false}
                  showPOI={false}
                />
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        {!tripPlan && (
          <div className="mt-12 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-white rounded-lg shadow-lg">
                <div className="text-3xl mb-3">🗺️</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  3D Interactive Maps
                </h3>
                <p className="text-sm text-gray-600">
                  Explore destinations in stunning 3D with real-time route visualization and tracking.
                </p>
              </div>

              <div className="text-center p-4 bg-white rounded-lg shadow-lg">
                <div className="text-3xl mb-3">🤖</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  AI-Powered Planning
                </h3>
                <p className="text-sm text-gray-600">
                  Get personalized itineraries and travel tips generated by AI.
                </p>
              </div>

              <div className="text-center p-4 bg-white rounded-lg shadow-lg">
                <div className="text-3xl mb-3">📊</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Real-time Tracking
                </h3>
                <p className="text-sm text-gray-600">
                  Track your trip progress with live statistics and environmental impact.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>
            Powered by Mapbox and OpenAI. Your privacy and data security are our top priorities.
          </p>
        </footer>
      </div>
    </div>
  );
}
