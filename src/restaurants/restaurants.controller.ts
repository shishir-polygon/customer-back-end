import {
  Controller,
  Get,
  Post,
  Param,
  HttpStatus,
  Req,
  Res,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { RestaurantsService } from './restaurants.service';
import { ResponseBuilder } from '../responseBuilder/responseBuilder';
import { errorsList } from '../config/errorsList';

@ApiTags('restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @ApiOperation({ summary: 'Fetch all restaurants router' })
  @ApiQuery({
    name: 'name',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'about',
    required: false,
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Fetch all restaurants',
  })
  @Get()
  async findAll(
    @Query('name') name: string,
    @Query('about') about: string,
    @Res() res: Response,
  ): Promise<Response> {
    const response: ResponseBuilder = await this.restaurantsService.findAll(
      name,
      about,
    );
    if (!response.result) {
      if (response.error.code === errorsList.error1001.code)
        return res.status(HttpStatus.NOT_FOUND).json(response);
      if (response.error.code === errorsList.error1011.code)
        return res.status(HttpStatus.BAD_REQUEST).json(response);
    }
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'Fetch restaurant by id router' })
  @ApiResponse({
    status: 200,
    description: 'Fetch restaurant by id',
  })
  @ApiNotFoundResponse({
    description: 'Restaurant not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Cast to ObjectId failed',
  })
  @Get(':id')
  async findOne(
    @Res() res: Response,
    @Param('id') id: string,
  ): Promise<Response> {
    const response: ResponseBuilder = await this.restaurantsService.findOne(id);
    if (!response.result)
      return res.status(HttpStatus.NOT_FOUND).json(response);
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'For add restaurant to favorite' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Restaurant added',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/addFavoriteRestaurant')
  async addFavoriteRestaurant(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<Response> {
    const { user }: any = req;
    const response: ResponseBuilder = await this.restaurantsService.addFavoriteRestaurant(
      id,
      user.data._id,
    );
    if (!response.result) {
      if (response.error.code === errorsList.error1001.code)
        return res.status(HttpStatus.NOT_FOUND).json(response);
      if (response.error.code === errorsList.error1014.code)
        return res.status(HttpStatus.BAD_REQUEST).json(response);
    }
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'For remove restaurant from favorite' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Restaurant removed',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/removeFavoriteRestaurant')
  async removeFavoriteRestaurant(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<Response> {
    const { user }: any = req;
    const response: ResponseBuilder = await this.restaurantsService.removeFavoriteRestaurant(
      id,
      user.data._id,
    );
    if (!response.result) {
      return res.status(HttpStatus.NOT_FOUND).json(response);
    }
    return res.status(HttpStatus.OK).json(response);
  }
}
