import * as jwt from 'jsonwebtoken';
import { Customer } from './models/customers';
import { Restaurant } from './models/restaurant';

const customerOneId = '604776b63ad8e9d2eb4b813a';

const refreshTokenCustomerOne = jwt.sign(
  { _id: customerOneId, date: new Date() },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn: '7d' }, // expires in 7 days
);

const restaurantOneId = '6049beb9c7f2eb253de756bd';

export const customerOne = {
  _id: customerOneId,
  name: 'customerOne name',
  phone: '+380682696733',
  verified: true,
  code: '1234',
  refreshTokens: [refreshTokenCustomerOne],
  favoriteRestaurants: [restaurantOneId],
};

export const customerTwo = {
  _id: '60530eaad32c5455c6704b0f',
  name: 'customerOne name',
  phone: '+380682696734',
  verified: true,
};

export const customerThreeForCreate = {
  name: 'customerThreeForCreate name',
  phone: '+380682686736',
};

export const restaurantOne = {
  _id: restaurantOneId,
  name: 'restaurantOne name',
  about: 'restaurantOne about',
  instagramLink: 'restaurantOne instagramLink',
  googleLink: 'restaurantOne googleLink',
  open: 'restaurantOne open',
  close: 'restaurantOne close',
  status: 'approved',
  admin: '604775b63ad8e9d2eb4b813a',
};

const restaurantTwoId = '6049beb9c7f2eb263de756bd';

export const restaurantTwo = {
  _id: restaurantTwoId,
  name: 'restaurantTwo name',
  about: 'restaurantTwo about',
  instagramLink: 'restaurantTwo instagramLink',
  googleLink: 'restaurantTwo googleLink',
  open: 'restaurantTwo open',
  close: 'restaurantTwo close',
  status: 'approved',
  admin: '604775b63ad8e9d2eb4b813a',
};

export const restaurantPending = {
  _id: '6049beb9c7f2eb153de756bd',
  name: 'restaurantPending name',
  about: 'restaurantPending about',
  instagramLink: 'restaurantPending instagramLink',
  googleLink: 'restaurantPending googleLink',
  open: 'restaurantPending open',
  close: 'restaurantPending close',
  status: 'pending',
  admin: '604775b63ad8e9d2eb4b813a',
};

export const restaurantRejected = {
  _id: '6049beb9c7f2eb353de756bd',
  name: 'restaurantRejected name',
  about: 'restaurantRejected about',
  instagramLink: 'restaurantRejected instagramLink',
  googleLink: 'restaurantRejected googleLink',
  open: 'restaurantRejected open',
  close: 'restaurantRejected close',
  status: 'rejected',
  admin: '604775b63ad8e9d2eb4b813a',
};

export const SetupDatabase = async () => {
  await Promise.all([Customer.deleteMany(), Restaurant.deleteMany()]);
  const customerOneMongo = new Customer(customerOne);
  const customerTwoMongo = new Customer(customerTwo);
  const restaurantOneMongo = new Restaurant(restaurantOne);
  const restaurantTwoMongo = new Restaurant(restaurantTwo);
  const restaurantPendingMongo = new Restaurant(restaurantPending);
  const restaurantRejectedMongo = new Restaurant(restaurantRejected);
  await Promise.all([
    customerOneMongo.save(),
    customerTwoMongo.save(),
    restaurantOneMongo.save(),
    restaurantTwoMongo.save(),
    restaurantPendingMongo.save(),
    restaurantRejectedMongo.save(),
  ]);
};
