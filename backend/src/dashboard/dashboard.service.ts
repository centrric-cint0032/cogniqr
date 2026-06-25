import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Table, TableDocument } from '../schemas/table.schema';
import { Product, ProductDocument } from '../schemas/product.schema';
import { Order, OrderDocument } from '../schemas/order.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async getDashboardData() {
    try {
      const [tables, products, orders] = await Promise.all([
        this.tableModel.find().exec(),
        this.productModel.find().exec(),
        this.orderModel.find().exec(),
      ]);

      const activeOrders = orders.filter(order => 
        ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status)
      );

      const totalRevenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + (order.totalAmount || 0), 0);

      const recentOrders = orders
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(order => {
          const table = tables.find(t => t._id.toString() === order.tableId.toString());
          return {
            _id: order._id,
            tableNumber: table ? table.number : 'Unknown',
            tableId: order.tableId,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            items: order.items,
            totalAmount: order.totalAmount,
            status: order.status,
            notes: order.notes,
            createdAt: order.createdAt,
          };
        });

      return {
        stats: {
          totalTables: tables.length,
          activeOrders: activeOrders.length,
          menuItems: products.length,
          totalRevenue: totalRevenue.toFixed(2),
        },
        recentOrders,
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  }
}
