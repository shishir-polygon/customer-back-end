import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Inject,
} from '@nestjs/common';
import { Logger } from 'winston';
import * as MongooseError from 'mongoose/lib/error';
import { ResponseBuilderService } from './responseBuilder/responseBuilder.service';
import { errorsList } from './config/errorsList';

@Catch(MongooseError)
export class MongoExceptionFilter implements ExceptionFilter {
  constructor(
    readonly responseBuilderService: ResponseBuilderService,
    @Inject('winston')
    private readonly logger: Logger,
  ) {}
  catch(exception: MongooseError, host: ArgumentsHost) {
    const responseMessage = async (message, code, statusCode) => {
      const responseBuilder = await this.responseBuilderService.sendError(
        message + exception.message,
        code,
      );
      this.logger.error({
        statusCode,
        path: request.url,
        errorType: exception.name,
        errorMessage: exception.message,
      });
      response.status(statusCode).json(responseBuilder);
    };
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    switch (exception.name) {
      case 'DocumentNotFoundError': {
        responseMessage(
          errorsList.error1001.message,
          errorsList.error1001.code,
          HttpStatus.BAD_REQUEST,
        );
        break;
      }
      case 'CastError': {
        responseMessage(
          errorsList.error1004.message,
          errorsList.error1004.code,
          HttpStatus.BAD_REQUEST,
        );
        break;
      }
      // case 'DisconnectedError': { break; }
      // case 'DivergentArrayError': { break; }
      // case 'MissingSchemaError': { break; }
      case 'ValidatorError': {
        responseMessage(
          errorsList.error1005.message,
          errorsList.error1005.code,
          HttpStatus.BAD_REQUEST,
        );
        break;
      }
      case 'ValidationError': {
        responseMessage(
          errorsList.error1002.message,
          errorsList.error1002.code,
          HttpStatus.BAD_REQUEST,
        );
        break;
      }
      // case 'ObjectExpectedError': { break; }
      // case 'ObjectParameterError': { break; }
      // case 'OverwriteModelError': { break; }
      // case 'ParallelSaveError': { break; }
      // case 'StrictModeError': { break; }
      // case 'VersionError': { break; }
      default: {
        responseMessage(
          errorsList.error1003.message,
          errorsList.error1003.code,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
        break;
      }
    }
  }
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    readonly responseBuilderService: ResponseBuilderService,
    @Inject('winston')
    private readonly logger: Logger,
  ) {}
  catch(exception: InternalServerErrorException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    let status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    /**
     * @description Exception json response
     * @param message
     */
    const responseMessage = async (type, message) => {
      let responseBuilder;
      if (message === 'Unauthorized') {
        responseBuilder = await this.responseBuilderService.sendError(
          errorsList.error1008.message,
          errorsList.error1008.code,
        );
      } else if (message === "Cannot read property 'buffer' of undefined") {
        status = 400;
        responseBuilder = await this.responseBuilderService.sendError(
          errorsList.error1011.message,
          errorsList.error1011.code,
        );
      } else {
        responseBuilder = await this.responseBuilderService.sendError(
          errorsList.error1000.message + message,
          errorsList.error1000.code,
        );
      }
      this.logger.error({
        statusCode: status,
        path: request.url,
        errorType: type,
        errorMessage: message,
      });
      response.status(status).json(responseBuilder);
    };

    // Throw an exceptions for either
    // ValidationError, TypeError, CastError and Error
    if (exception.message) {
      if (exception.message.includes('Request failed with status code')) {
        status = +exception.message.slice(32);
        responseMessage('External request failed', exception.message);
      } else {
        responseMessage('Error', exception.message);
      }
    } else {
      responseMessage(exception.name, exception.message);
    }
  }
}
