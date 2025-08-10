import { ApiProperty } from '@nestjs/swagger';

export class ChangeStatusRestaurantDto {
  @ApiProperty({ default: 'approved' })
  status: string;
}
