import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Restaurant, RestaurantDocument } from '../schemas/restaurant.schema';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectModel(Restaurant.name) private restaurantModel: Model<RestaurantDocument>,
  ) {}

  async create(createRestaurantDto: any, ownerId: string): Promise<Restaurant> {
    const restaurant = new this.restaurantModel({
      ...createRestaurantDto,
      ownerId,
    });
    return restaurant.save();
  }

  async findAll(): Promise<Restaurant[]> {
    return this.restaurantModel.find().exec();
  }

  async findOne(id: string): Promise<Restaurant | null> {
    return this.restaurantModel.findById(id).exec();
  }

  async findByOwner(ownerId: string): Promise<Restaurant | null> {
    return this.restaurantModel.findOne({ ownerId }).exec();
  }

  async update(id: string, updateData: Partial<Restaurant>): Promise<Restaurant | null> {
    return this.restaurantModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  async remove(id: string): Promise<Restaurant | null> {
    return this.restaurantModel.findByIdAndDelete(id).exec();
  }
}


