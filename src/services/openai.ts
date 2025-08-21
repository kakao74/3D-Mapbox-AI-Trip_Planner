import OpenAI from 'openai';
import { ParkingSpot, TransitOption } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: false, // Ensure it's only used server-side
});

export class OpenAIService {
  static async generateParkingTips(
    locationName: string,
    parkingSpots: ParkingSpot[]
  ): Promise<string> {
    const prompt = `Generate helpful, friendly travel tips for parking near ${locationName}. 
    
    Available parking options:
    ${parkingSpots.map(spot => 
      `- ${spot.name} (${spot.type}): ${spot.distance}m away, ${spot.price}, ${spot.availability}`
    ).join('\n')}
    
    Provide 2-3 practical tips that would help a traveler, including:
    - Best parking option recommendation
    - Timing considerations
    - Cost-saving tips
    - Safety considerations
    
    Keep it conversational and helpful, like advice from a local friend.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful travel assistant providing friendly, practical parking advice to travelers."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || 'Consider checking local parking apps for real-time availability.';
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getFallbackParkingTips(parkingSpots);
    }
  }

  static async generateTransitTips(
    locationName: string,
    transitOptions: TransitOption[]
  ): Promise<string> {
    const prompt = `Generate helpful, friendly travel tips for getting to ${locationName} using public transportation. 
    
    Available transit options:
    ${transitOptions.map(option => 
      `- ${option.name} (${option.type}): ${option.duration}min, ${option.price}, ${option.schedule}`
    ).join('\n')}
    
    Provide 2-3 practical tips that would help a traveler, including:
    - Best transit option recommendation
    - Timing and schedule considerations
    - Cost-saving tips
    - Alternative options if needed
    
    Keep it conversational and helpful, like advice from a local friend.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful travel assistant providing friendly, practical public transportation advice to travelers."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || 'Consider downloading local transit apps for real-time updates.';
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getFallbackTransitTips(transitOptions);
    }
  }

  static async generateItinerarySummary(
    tripPlan: any,
    travelMode: string
  ): Promise<string> {
    const prompt = `Generate a friendly, engaging summary of this trip itinerary:
    
    Destination: ${tripPlan.title}
    Travel Style: ${tripPlan.travelStyle.name}
    Travel Mode: ${travelMode}
    Duration: ${tripPlan.totalDuration} minutes
    Stops: ${tripPlan.stops.length} locations
    
    Create a brief, exciting summary that highlights:
    - What makes this trip special
    - Key highlights to look forward to
    - Any important travel considerations based on the chosen travel mode
    
    Keep it upbeat and inspiring, like a travel brochure.`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a travel writer creating engaging, inspiring trip summaries."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.8,
      });

      return completion.choices[0]?.message?.content || 'Get ready for an amazing adventure!';
    } catch (error) {
      console.error('OpenAI API error:', error);
      return 'Get ready for an exciting journey with carefully planned stops and travel options!';
    }
  }

  private static getFallbackParkingTips(parkingSpots: ParkingSpot[]): string {
    const closest = parkingSpots.sort((a, b) => a.distance - b.distance)[0];
    return `💡 Parking Tip: The closest option is ${closest.name} (${closest.distance}m away). ${closest.price === 'Free' ? 'Great news - it\'s free!' : `Cost: ${closest.price}`}. Consider arriving early for better availability.`;
  }

  private static getFallbackTransitTips(transitOptions: TransitOption[]): string {
    const fastest = transitOptions.sort((a, b) => a.duration - b.duration)[0];
    return `🚌 Transit Tip: The fastest option is ${fastest.name} (${fastest.duration}min). Cost: ${fastest.price}. ${fastest.schedule ? `Schedule: ${fastest.schedule}` : 'Available 24/7'}. Consider downloading a transit app for real-time updates.`;
  }
}
