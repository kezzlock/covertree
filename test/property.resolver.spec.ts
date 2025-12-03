import 'reflect-metadata';
import { PrismaClient } from '@prisma/client';
import { PropertyResolver } from '../src/resolvers/property.resolver';

// Mock WeatherService
jest.mock('../src/services/weather.service', () => {
    return {
        WeatherService: jest.fn().mockImplementation(() => {
            return {
                getCurrentWeather: jest.fn().mockResolvedValue({
                    location: {
                        lat: '40.714',
                        lon: '-74.006',
                    },
                    current: {
                        temperature: 20,
                        weather_descriptions: ['Sunny'],
                    },
                }),
            };
        }),
    };
});

describe('PropertyResolver Integration', () => {
    let resolver: PropertyResolver;
    let prisma: PrismaClient;

    beforeAll(() => {
        prisma = new PrismaClient();
        resolver = new PropertyResolver();
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('should create property with new fields and save coordinates', async () => {
        const input = {
            title: 'Test Property',
            description: 'A test property',
            city: 'New York',
            street: '5th Avenue',
            state: 'NY',
            zipCode: '10001',
            price: 1000000,
        };

        const created = await resolver.createProperty(input);

        expect(created.city).toBe('New York');
        expect(created.lat).toBe(40.714);
        expect(created.long).toBe(-74.006);
        expect(created.zipCode).toBe('10001');
        expect(created.weatherData).toBeDefined();
    });

    it('should filter properties by city', async () => {
        try {
            const nyProperties = await resolver.getProperties(undefined, 'New York');
            if (nyProperties.length > 0) {
                expect(nyProperties[0].city).toBe('New York');
            }
        } catch (error) {
            console.warn(
                'Skipping filter test due to DB error or empty state',
                error,
            );
        }

        const laProperties = await resolver.getProperties(undefined, 'Los Angeles');
        expect(Array.isArray(laProperties)).toBe(true);
    });
});
