import { Controller, Get, Req, Res, HttpStatus, Inject } from '@nestjs/common';
import { ApiResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { Logger } from 'winston';
import { AppService } from './app.service';
import { ResponseBuilderService } from './responseBuilder/responseBuilder.service';
import { ResponseBuilder } from './responseBuilder/responseBuilder';

@ApiTags('home page')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    readonly responseBuilderService: ResponseBuilderService,
    @Inject('winston')
    private readonly logger: Logger,
  ) {}

  @ApiOperation({ summary: 'Fetch home page welcome message' })
  @ApiResponse({
    status: 200,
    description: 'Home page welcome message',
    type: ResponseBuilder,
  })
  @Get()
  async getHomePage(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<Response> {
    const data = this.appService.getHomePage();
    if (data === 'Panda customer api home page') {
      this.logger.info(`path: ${req.path}, response: OK`);
    }
    const response = await this.responseBuilderService.sendSuccess(data);
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'Internal router' })
  @Get('/favicon.ico')
  @ApiResponse({
    status: 204,
    description: 'No content',
  })
  favicon(@Res() res: Response): Response {
    return res.status(HttpStatus.NO_CONTENT).json();
  }
}
