import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RestaurantDocument = Restaurant & Document;

export enum RestaurantStatus {
  Approved = 'approved',
  Rejected = 'rejected',
  Pending = 'pending',
}

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } })
export class Restaurant {
  @Prop({ required: true })
  name: string;
  @Prop({ required: true })
  about: string;
  @Prop()
  instagramLink: string;
  @Prop()
  googleLink: string;
  @Prop()
  open: string;
  @Prop()
  close: string;
  @Prop()
  photo: string;
  @Prop()
  admin: string;
  @Prop({ required: true })
  status: RestaurantStatus;
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);
