import { ApiProperty } from '@nestjs/swagger';

export class LoginPhoneDto {
  @ApiProperty({ default: '+380682686737' })
  phone: string;
}

export class CheckingCodeDto {
  @ApiProperty({ default: '+380682686737' })
  phone: string;
  @ApiProperty({ default: '1234' })
  otp_code: string;
}
