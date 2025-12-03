import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class WeatherService {
  private apiKey: string;
  private baseUrl: string = 'http://api.weatherstack.com/current';
  private cacheDurationMinutes: number = 60;

  constructor() {
    this.apiKey = process.env.WEATHERSTACK_API_KEY || '';
  }

  async getCurrentWeather(location: string): Promise<any> {
    if (!this.apiKey) {
      console.warn('Weatherstack API key is missing.');
      return null;
    }

    // 1. Check Cache
    const cachedWeather = await prisma.weatherCache.findUnique({
      where: { location },
    });

    if (cachedWeather) {
      const cacheAge =
        (new Date().getTime() - cachedWeather.updatedAt.getTime()) / 1000 / 60;
      if (cacheAge < this.cacheDurationMinutes) {
        console.log(`Returning cached weather for ${location}`);
        return JSON.parse(cachedWeather.data);
      }
    }

    // 2. Fetch from API
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          access_key: this.apiKey,
          query: location,
        },
      });

      if (response.data.error) {
        console.error('Weatherstack API error:', response.data.error);
        return null;
      }

      // 3. Update Cache
      await prisma.weatherCache.upsert({
        where: { location },
        update: {
          data: JSON.stringify(response.data),
          updatedAt: new Date(),
        },
        create: {
          location,
          data: JSON.stringify(response.data),
        },
      });

      return response.data;
    } catch (error) {
      console.error('Failed to fetch weather data:', error);
      return null;
    }
  }
}
