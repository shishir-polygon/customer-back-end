import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ResponseBuilderService } from '../responseBuilder/responseBuilder.service';
import { ResponseBuilder } from '../responseBuilder/responseBuilder';
import { sendSms, generateSmsCode } from '../helpers/sms';
import { errorsList } from '../config/errorsList';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { CustomersService } from '../customers/customers.service';

@Injectable()
export class AuthService {
  phoneAndCode: any = {};
  constructor(
    private customersService: CustomersService,
    readonly responseBuilderService: ResponseBuilderService,
    private jwtService: JwtService,
  ) {}

  async login(id: string) {
    const payload = { id };
    return this.jwtService.sign(payload);
  }

  async getRefreshToken(id: string) {
    const payload = { id };
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d',
    });
    return refreshToken;
  }

  async addRefreshToken(user: any, refreshToken: string) {
    if (!user.refreshTokens) user.refreshTokens = [];
    if (user.refreshTokens.length) {
      const validRefreshTokens = [];
      user.refreshTokens.forEach((refreshToken) => {
        const decodedToken = this.jwtService.decode(refreshToken);
        const exp = decodedToken['exp'];
        const expirationDateFromToken = new Date(exp * 1000);
        if (expirationDateFromToken >= new Date()) {
          validRefreshTokens.push(refreshToken);
        }
      });
      user.refreshTokens = validRefreshTokens;
    }
    user.refreshTokens.push(refreshToken);
    await user.save();
    return user;
  }

  async refreshToken(req, refreshTokenDto: RefreshTokenDto) {
    const header = req.headers.authorization;
    if (!refreshTokenDto.refreshToken) {
      const response: ResponseBuilder = await this.responseBuilderService.sendError(
        errorsList.error1009.message,
        errorsList.error1009.code,
      );
      return response;
    }
    try {
      if (typeof header !== 'undefined') {
        const bearer = header.split(' ');
        const oldToken = bearer[1];
        const verifiedRefreshToken = this.jwtService.verify(
          refreshTokenDto.refreshToken,
          {
            secret: process.env.JWT_REFRESH_SECRET,
          },
        );
        if (!verifiedRefreshToken) throw new UnauthorizedException();
        const decodedToken = this.jwtService.decode(oldToken);
        const userId = decodedToken['id'];
        const user = await this.customersService.findByIdAndRefreshToken(
          userId,
          refreshTokenDto.refreshToken,
        );
        if (!user) throw new UnauthorizedException();
        const indexOfToken = user.refreshTokens.indexOf(
          refreshTokenDto.refreshToken,
        );
        if (indexOfToken > -1) {
          user.refreshTokens.splice(indexOfToken, 1);
        }
        await user.save();
        const access_token = await this.login(user._id);
        const refresh_token = await this.getRefreshToken(user._id);
        await this.addRefreshToken(user, refresh_token);
        const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
          { access_token, refresh_token },
        );
        return response;
      } else {
        const response: ResponseBuilder = await this.responseBuilderService.sendError(
          errorsList.error1010.message,
          errorsList.error1010.code,
        );
        return response;
      }
    } catch (e) {
      throw new UnauthorizedException();
    }
  }

  async sendSms(phone_number): Promise<any> {
    if (!phone_number) {
      return this.responseBuilderService.sendError(
        errorsList.error1011.message,
        errorsList.error1011.code,
      );
    }
    const otp_code = generateSmsCode();
    const customerByPhone = await this.customersService.findOneByPhoneAndUpdateCode(
      phone_number,
      otp_code,
    );
    if (!customerByPhone) {
      await this.customersService.create(
        {
          phone: phone_number,
          name: null,
        },
        otp_code,
      );
    }
    let resultBody;
    if (process.env.NODE_ENV !== 'test') {
      const result = await sendSms(phone_number, otp_code);
      resultBody = result.body;
    }
    console.log('resultBody ', resultBody);
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      otp_code,
    );
    return response;
  }

  async checkingCode(phone_number, otp_code): Promise<any> {
    if (!phone_number || !otp_code) {
      return this.responseBuilderService.sendError(
        errorsList.error1011.message,
        errorsList.error1011.code,
      );
    }
    const customerByPhone = await this.customersService.findOneByPhone(
      phone_number,
    );
    if (!customerByPhone) {
      return this.responseBuilderService.sendError(
        errorsList.error1001.message,
        errorsList.error1001.code,
      );
    }
    if (otp_code !== customerByPhone.code) {
      return this.responseBuilderService.sendError(
        errorsList.error1011.message,
        errorsList.error1011.code,
      );
    }
    if (customerByPhone.verified === false) {
      await this.customersService.changeStatus(phone_number);
    }
    const access_token = await this.login(customerByPhone._id);
    const refresh_token = await this.getRefreshToken(customerByPhone._id);
    await this.addRefreshToken(customerByPhone, refresh_token);
    const response: ResponseBuilder = await this.responseBuilderService.sendSuccess(
      { access_token, refresh_token },
    );
    return response;
  }
}
