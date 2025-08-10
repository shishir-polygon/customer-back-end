import * as dotenv from 'dotenv';
dotenv.config({ path: `./.env.${process.env.NODE_ENV || 'development'}` });
import { Module, MiddlewareConsumer } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { MongooseModule } from '@nestjs/mongoose';
import { config as awsConfig } from 'aws-sdk';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { AppService } from './app.service';
import { LoggerMiddleware } from './middleware/logger.middleware';
import { CustomersModule } from './customers/customers.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { ResponseBuilderModule } from './responseBuilder/responseBuilder.module';
import {
  AllExceptionsFilter,
  MongoExceptionFilter,
} from './http-exception.filter';

const myFormat = winston.format.printf(({ level, message, timestamp }) => {
  return `${timestamp} ${level}: ${JSON.stringify(message)}`;
});

let winstonTransports = [
  new winston.transports.Console({
    format: winston.format.combine(winston.format.timestamp(), myFormat),
  }),
  new winston.transports.File({
    filename: 'error.log',
    level: 'error',
    format: winston.format.combine(winston.format.timestamp(), myFormat),
  }),
  new winston.transports.File({
    filename: 'combined.log',
    format: winston.format.combine(winston.format.timestamp(), myFormat),
  }),
];

if (process.env.NODE_ENV === 'test') {
  winstonTransports = [
    new winston.transports.File({
      filename: 'combined.test.log',
      format: winston.format.combine(winston.format.timestamp(), myFormat),
    }),
  ];
}

awsConfig.update({
  accessKeyId: process.env.ACCESS_KEY_ID_S3_PANDA,
  secretAccessKey: process.env.SECRET_ACCESS_KEY_ID_S3_PANDA,
  region: process.env.AWS_REGION,
});

@Module({
  imports: [
    WinstonModule.forRoot({
      transports: winstonTransports,
    }),
    MongooseModule.forRoot(process.env.MONGODB),
    CustomersModule,
    AuthModule,
    ResponseBuilderModule,
    RestaurantsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_FILTER,
      useClass: MongoExceptionFilter,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes(AppController);
  }
}
