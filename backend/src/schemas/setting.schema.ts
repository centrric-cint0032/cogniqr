import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SettingDocument = Setting & Document;

@Schema({ timestamps: true })
export class Setting {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Restaurant' })
  restaurantId: string;

  @Prop({ default: 0 })
  taxRate: number; // e.g., 5 for 5%

  @Prop({ 
    required: true, 
    enum: ['inclusive', 'exclusive'],
    default: 'exclusive'
  })
  taxType: string;

  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);
