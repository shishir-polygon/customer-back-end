import { ApiProperty } from '@nestjs/swagger';

export class CreateRestaurantDto {
  @ApiProperty({ default: 'Restaurant Name' })
  name: string;
  @ApiProperty({ default: 'Restaurant About' })
  about: string;
  @ApiProperty({ default: 'Restaurant instagram link' })
  instagramLink: string;
  @ApiProperty({ default: 'Restaurant google link' })
  googleLink: string;
  @ApiProperty({ default: 'Restaurant open' })
  open: string;
  @ApiProperty({ default: 'Restaurant close' })
  close: string;
}
