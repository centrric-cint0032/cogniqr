import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TableDocument = Table & Document;

@Schema({ timestamps: true })
export class Table {
  @Prop({ required: true })
  number: string;

  @Prop({ required: true })
  capacity: number;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Restaurant' })
  restaurantId: string;

  @Prop()
  qrCode?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Types.ObjectId, ref: 'TableSession' })
  activeSessionId?: string;

  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const TableSchema = SchemaFactory.createForClass(Table);
