import { TravelStyle, TravelMode } from '@/types';

export const TRAVEL_STYLES: TravelStyle[] = [
  {
    id: 'adventure',
    name: 'Adventure',
    description: 'Thrilling outdoor activities and exploration',
    icon: '🏔️'
  },
  {
    id: 'cultural',
    name: 'Cultural',
    description: 'Museums, historical sites, and local traditions',
    icon: '🏛️'
  },
  {
    id: 'relaxation',
    name: 'Relaxation',
    description: 'Spa, beaches, and peaceful retreats',
    icon: '🌴'
  },
  {
    id: 'foodie',
    name: 'Foodie',
    description: 'Local cuisine, restaurants, and food tours',
    icon: '🍽️'
  },
  {
    id: 'shopping',
    name: 'Shopping',
    description: 'Markets, malls, and unique boutiques',
    icon: '🛍️'
  },
  {
    id: 'nightlife',
    name: 'Nightlife',
    description: 'Bars, clubs, and evening entertainment',
    icon: '🌃'
  }
];

export const TRAVEL_MODES: TravelMode[] = [
  {
    id: 'with-car',
    name: 'With car',
    description: 'Drive to destinations with parking suggestions'
  },
  {
    id: 'without-car',
    name: 'Without car',
    description: 'Use public transport and ride-sharing services'
  }
];

export const INTERESTS = [
  'History',
  'Art',
  'Nature',
  'Technology',
  'Sports',
  'Music',
  'Photography',
  'Architecture',
  'Science',
  'Literature',
  'Fashion',
  'Cooking',
  'Dance',
  'Theater',
  'Gaming'
];
