import { NextRequest, NextResponse } from 'next/server';
import { OpenAIService } from '@/services/openai';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    let result: string;

    switch (type) {
      case 'parking-tips':
        result = await OpenAIService.generateParkingTips(data.locationName, data.parkingSpots);
        break;
      case 'transit-tips':
        result = await OpenAIService.generateTransitTips(data.locationName, data.transitOptions);
        break;
      case 'itinerary-summary':
        result = await OpenAIService.generateItinerarySummary(data.tripPlan, data.travelMode);
        break;
      default:
        return NextResponse.json({ error: 'Invalid request type' }, { status: 400 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    );
  }
}
