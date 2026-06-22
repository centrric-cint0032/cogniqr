import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../schemas/user.schema';
import { Product, ProductDocument } from '../schemas/product.schema';
import { Table, TableDocument } from '../schemas/table.schema';
import { Restaurant, RestaurantDocument } from '../schemas/restaurant.schema';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
    @InjectModel(Restaurant.name) private restaurantModel: Model<RestaurantDocument>,
  ) {}

  async seedDatabase() {
    try {
      // Create default restaurant
      let restaurant = await this.restaurantModel.findOne({ name: 'CogniQR Restaurant' });
      if (!restaurant) {
        restaurant = new this.restaurantModel({
          name: 'CogniQR Restaurant',
          description: 'A modern restaurant with digital ordering',
          address: '123 Main Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          phone: '+1 (555) 123-4567',
          email: 'info@cogniqr.com',
          website: 'https://cogniqr.com',
          isActive: true
        });
        await restaurant.save();
        console.log('✅ Default restaurant created');
      }

      // Create default admin user
      let adminUser = await this.userModel.findOne({ email: 'admin@cogniqr.com' });
      if (!adminUser) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        adminUser = new this.userModel({
          name: 'Admin User',
          email: 'admin@cogniqr.com',
          password: hashedPassword,
          role: 'admin',
          restaurantId: restaurant._id.toString()
        });
        await adminUser.save();
        console.log('✅ Default admin user created');
      }

      // Create sample products
      const existingProducts = await this.productModel.countDocuments();
      if (existingProducts === 0) {
        const products = [
          {
            name: 'Signature Burger',
            description: 'Juicy beef patty with fresh lettuce, tomato, and our special sauce',
            price: 15.99,
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
            category: 'mains',
            isRecommended: true,
            isBestSeller: false,
            isAvailable: true,
            restaurantId: restaurant._id.toString()
          },
          {
            name: 'Truffle Pasta',
            description: 'Creamy pasta with truffle oil and parmesan cheese',
            price: 18.50,
            image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop',
            category: 'mains',
            isRecommended: true,
            isBestSeller: true,
            isAvailable: true,
            restaurantId: restaurant._id.toString()
          },
          {
            name: 'Caesar Salad',
            description: 'Fresh romaine lettuce with caesar dressing and croutons',
            price: 12.99,
            image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&h=300&fit=crop',
            category: 'salads',
            isRecommended: false,
            isBestSeller: false,
            isAvailable: true,
            restaurantId: restaurant._id.toString()
          },
          {
            name: 'Chocolate Lava Cake',
            description: 'Warm chocolate cake with molten center and vanilla ice cream',
            price: 8.99,
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
            category: 'desserts',
            isRecommended: false,
            isBestSeller: true,
            isAvailable: true,
            restaurantId: restaurant._id.toString()
          }
        ];

        await this.productModel.insertMany(products);
        console.log('✅ Sample products created');
      }

      // Create sample tables
      const existingTables = await this.tableModel.countDocuments();
      if (existingTables === 0) {
        const tables = [
          {
            number: '1',
            capacity: 4,
            isActive: true,
            restaurantId: restaurant._id.toString()
          },
          {
            number: '2',
            capacity: 2,
            isActive: true,
            restaurantId: restaurant._id.toString()
          },
          {
            number: '3',
            capacity: 6,
            isActive: true,
            restaurantId: restaurant._id.toString()
          },
          {
            number: '4',
            capacity: 4,
            isActive: false,
            restaurantId: restaurant._id.toString()
          },
          {
            number: '5',
            capacity: 8,
            isActive: true,
            restaurantId: restaurant._id.toString()
          },
          {
            number: '6',
            capacity: 2,
            isActive: true,
            restaurantId: restaurant._id.toString()
          }
        ];

        await this.tableModel.insertMany(tables);
        console.log('✅ Sample tables created');
      }

      console.log('🎉 Database seeding completed successfully!');
    } catch (error) {
      console.error('❌ Error seeding database:', error);
      throw error;
    }
  }
}
