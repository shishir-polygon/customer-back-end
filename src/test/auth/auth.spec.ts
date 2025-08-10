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
  let bad_refresh_token_customerOne;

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
    bad_refresh_token_customerOne = response.body.data.refresh_token;
    await SetupDatabase();
  });

  beforeEach(async () => {
    await SetupDatabase();
  });
  afterAll(async () => {
    await mongoose.disconnect();
    await app.close();
  });

  it('/auth/sendCode (Create new customer and sendCode)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/sendCode')
      .send({ phone: customerThreeForCreate.phone })
      .expect(200);
    // assert response body
    expect(response.body.data).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/auth/sendCode (Bad request and do not create new customer and sendCode)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/sendCode')
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1011.code);
    expect(response.body.error.message).toEqual(errorsList.error1011.message);
  });

  it('/auth/checkingCode (checkingCode and sendSuccess)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ phone: customerOne.phone, otp_code: customerOne.code })
      .expect(200);
    // assert response body
    expect(response.body.data.access_token).toBeDefined();
    expect(response.body.data.refresh_token).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/auth/checkingCode (Bad request no phone and do not checkingCode and sendSuccess)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ otp_code: customerOne.code })
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1011.code);
    expect(response.body.error.message).toEqual(errorsList.error1011.message);
  });

  it('/auth/checkingCode (Bad request no code and do not checkingCode and sendSuccess)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ phone: customerOne.phone })
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1011.code);
    expect(response.body.error.message).toEqual(errorsList.error1011.message);
  });

  it('/auth/checkingCode (Not found and do not checkingCode and sendSuccess)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ phone: customerThreeForCreate.phone, otp_code: customerOne.code })
      .expect(404);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1001.code);
    expect(response.body.error.message).toEqual(errorsList.error1001.message);
  });

  it('/auth/checkingCode (Bad request bad code and do not checkingCode and sendSuccess)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/checkingCode')
      .send({ phone: customerOne.phone, otp_code: 'Bab code' })
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1011.code);
    expect(response.body.error.message).toEqual(errorsList.error1011.message);
  });

  it('/auth/me (Fetch my profile by token)', async () => {
    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(200);
    // assert response body
    expect(response.body.data.phone).toEqual(customerOne.phone);
    expect(response.body.data.name).toEqual(customerOne.name);
    expect(response.body.data.verified).toEqual(true);
    expect(response.body.data._id).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/auth/refresh (refresh access_token and update refresh_token)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .send({ refreshToken: customerOne.refreshTokens[0] })
      .expect(200);
    // assert response body
    expect(response.body.data.access_token).toBeDefined();
    expect(response.body.data.refresh_token).toBeDefined();
    expect(response.body.result).toEqual(true);
    expect(response.body.error.code).toEqual(0);
    expect(response.body.error.message).toEqual('');
  });

  it('/auth/refresh (Bad request no access_token and do not refresh access_token and update refresh_token)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken: customerOne.refreshTokens[0] })
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1010.code);
    expect(response.body.error.message).toEqual(errorsList.error1010.message);
  });

  it('/auth/refresh (Bad request no refreshTokens and do not refresh access_token and update refresh_token)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .expect(400);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1009.code);
    expect(response.body.error.message).toEqual(errorsList.error1009.message);
  });

  it('/auth/refresh (Bad request bad refreshTokens and do not refresh access_token and update refresh_token)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Authorization', `Bearer ${access_token_customerOne}`)
      .send({ refreshToken: bad_refresh_token_customerOne })
      .expect(401);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
  });

  it('/auth/refresh (Bad request bad access_token and do not refresh access_token and update refresh_token)', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Authorization', 'Bearer bad_access_token_customerOne}')
      .send({ refreshToken: customerOne.refreshTokens[0] })
      .expect(401);
    // assert response body
    expect(response.body.result).toEqual(false);
    expect(response.body.data).toEqual({});
    expect(response.body.error.code).toEqual(errorsList.error1008.code);
    expect(response.body.error.message).toEqual(errorsList.error1008.message);
  });
});
