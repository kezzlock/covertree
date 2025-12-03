import { Resolver, Query, Mutation, Arg, Float } from 'type-graphql';
import { PrismaClient } from '@prisma/client';
import { WeatherService } from '../services/weather.service';
import { ObjectType, Field, ID, InputType } from 'type-graphql';

const prisma = new PrismaClient();
const weatherService = new WeatherService();

@ObjectType()
class Property {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  description!: string;

  @Field()
  city!: string;

  @Field()
  street!: string;

  @Field()
  state!: string;

  @Field()
  zipCode!: string;

  @Field(() => Float, { nullable: true })
  lat?: number | null;

  @Field(() => Float, { nullable: true })
  long?: number | null;

  @Field(() => Float)
  price!: number;

  @Field({ nullable: true })
  weatherData?: string;

  @Field()
  createdAt!: Date;
}

@InputType()
class CreatePropertyInput {
  @Field()
  title!: string;

  @Field()
  description!: string;

  @Field()
  city!: string;

  @Field()
  street!: string;

  @Field()
  state!: string;

  @Field()
  zipCode!: string;

  @Field(() => Float)
  price!: number;
}

@Resolver(Property)
export class PropertyResolver {
  @Query(() => [Property])
  async getProperties(
    @Arg('sortByPrice', { nullable: true }) sortByPrice?: boolean,
    @Arg('city', { nullable: true }) city?: string,
    @Arg('state', { nullable: true }) state?: string,
    @Arg('zipCode', { nullable: true }) zipCode?: string,
  ): Promise<Property[]> {
    const where: any = {};
    if (city) where.city = city;
    if (state) where.state = state;
    if (zipCode) where.zipCode = zipCode;

    return prisma.property.findMany({
      where,
      orderBy: sortByPrice ? { price: 'asc' } : { createdAt: 'desc' },
    });
  }

  @Query(() => Property, { nullable: true })
  async getProperty(@Arg('id') id: string): Promise<Property | null> {
    return prisma.property.findUnique({ where: { id } });
  }

  @Mutation(() => Property)
  async createProperty(
    @Arg('input') input: CreatePropertyInput,
  ): Promise<Property> {
    const weatherResponse = await weatherService.getCurrentWeather(input.city);

    let lat: number | undefined;
    let long: number | undefined;

    if (weatherResponse && weatherResponse.location) {
      lat = parseFloat(weatherResponse.location.lat);
      long = parseFloat(weatherResponse.location.lon);
    }

    return prisma.property.create({
      data: {
        ...input,
        lat,
        long,
        weatherData: weatherResponse ? JSON.stringify(weatherResponse) : '{}',
      },
    });
  }

  @Mutation(() => Boolean)
  async deleteProperty(@Arg('id') id: string): Promise<boolean> {
    try {
      await prisma.property.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}
