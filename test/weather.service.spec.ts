import { WeatherService } from '../src/services/weather.service';

jest.mock('axios');
jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn().mockImplementation(() => {
      return {
        weatherCache: {
          findUnique: jest.fn(),
          upsert: jest.fn(),
        },
      };
    }),
  };
});

describe('WeatherService', () => {
  let service: WeatherService;

  beforeEach(() => {
    service = new WeatherService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return null if API key is missing', async () => {
    const originalApiKey = process.env.WEATHERSTACK_API_KEY;
    delete process.env.WEATHERSTACK_API_KEY;

    service = new WeatherService();

    const result = await service.getCurrentWeather('New York');
    expect(result).toBeNull();

    process.env.WEATHERSTACK_API_KEY = originalApiKey;
  });
});
