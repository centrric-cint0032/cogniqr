import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RestaurantDocument = Restaurant & Document;

@Schema({ timestamps: true })
export class Restaurant {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop()
  logo?: string;

  @Prop()
  address?: string;

  @Prop()
  phone?: string;

  @Prop({ required: true })
  ownerId: string;
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);

