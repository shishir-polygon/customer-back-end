import {
  Controller,
  Post,
  Body,
  Get,
  Request,
  UseGuards,
  Res,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiResponse,
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Logger } from 'winston';
import { AuthService } from './auth.service';
import { ResponseBuilder } from '../responseBuilder/responseBuilder';
import { LoginPhoneDto, CheckingCodeDto } from './dto/login-phone.dto';
import { errorsList } from '../config/errorsList';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @Inject('winston')
    private readonly logger: Logger,
  ) {}

  @ApiOperation({ summary: 'Send sms code' })
  @ApiResponse({
    status: 200,
    description: 'Sms code successfully sended.',
    type: ResponseBuilder,
  })
  @Post('sendCode')
  public async login(
    @Request() req,
    @Res() res,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    @Body() loginPhoneDto: LoginPhoneDto,
  ): Promise<any> {
    const sendSms = await this.authService.sendSms(loginPhoneDto.phone);
    if (!sendSms.result)
      return res.status(HttpStatus.BAD_REQUEST).json(sendSms);
    return res.status(HttpStatus.OK).json(sendSms);
  }

  @ApiOperation({ summary: 'Checking sms code' })
  @ApiResponse({
    status: 200,
    description: 'Sms code successfully checked.',
    type: ResponseBuilder,
  })
  @Post('checkingCode')
  public async checkingCode(
    @Request() req,
    @Res() res,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    @Body() checkingCodeDto: CheckingCodeDto,
  ): Promise<any> {
    const checkingCode = await this.authService.checkingCode(
      checkingCodeDto.phone,
      checkingCodeDto.otp_code,
    );
    if (!checkingCode.result) {
      if (checkingCode.error.code === errorsList.error1011.code)
        return res.status(HttpStatus.BAD_REQUEST).json(checkingCode);
      if (checkingCode.error.code === errorsList.error1001.code)
        return res.status(HttpStatus.NOT_FOUND).json(checkingCode);
    }
    return res.status(HttpStatus.OK).json(checkingCode);
  }

  @ApiOperation({ summary: 'For refresh jwt token' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'New token successfully refreshed.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
  })
  @Post('refresh')
  public async refresh(
    @Request() req,
    @Res() res,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<any> {
    const userUpdated = await this.authService.refreshToken(
      req,
      refreshTokenDto,
    );
    if (!userUpdated.result)
      return res.status(HttpStatus.BAD_REQUEST).json(userUpdated);
    return res.status(HttpStatus.OK).json(userUpdated);
  }

  @ApiOperation({ summary: 'Fetch my profile' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Fetch user by token',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  async getMe(@Request() req, @Res() res) {
    const { user } = req;
    this.logger.info(`path: ${req.path}, response: OK`);
    return res.status(HttpStatus.OK).json(user);
  }
}
