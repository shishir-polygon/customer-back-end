import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import * as mongoose from 'mongoose';
import { AppModule } from '../../app.module';
import { connectWithRetry } from '../fixtures/mongooseInit';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  beforeEach(async () => {
    await connectWithRetry();
  });

  afterAll(async () => {
    await app.close();
    await mongoose.disconnect();
  });

  it('/ (GET)', async () => {
    const response = await request(app.getHttpServer()).get('/').expect(200);
    expect(response.body.data).toEqual('Panda customer api home page');
    expect(response.body.result).toEqual(true);
  });

  it('/error (GET)', async () => {
    const response = await request(app.getHttpServer())
      .get('/error')
      .expect(404);
    expect(response.body.data).toEqual({});
    expect(response.body.result).toEqual(false);
    expect(response.body.error.message).toEqual(
      'The next error was caught: Cannot GET /error',
    );
    expect(response.body.error.code).toEqual(1000);
  });

  it('/favicon.ico (GET favicon.ico)', () => {
    return request(app.getHttpServer()).get('/favicon.ico').expect(204);
  });
});
