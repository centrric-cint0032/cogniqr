import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  price: number;

  @Prop()
  image?: string;

  @Prop({ required: true })
  category: string;

  @Prop({ default: false })
  isRecommended: boolean;

  @Prop({ default: false })
  isBestSeller: boolean;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Restaurant' })
  restaurantId: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);


