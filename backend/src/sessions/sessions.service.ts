import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TableSession, TableSessionDocument } from '../schemas/tableSession.schema';
import { Table, TableDocument } from '../schemas/table.schema';
import { Order, OrderDocument } from '../schemas/order.schema';
import { Setting, SettingDocument } from '../schemas/setting.schema';

@Injectable()
export class SessionsService {
  constructor(
    @InjectModel(TableSession.name) private sessionModel: Model<TableSessionDocument>,
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Setting.name) private settingModel: Model<SettingDocument>,
  ) {}

  async findOrCreateSession(tableId: string, restaurantId: string): Promise<TableSessionDocument> {
    const table = await this.tableModel.findById(tableId);
    if (!table) throw new NotFoundException('Table not found');

    if (table.activeSessionId) {
      const existingSession = await this.sessionModel.findById(table.activeSessionId);
      if (existingSession && existingSession.status === 'active') {
        return existingSession;
      }
    }

    const newSession = new this.sessionModel({
      tableId,
      restaurantId,
      status: 'active',
      orders: [],
      subTotal: 0,
      taxAmount: 0,
      grandTotal: 0,
    });

    const savedSession = await newSession.save();
    table.activeSessionId = savedSession._id.toString();
    await table.save();

    return savedSession;
  }

  async addOrderToSession(sessionId: string, orderId: string, totalAmount: number) {
    const session = await this.sessionModel.findById(sessionId);
    if (!session) throw new NotFoundException('Session not found');

    session.orders.push(orderId);
    session.subTotal += totalAmount;
    await session.save();

    await this.recalculateTotals(sessionId);
  }

  async recalculateTotals(sessionId: string) {
    const session = await this.sessionModel.findById(sessionId).populate('orders');
    if (!session) return;

    let subTotal = 0;
    // We assume orders are populated or we can just query them
    const orders = await this.orderModel.find({ _id: { $in: session.orders } });
    for (const order of orders) {
      if (order.status !== 'cancelled') {
        subTotal += order.totalAmount;
      }
    }

    session.subTotal = subTotal;

    // Get tax settings (assume first setting for the restaurant)
    const settings = await this.settingModel.findOne({ restaurantId: session.restaurantId });
    const taxRate = settings?.taxRate || 0;
    const taxType = settings?.taxType || 'exclusive';

    if (taxType === 'inclusive') {
      // Subtotal includes tax. Formula: Tax = Subtotal - (Subtotal / (1 + TaxRate / 100))
      const preTaxAmount = subTotal / (1 + taxRate / 100);
      session.taxAmount = subTotal - preTaxAmount;
      session.grandTotal = subTotal;
    } else {
      // Exclusive tax. Formula: Tax = Subtotal * (TaxRate / 100)
      session.taxAmount = subTotal * (taxRate / 100);
      session.grandTotal = subTotal + session.taxAmount;
    }

    await session.save();
    return session;
  }

  async getActiveSessions(restaurantId: string) {
    return this.sessionModel.find({ restaurantId, status: 'active' }).populate('tableId').populate('orders').exec();
  }

  async markAsPaid(sessionId: string, paymentMethod: string) {
    const session = await this.sessionModel.findById(sessionId);
    if (!session) throw new NotFoundException('Session not found');

    session.status = 'completed';
    session.endTime = new Date();
    session.paymentMethod = paymentMethod;
    await session.save();

    // Clear active session from table
    await this.tableModel.findByIdAndUpdate(session.tableId, { $unset: { activeSessionId: "" } });

    // Mark all orders as completed if they aren't cancelled
    await this.orderModel.updateMany(
      { _id: { $in: session.orders }, status: { $ne: 'cancelled' } },
      { $set: { status: 'completed' } }
    );

    return session;
  }
}
