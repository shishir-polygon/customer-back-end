import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ default: 'User Name' })
  name: string;
  @ApiProperty({ default: '380682686733' })
  phone: string;
}
