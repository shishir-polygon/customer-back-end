import * as mongoose from 'mongoose';

import { CustomerSchema } from '../../../customers/customers.schema';

export const Customer = mongoose.model('Customer', CustomerSchema);
