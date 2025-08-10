import { PartialType } from '@nestjs/mapped-types';
import { CreateRestaurantDto } from './create-restaurant.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRestaurantDto extends PartialType(CreateRestaurantDto) {
  @ApiProperty({ default: 'Updated Restaurant Name' })
  name: string;
  @ApiProperty({ default: 'Updated Restaurant About' })
  about: string;
  @ApiProperty({ default: 'Updated Restaurant instagram link' })
  instagramLink: string;
  @ApiProperty({ default: 'Updated Restaurant google link' })
  googleLink: string;
  @ApiProperty({ default: 'Updated Restaurant open' })
  open: string;
  @ApiProperty({ default: 'Updated Restaurant close' })
  close: string;
}
