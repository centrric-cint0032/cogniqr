import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TableSessionDocument = TableSession & Document;

@Schema({ timestamps: true })
export class TableSession {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Table' })
  tableId: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Restaurant' })
  restaurantId: string;

  @Prop({ 
    required: true, 
    enum: ['active', 'completed'],
    default: 'active'
  })
  status: string;

  @Prop({ default: Date.now })
  startTime: Date;

  @Prop()
  endTime?: Date;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Order' }] })
  orders: string[];

  @Prop({ default: 0 })
  subTotal: number;

  @Prop({ default: 0 })
  taxAmount: number;

  @Prop({ default: 0 })
  grandTotal: number;

  @Prop()
  paymentMethod?: string; // e.g., 'cash', 'card'

  @Prop()
  customerName?: string;

  @Prop()
  customerPhone?: string;

  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const TableSessionSchema = SchemaFactory.createForClass(TableSession);
