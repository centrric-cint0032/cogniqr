import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderItem } from '../schemas/order.schema';
import { Product, ProductDocument } from '../schemas/product.schema';
import { Table, TableDocument } from '../schemas/table.schema';
import { CreateOrderRequest } from '../types/local';

import { SessionsService } from '../sessions/sessions.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
    private sessionsService: SessionsService,
  ) {}

  async create(createOrderDto: CreateOrderRequest): Promise<Order> {
    // Verify table exists
    const table = await this.tableModel.findById(createOrderDto.tableId).exec();
    if (!table) {
      throw new NotFoundException('Table not found');
    }

    // Get products and calculate total
    const orderItems: OrderItem[] = [];
    let totalAmount = 0;

    for (const item of createOrderDto.items) {
      const product = await this.productModel.findById(item.productId).exec();
      if (!product) {
        throw new NotFoundException(`Product with ID ${item.productId} not found`);
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        productId: item.productId,
        product: product.toObject(),
        quantity: item.quantity,
        price: product.price,
      });
    }

    const session = await this.sessionsService.findOrCreateSession(table._id.toString(), table.restaurantId);

    const order = new this.orderModel({
      tableId: createOrderDto.tableId,
      sessionId: session._id,
      items: orderItems,
      totalAmount,
      customerName: createOrderDto.customerName,
      customerPhone: createOrderDto.customerPhone,
      notes: createOrderDto.notes,
    });

    const savedOrder = await order.save();
    
    await this.sessionsService.addOrderToSession(session._id.toString(), savedOrder._id.toString(), totalAmount);

    return savedOrder;
  }

  async findAll(restaurantId?: string): Promise<Order[]> {
    let filter = {};
    if (restaurantId) {
      // Find orders for tables belonging to this restaurant
      const tables = await this.tableModel.find({ restaurantId }).select('_id').exec();
      const tableIds = tables.map(table => table._id);
      filter = { tableId: { $in: tableIds } };
    }

    // Get all orders and filter out invalid ones
    const orders = await this.orderModel
      .find({})
      .populate('tableId')
      .populate('items.productId')
      .sort({ createdAt: -1 })
      .exec();

    // Filter out orders with invalid tableId format
    return orders.filter(order => {
      try {
        // Check if tableId is a valid ObjectId or can be converted
        if (typeof order.tableId === 'string' && order.tableId.match(/^[0-9]+$/)) {
          // Skip orders with numeric string tableId (old format)
          return false;
        }
        return true;
      } catch (error) {
        return false;
      }
    });
  }

  async findOne(id: string): Promise<Order | null> {
    return this.orderModel
      .findById(id)
      .populate('tableId')
      .populate('items.productId')
      .exec();
  }

  async findByTable(tableId: string): Promise<Order[]> {
    return this.orderModel
      .find({ tableId })
      .populate('tableId')
      .populate('items.productId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async updateStatus(id: string, status: string): Promise<Order | null> {
    return this.orderModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('tableId').populate('items.productId').exec();
  }

  async remove(id: string): Promise<Order | null> {
    return this.orderModel.findByIdAndDelete(id).exec();
  }
}
