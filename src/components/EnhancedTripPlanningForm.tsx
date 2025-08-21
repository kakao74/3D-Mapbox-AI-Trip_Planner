'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TRAVEL_STYLES, TRAVEL_MODES, INTERESTS } from '@/data/constants';
import { Location, TripFormData } from '@/types';
import LocationSelector from './LocationSelector';

const enhancedTripFormSchema = z.object({
  startLocation: z.object({
    id: z.string(),
    name: z.string(),
    address: z.string(),
    coordinates: z.tuple([z.number(), z.number()]),
    category: z.string().optional()
  }).optional(),
  destination: z.object({
    id: z.string(),
    name: z.string(),
    address: z.string(),
    coordinates: z.tuple([z.number(), z.number()]),
    category: z.string().optional()
  }),
  travelStyle: z.string().min(1, 'Travel style is required'),
  travelMode: z.string().min(1, 'Travel mode is required'),
  duration: z.number().min(1, 'Duration must be at least 1 day'),
  budget: z.number().min(1, 'Budget must be at least $1'),
  interests: z.array(z.string()).min(1, 'Select at least one interest'),
  waypoints: z.array(z.object({
    id: z.string(),
    name: z.string(),
    address: z.string(),
    coordinates: z.tuple([z.number(), z.number()]),
    category: z.string().optional()
  })).optional()
});

interface EnhancedTripPlanningFormProps {
  onSubmit: (data: TripFormData) => void;
  isLoading?: boolean;
}

export default function EnhancedTripPlanningForm({ onSubmit, isLoading = false }: EnhancedTripPlanningFormProps) {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [startLocation, setStartLocation] = useState<Location | undefined>();
  const [targetLocation, setTargetLocation] = useState<Location | undefined>();
  const [waypoints, setWaypoints] = useState<Location[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<TripFormData>({
    resolver: zodResolver(enhancedTripFormSchema),
    defaultValues: {
      startLocation: undefined,
      destination: undefined,
      travelStyle: '',
      travelMode: '',
      duration: 1,
      budget: 100,
      interests: [],
      waypoints: []
    }
  });

  const selectedTravelMode = watch('travelMode');

  // Update form values when locations change
  React.useEffect(() => {
    setValue('startLocation', startLocation);
  }, [startLocation, setValue]);

  React.useEffect(() => {
    setValue('destination', targetLocation);
  }, [targetLocation, setValue]);

  React.useEffect(() => {
    setValue('waypoints', waypoints);
  }, [waypoints, setValue]);

  React.useEffect(() => {
    setValue('interests', selectedInterests);
  }, [selectedInterests, setValue]);

  const handleInterestToggle = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleAddWaypoint = () => {
    // This would typically open a location selector modal
    // For now, we'll add a placeholder
    const newWaypoint: Location = {
      id: `waypoint-${waypoints.length + 1}`,
      name: `Waypoint ${waypoints.length + 1}`,
      address: 'To be selected',
      coordinates: [0, 0],
      category: 'waypoint'
    };
    setWaypoints([...waypoints, newWaypoint]);
  };

  const handleRemoveWaypoint = (index: number) => {
    setWaypoints(waypoints.filter((_, i) => i !== index));
  };

  const handleFormSubmit = (data: TripFormData) => {
    onSubmit({
      ...data,
      startLocation,
      destination: targetLocation,
      waypoints,
      interests: selectedInterests
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        Plan Your Perfect Trip
      </h2>
      
      <div className="space-y-6">
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Location Selection */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-800">Location Details</h3>
             
            <LocationSelector
              label="Start Location (Optional)"
              placeholder="Enter your starting point or use current location"
              value={startLocation}
              onChange={setStartLocation}
              onClear={() => setStartLocation(undefined)}
            />

            <LocationSelector
              label="Destination"
              placeholder="Where do you want to go?"
              value={targetLocation}
              onChange={setTargetLocation}
              onClear={() => setTargetLocation(undefined)}
            />

            {/* Waypoints */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Waypoints (Optional)
              </label>
              <div className="space-y-2">
                {waypoints.map((waypoint, index) => (
                  <div key={waypoint.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-600">{waypoint.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveWaypoint(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddWaypoint}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  + Add Waypoint
                </button>
              </div>
            </div>
          </div>

          {/* Travel Preferences */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-800">Travel Preferences</h3>
             
            <div>
              <label htmlFor="travelStyle" className="block text-sm font-medium text-gray-700 mb-2">
                Travel Style
              </label>
              <select
                {...register('travelStyle')}
                id="travelStyle"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">Select your travel style</option>
                {TRAVEL_STYLES.map((style) => (
                  <option key={style.id} value={style.id}>
                    {style.icon} {style.name} - {style.description}
                  </option>
                ))}
              </select>
              {errors.travelStyle && (
                <p className="mt-1 text-sm text-red-600">{errors.travelStyle.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="travelMode" className="block text-sm font-medium text-gray-700 mb-2">
                How you travel
              </label>
              <select
                {...register('travelMode')}
                id="travelMode"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">Select your travel mode</option>
                {TRAVEL_MODES.map((mode) => (
                  <option key={mode.id} value={mode.id}>
                    {mode.name === 'With car' ? '🚗' : '🚌'} {mode.name} - {mode.description}
                  </option>
                ))}
              </select>
              {errors.travelMode && (
                <p className="mt-1 text-sm text-red-600">{errors.travelMode.message}</p>
              )}
            </div>

            {/* Travel Mode Info */}
            {selectedTravelMode && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">
                  {selectedTravelMode === 'with-car' ? '🚗 Car Travel' : '🚌 Public Transport'}
                </h4>
                <p className="text-sm text-blue-700">
                  {selectedTravelMode === 'with-car' 
                    ? 'We\'ll suggest nearby parking spots for each destination and provide walking directions from parking to your stops.'
                    : 'We\'ll find public transport options (buses, trains, boats) and suggest taxi/ride-share alternatives when needed.'
                  }
                </p>
              </div>
            )}

            {/* Duration and Budget */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                  Trip Duration (days)
                </label>
                <input
                  {...register('duration', { valueAsNumber: true })}
                  type="number"
                  id="duration"
                  min="1"
                  max="30"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                />
                {errors.duration && (
                  <p className="mt-1 text-sm text-red-600">{errors.duration.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-2">
                  Daily Budget ($)
                </label>
                <input
                  {...register('budget', { valueAsNumber: true })}
                  type="number"
                  id="budget"
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                />
                {errors.budget && (
                  <p className="mt-1 text-sm text-red-600">{errors.budget.message}</p>
                )}
              </div>
            </div>

            {/* Interests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What interests you? (Select multiple)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {INTERESTS.map((interest) => (
                  <label key={interest} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedInterests.includes(interest)}
                      onChange={() => handleInterestToggle(interest)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{interest}</span>
                  </label>
                ))}
              </div>
              {errors.interests && (
                <p className="mt-1 text-sm text-red-600">{errors.interests.message}</p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !targetLocation}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Planning your trip...
              </div>
            ) : (
              'Plan My Trip'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
