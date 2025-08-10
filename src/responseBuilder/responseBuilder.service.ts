import { Injectable } from '@nestjs/common';
import { ResponseBuilder } from './responseBuilder';

@Injectable()
export class ResponseBuilderService {
  async sendSuccess(data): Promise<ResponseBuilder> {
    const response = {
      result: true,
      error: {
        message: '',
        code: 0,
      },
      data,
    };
    return response;
  }

  async sendError(message, code): Promise<ResponseBuilder> {
    const response = {
      result: false,
      error: {
        message,
        code,
      },
      data: {},
    };
    return response;
  }
}
