import { NextRequest, NextResponse } from 'next/server';
import { TripPlannerService } from '@/services/trip-planner';
import { TripFormData } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: TripFormData = await request.json();
    
    // Validate required fields
    if (!body.destination || !body.travelStyle || !body.travelMode) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create trip plan
    const tripPlan = await TripPlannerService.createTripPlan(body);
    
    return NextResponse.json(tripPlan);
  } catch (error) {
    console.error('API Error:', error);
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
