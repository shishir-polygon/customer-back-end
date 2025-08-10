import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as mongoose from 'mongoose';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { connectWithRetry } from '../fixtures/mongooseInit';
import {
  SetupDatabase,
  restaurantOne,
  restaurantTwo,
  restaurantPending,
  restaurantRejected,
  customerOne,
  customerTwo,
} from '../fixtures/db';
import { errorsList } from '../../config/errorsList';

describe('restaurantsController (e2e)', () => {
  let app: INestApplication;
  let access_token_customerOne;

  beforeAll(async () => {
    await connectWithRetry();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    await SetupDatabase();
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ phone: customerOne.phone, otp_code: customerOne.code })
      .expect(200);
    // assert response body
    access_token_customerOne = response.body.data.access_token;
    await SetupDatabase();
  });

  beforeEach(async () => {
    await SetupDatabase();
  });
  afterAll(async () => {
    await mongoose.disconnect();
    await app.close();
  });

  it('/restaurants (findAll restaurants)', async () => {
    const response = await request(app.getHttpServer())
      .get('/restaurants')
      .expect(200);
    // assert response body
    expect(response.body.data).toHaveLength(2);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants (findAll with name=one)', async () => {
    const response = await request(app.getHttpServer())
      .get('/restaurants?name=one')
      .expect(200);
    // assert response body
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]._id).toEqual(restaurantOne._id);
    expect(response.body.data[0].name).toEqual(restaurantOne.name);
    expect(response.body.data[0].about).toEqual(restaurantOne.about);
    expect(response.body.data[0].instagramLink).toEqual(
      restaurantOne.instagramLink,
    );
    expect(response.body.data[0].googleLink).toEqual(restaurantOne.googleLink);
    expect(response.body.data[0].open).toEqual(restaurantOne.open);
    expect(response.body.data[0].close).toEqual(restaurantOne.close);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants (findAll with about=two)', async () => {
    const response = await request(app.getHttpServer())
      .get('/restaurants?about=two')
      .expect(200);
    // assert response body
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]._id).toEqual(restaurantTwo._id);
    expect(response.body.data[0].name).toEqual(restaurantTwo.name);
    expect(response.body.data[0].about).toEqual(restaurantTwo.about);
    expect(response.body.data[0].instagramLink).toEqual(
      restaurantTwo.instagramLink,
    );
    expect(response.body.data[0].googleLink).toEqual(restaurantTwo.googleLink);
    expect(response.body.data[0].open).toEqual(restaurantTwo.open);
    expect(response.body.data[0].close).toEqual(restaurantTwo.close);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants (findOne restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/restaurants/${restaurantTwo._id}`)
      .expect(200);
    // assert response body
    expect(response.body.data._id).toEqual(restaurantTwo._id);
    expect(response.body.data.name).toEqual(restaurantTwo.name);
    expect(response.body.data.about).toEqual(restaurantTwo.about);
    expect(response.body.data.instagramLink).toEqual(
      restaurantTwo.instagramLink,
    );
    expect(response.body.data.googleLink).toEqual(restaurantTwo.googleLink);
    expect(response.body.data.open).toEqual(restaurantTwo.open);
    expect(response.body.data.close).toEqual(restaurantTwo.close);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants (not found and do not findOne restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/restaurants/${restaurantPending._id}`)
      .expect(404);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
  });

  it('/restaurants (not found and do not findOne restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/restaurants/${restaurantRejected._id}`)
      .expect(404);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
  });

  it('/restaurants/ (add Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${restaurantTwo._id}/addFavoriteRestaurant`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerOne.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toEqual(customerOne._id);
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data.updatedAt).toBeDefined();
    expect(response.body.data.favoriteRestaurants).toHaveLength(2);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants/ (Don not add Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${restaurantOne._id}/addFavoriteRestaurant`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerOne.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toEqual(customerOne._id);
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data.updatedAt).toBeDefined();
    expect(response.body.data.favoriteRestaurants).toHaveLength(1);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants/ (Unauthorized error and do not add Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${restaurantTwo._id}/addFavoriteRestaurant`)
      .expect(401);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
    expect(response.body.data).toEqual({});
  });

  it('/restaurants/ (Not found error and do not add Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${customerTwo._id}/addFavoriteRestaurant`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(404);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
    expect(response.body.data).toEqual({});
  });

  it('/restaurants/ (remove Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${restaurantOne._id}/removeFavoriteRestaurant`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerOne.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toEqual(customerOne._id);
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data.updatedAt).toBeDefined();
    expect(response.body.data.favoriteRestaurants).toHaveLength(0);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/restaurants/ (Unauthorized error and do not remove Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${restaurantOne._id}/removeFavoriteRestaurant`)
      .expect(401);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
    expect(response.body.data).toEqual({});
  });

  it('/restaurants/ (Not found error and do not remove Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${restaurantTwo._id}/removeFavoriteRestaurant`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(404);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
    expect(response.body.data).toEqual({});
  });

  it('/restaurants/ (Not found bad id error and do not remove Favorite Restaurant)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/restaurants/${customerTwo._id}/removeFavoriteRestaurant`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(404);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
    expect(response.body.data).toEqual({});
  });
});
