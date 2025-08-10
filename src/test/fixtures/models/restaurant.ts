import * as mongoose from 'mongoose';

import { RestaurantSchema } from '../../../restaurants/restaurants.schema';

export const Restaurant = mongoose.model('Restaurant', RestaurantSchema);
