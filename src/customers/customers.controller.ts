import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  HttpStatus,
  Req,
  Res,
  UseGuards,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { CustomersService } from './customers.service';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { ResponseBuilder } from '../responseBuilder/responseBuilder';

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @ApiOperation({ summary: 'Fetch all customers router' })
  @ApiResponse({
    status: 200,
    description: 'Fetch all customers',
  })
  @Get()
  async findAll(@Res() res: Response) {
    const response: ResponseBuilder = await this.customersService.findAll();
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'Fetch customer by id router' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Fetch customers by id',
  })
  @ApiNotFoundResponse({
    description: 'Customer not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Cast to ObjectId failed',
  })
  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  async findOne(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id') id: string,
  ) {
    const { user }: any = req;
    const response: ResponseBuilder = await this.customersService.findOne(
      id,
      user.data._id,
    );
    if (!response.result)
      return res.status(HttpStatus.NOT_FOUND).json(response);
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'Update customer by id router' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Update customer by id',
  })
  @ApiNotFoundResponse({
    description: 'Customer not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Cast to ObjectId failed',
  })
  @UseGuards(AuthGuard('jwt'))
  @Put(':id')
  async update(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    const { user }: any = req;
    const response: ResponseBuilder = await this.customersService.update(
      id,
      updateCustomerDto,
      user.data._id,
    );
    if (!response.result) {
      return res.status(HttpStatus.NOT_FOUND).json(response);
    }
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({ summary: 'Delete customer by id router' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Delete customer by id',
  })
  @ApiNotFoundResponse({
    description: 'Customer not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Cast to ObjectId failed',
  })
  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  async remove(
    @Req() req: Request,
    @Res() res: Response,
    @Param('id') id: string,
  ) {
    const { user }: any = req;
    const response: ResponseBuilder = await this.customersService.remove(
      id,
      user.data._id,
    );
    if (!response.result) {
      return res.status(HttpStatus.NOT_FOUND).json(response);
    }
    return res.status(HttpStatus.OK).json(response);
  }

  @ApiOperation({
    summary:
      'Upload user avatar to S3 url: https://panda-back-end.s3.eu-west-2.amazonaws.com/',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description:
      'Upload new avatar. S3 url: https://panda-back-end.s3.eu-west-2.amazonaws.com/',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/avatar')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() avatar: Express.Multer.File,
    @Param('id') id: string,
  ) {
    const { user }: any = req;
    const response = await this.customersService.addAvatar(
      id,
      user,
      avatar.buffer,
      avatar.originalname,
      avatar.mimetype,
    );
    if (!response.result)
      return res.status(HttpStatus.BAD_REQUEST).json(response);
    return res.status(HttpStatus.OK).json(response);
  }
}
