import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { CreateProductRequest } from '../types/local';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async create(createProductDto: CreateProductRequest, restaurantId: string): Promise<Product> {
    const product = new this.productModel({
      ...createProductDto,
      restaurantId,
    });
    return product.save();
  }

  async findAll(restaurantId?: string): Promise<Product[]> {
    const filter = restaurantId ? { restaurantId } : {};
    return this.productModel.find(filter).populate('restaurantId').exec();
  }

  async findOne(id: string): Promise<Product | null> {
    return this.productModel.findById(id).populate('restaurantId').exec();
  }

  async findByCategory(category: string, restaurantId?: string): Promise<Product[]> {
    const filter = restaurantId ? { category, restaurantId } : { category };
    return this.productModel.find(filter).populate('restaurantId').exec();
  }

  async findRecommended(restaurantId?: string): Promise<Product[]> {
    const filter = restaurantId ? { isRecommended: true, restaurantId } : { isRecommended: true };
    return this.productModel.find(filter).populate('restaurantId').exec();
  }

  async findBestSellers(restaurantId?: string): Promise<Product[]> {
    const filter = restaurantId ? { isBestSeller: true, restaurantId } : { isBestSeller: true };
    return this.productModel.find(filter).populate('restaurantId').exec();
  }

  async update(id: string, updateData: Partial<Product>): Promise<Product | null> {
    return this.productModel.findByIdAndUpdate(id, updateData, { new: true }).populate('restaurantId').exec();
  }

  async remove(id: string): Promise<Product | null> {
    return this.productModel.findByIdAndDelete(id).exec();
  }
}
