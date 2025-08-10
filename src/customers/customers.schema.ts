import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Restaurant } from '../restaurants/restaurants.schema';
export type CustomerDocument = Customer & Document;

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } })
export class Customer {
  @Prop()
  name: string;
  @Prop({ required: true })
  phone: string;
  @Prop({ required: true })
  verified: boolean;
  @Prop()
  code: string;
  @Prop()
  avatar: string;
  @Prop()
  refreshTokens: [string];
  @Prop({
    type: [
      {
        type: MongooseSchema.Types.ObjectId,
        ref: 'Restaurant',
      },
    ],
  })
  favoriteRestaurants: Restaurant[];
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
