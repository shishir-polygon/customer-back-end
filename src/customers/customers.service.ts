import { Injectable } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { ResponseBuilderService } from '../responseBuilder/responseBuilder.service';
import { ResponseBuilder } from '../responseBuilder/responseBuilder';
import { Customer, CustomerDocument } from './customers.schema';
import { errorsList } from '../config/errorsList';
import { FilesService } from '../files/files.service';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name)
    private customerModel: mongoose.Model<CustomerDocument>,
    readonly responseBuilderService: ResponseBuilderService,
    private readonly filesService: FilesService,
  ) {}

  async create(
    createCustomerDto: CreateCustomerDto,
    code: string,
  ): Promise<ResponseBuilder> {
    const userExist = await this.customerModel.exists({
      phone: createCustomerDto.phone,
    });
    if (userExist) {
      return this.responseBuilderService.sendError(
        errorsList.error1015.message,
        errorsList.error1015.code,
      );
    }
    const createdCustomer = new this.customerModel({
      ...createCustomerDto,
      verified: false,
      code,
    });
    const customer = await createdCustomer.save();
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      customer,
    );
    return response;
  }

  async findAll() {
    const customers = await this.customerModel.find(
      {},
      { _id: 1, phone: 1, name: 1, verified: 1, avatar: 1 },
    );
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      customers,
    );
    return response;
  }

  async findOne(id: string, userId: string) {
    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    if (id !== userId.toString()) {
      return this.responseBuilderService.sendError(
        errorsList.error1013.message,
        errorsList.error1013.code,
      );
    }
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      customer,
    );
    return response;
  }

  async update(
    id: string,
    updateCustomerDto: UpdateCustomerDto,
    userId: string,
  ) {
    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    if (id !== userId.toString()) {
      return this.responseBuilderService.sendError(
        errorsList.error1013.message,
        errorsList.error1013.code,
      );
    }
    if (updateCustomerDto.name) customer.name = updateCustomerDto.name;
    const savedCustomer = await customer.save();
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      savedCustomer,
    );
    return response;
  }

  async remove(id: string, userId: string) {
    const customerInDb = await this.customerModel.findById(id).exec();
    if (!customerInDb) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    if (id !== userId.toString()) {
      return this.responseBuilderService.sendError(
        errorsList.error1013.message,
        errorsList.error1013.code,
      );
    }
    if (customerInDb.avatar) {
      await this.filesService.deleteFile(customerInDb.avatar);
    }
    const customer = await this.customerModel.findByIdAndDelete(id).exec();
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      customer,
    );
    return response;
  }

  async findOneByPhoneAndUpdateCode(phone: string, code: string) {
    const customer = await this.customerModel
      .findOneAndUpdate({ phone: phone }, { code: code })
      .exec();
    return customer;
  }

  async findOneByPhone(phone: string) {
    const customer = await this.customerModel.findOne({ phone: phone }).exec();
    return customer;
  }

  async changeStatus(phone: string) {
    const customer = await this.customerModel
      .findOneAndUpdate({ phone: phone }, { verified: true })
      .exec();
    return customer;
  }

  async findByIdAndRefreshToken(_id: string, refreshToken: string) {
    const customer = await this.customerModel
      .findOne({ _id: _id, refreshTokens: refreshToken })
      .exec();
    return customer;
  }

  async findById(id: string) {
    const customer = await this.customerModel.findById(id).exec();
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

  async addAvatar(
    id: string,
    userLogin: ResponseBuilder,
    imageBuffer: Buffer,
    filename: string,
    mimetype: string,
  ) {
    if (
      mimetype !== 'image/gif' &&
      mimetype !== 'image/png' &&
      mimetype !== 'image/bmp' &&
      mimetype !== 'image/jpeg'
    )
      return this.responseBuilderService.sendError(
        errorsList.error1006.message,
        errorsList.error1006.code,
      );
    const source = 'CustomerAvatar';
    const customer = await this.customerModel.findById(id).exec();
    if (!customer) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    if (id !== userLogin.data._id.toString()) {
      return this.responseBuilderService.sendError(
        errorsList.error1013.message,
        errorsList.error1013.code,
      );
    }
    if (customer.avatar) {
      await this.filesService.deleteFile(customer.avatar);
    }
    const avatar: any = await this.filesService.uploadPublicFile(
      imageBuffer,
      filename,
      mimetype,
      source,
    );
    customer.avatar = avatar.key;
    await customer.save();
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      avatar.key,
    );
    return response;
  }

  async addFavoriteRestaurant(
    restaurant,
    customerId: string,
  ): Promise<Customer> {
    const customer = await this.customerModel.findById(customerId).exec();
    if (!customer) {
      return customer;
    }
    if (!customer.favoriteRestaurants) customer.favoriteRestaurants = [];
    if (!customer.favoriteRestaurants.includes(restaurant._id)) {
      customer.favoriteRestaurants.push(restaurant._id);
      await customer.save();
    }
    return customer;
  }

  async removeFavoriteRestaurant(
    restaurant,
    customerId: string,
  ): Promise<Customer> {
    const customer = await this.customerModel.findById(customerId).exec();
    if (!customer) {
      return customer;
    }
    const indexOfToken = customer.favoriteRestaurants.indexOf(restaurant._id);
    if (indexOfToken > -1) {
      customer.favoriteRestaurants.splice(indexOfToken, 1);
    } else {
      return;
    }
    await customer.save();
    return customer;
  }
}
