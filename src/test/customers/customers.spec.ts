import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as mongoose from 'mongoose';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { connectWithRetry } from '../fixtures/mongooseInit';
import {
  SetupDatabase,
  customerOne,
  customerThreeForCreate,
} from '../fixtures/db';
import { errorsList } from '../../config/errorsList';

describe('customersController (e2e)', () => {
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

  it('/customers (find all customers)', async () => {
    const response = await request(app.getHttpServer())
      .get('/customers')
      .expect(200);
    // assert response body
    expect(response.body.data).toHaveLength(2);
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/customers (find customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/customers/${customerOne._id}/`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    // assert response body
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerOne.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toEqual(customerOne._id);
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data.updatedAt).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/customers (Mongoose cast Error and do not find customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/customers/${customerOne._id}123/`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1004.code);
    expect(response.body.error.message).toBeDefined();
  });

  it('/customers (Bad request and do not find customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/customers/${customerOne._id}`)
      .expect(401);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
  });

  it('/customers (Not found Error and do not find customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .get('/customers/5efafb359f0770585ad5931c/')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(404);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
  });

  it('/customers (Mongoose cast Error and do not update customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .put(`/customers/${customerOne._id}123/`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .send({
        name: customerThreeForCreate.name,
      })
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1004.code);
    expect(response.body.error.message).toBeDefined();
  });

  it('/customers (Bad request and do not update customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .put(`/customers/${customerOne._id}`)
      .send({
        name: customerThreeForCreate.name,
      })
      .expect(401);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
  });

  it('/customers (Not found Error and do not update customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .put('/customers/5efafb359f0770585ad5931c/')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .send({
        name: customerThreeForCreate.name,
      })
      .expect(404);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
  });

  it('/customers (update customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .put(`/customers/${customerOne._id}`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .send({
        name: customerThreeForCreate.name,
      })
      .expect(200);
    // assert response body
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerThreeForCreate.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toEqual(customerOne._id);
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data.updatedAt).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/customers (delete customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/customers/${customerOne._id}`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    // assert response body
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerOne.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toEqual(customerOne._id);
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data.updatedAt).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/customers (Bad request and do not delete customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/customers/${customerOne._id}`)
      .expect(401);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
  });

  it('/customers (Not found Error and do not delete customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .delete('/customers/5efafb359f0770585ad5931c/')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(404);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
  });

  it('/customers (Mongoose cast Error and do not delete customer by id)', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/customers/${customerOne._id}123/`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .send({
        name: customerThreeForCreate.name,
      })
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1004.code);
    expect(response.body.error.message).toBeDefined();
  });

  it('/customers/avatar (Bad Request and do not upload users avatar)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/customers/${customerOne._id}/avatar`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(400);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1011.code);
    expect(response.body.error.message).toEqual(errorsList.error1011.message);
    expect(response.body.data).toEqual({});
  });

  it('/customers/avatar (Bad Request objectId and do not upload users avatar)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/customers/${customerOne._id}11/avatar`)
      .attach('avatar', __dirname + '/fixtures/test.png')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(400);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1004.code);
    expect(response.body.error.message).toBeDefined();
    expect(response.body.data).toEqual({});
  });

  it('/customers/avatar (Unauthorized error and do not upload users avatar)', async () => {
    const response = await request(app.getHttpServer())
      .post(`/customers/${customerOne._id}/avatar`)
      .attach('avatar', __dirname + '/fixtures/test.png')
      .expect(401);
    expect(response.body.result).toEqual(false);
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
    expect(response.body.data).toEqual({});
  });

  it('/customers/avatar (Upload and delete customer avatar)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ phone: customerOne.phone, otp_code: customerOne.code })
      .expect(200);
    const response1 = await request(app.getHttpServer())
      .post(`/customers/${customerOne._id}/avatar`)
      .set('Authorization', `Bearer ${response.body.data.access_token}`)
      .attach('avatar', __dirname + '/fixtures/test.png')
      .expect(200);
    expect(response1.body.result).toEqual(true);
    expect(response1.body.error.code).toEqual(0);
    expect(response1.body.error.message).toEqual('');
    const response2 = await request(app.getHttpServer())
      .delete(`/customers/${customerOne._id}`)
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    expect(response2.body.result).toEqual(true);
    expect(response2.body.error.code).toEqual(0);
    expect(response2.body.error.message).toEqual('');
    expect(response2.body.data.phone).toEqual(customerOne.phone);
    expect(response2.body.data.name).toEqual(customerOne.name);
    expect(response2.body.data._id).toEqual(customerOne._id);
    expect(response2.body.data.avatar).toBeDefined();
    await SetupDatabase();
  });
});
