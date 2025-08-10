import { Injectable, forwardRef, Inject } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { ResponseBuilderService } from '../responseBuilder/responseBuilder.service';
import { ResponseBuilder } from '../responseBuilder/responseBuilder';
import { errorsList } from '../config/errorsList';
import {
  Restaurant,
  RestaurantDocument,
  RestaurantStatus,
} from './restaurants.schema';
import { CustomersService } from '../customers/customers.service';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectModel(Restaurant.name)
    private restaurantModel: mongoose.Model<RestaurantDocument>,
    @Inject(forwardRef(() => CustomersService))
    private customersService: CustomersService,
    readonly responseBuilderService: ResponseBuilderService,
  ) {}

  async findAll(name: string, about: string): Promise<ResponseBuilder> {
    let restaurants: any;
    if (!name && !about) {
      restaurants = await this.restaurantModel
        .aggregate([
          { $match: { status: RestaurantStatus.Approved } },
          {
            $project: {
              name: 1,
              about: 1,
              instagramLink: 1,
              googleLink: 1,
              open: 1,
              close: 1,
              status: 1,
              _id: 1,
            },
          },
        ])
        .exec();
    } else if (name && !about) {
      restaurants = await this.restaurantModel
        .aggregate([
          {
            $match: {
              name: {
                $regex: name,
                $options: 'i',
              },
              status: RestaurantStatus.Approved,
            },
          },
          {
            $project: {
              name: 1,
              about: 1,
              instagramLink: 1,
              googleLink: 1,
              open: 1,
              close: 1,
              status: 1,
              _id: 1,
            },
          },
        ])
        .exec();
    } else if (!name && about) {
      restaurants = await this.restaurantModel
        .aggregate([
          {
            $match: {
              about: {
                $regex: about,
                $options: 'i',
              },
              status: RestaurantStatus.Approved,
            },
          },
          {
            $project: {
              name: 1,
              about: 1,
              instagramLink: 1,
              googleLink: 1,
              open: 1,
              close: 1,
              status: 1,
              _id: 1,
            },
          },
        ])
        .exec();
    } else {
      restaurants = await this.restaurantModel
        .aggregate([
          {
            $match: {
              name: {
                $regex: name,
                $options: 'i',
              },
              about: {
                $regex: about,
                $options: 'i',
              },
              status: RestaurantStatus.Approved,
            },
          },
          {
            $project: {
              name: 1,
              about: 1,
              instagramLink: 1,
              googleLink: 1,
              open: 1,
              close: 1,
              status: 1,
              _id: 1,
            },
          },
        ])
        .exec();
    }
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      restaurants,
    );
    return response;
  }

  async findOne(id: string): Promise<ResponseBuilder> {
    const restaurant = await this.restaurantModel.findById(id).exec();
    if (!restaurant || restaurant.status !== RestaurantStatus.Approved) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      restaurant,
    );
    return response;
  }

  async addFavoriteRestaurant(
    restaurantId: string,
    customerId: string,
  ): Promise<ResponseBuilder> {
    const restaurant = await this.restaurantModel.findById(restaurantId).exec();
    if (!restaurant || restaurant.status !== RestaurantStatus.Approved) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    const customer = await this.customersService.addFavoriteRestaurant(
      restaurant,
      customerId,
    );
    if (!customer) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      customer,
    );
    return response;
  }

  async removeFavoriteRestaurant(
    restaurantId: string,
    customerId: string,
  ): Promise<ResponseBuilder> {
    const restaurant = await this.restaurantModel.findById(restaurantId).exec();
    if (!restaurant || restaurant.status !== RestaurantStatus.Approved) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    const customer = await this.customersService.removeFavoriteRestaurant(
      restaurant,
      customerId,
    );
    if (!customer) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      customer,
    );
    return response;
  }
}
