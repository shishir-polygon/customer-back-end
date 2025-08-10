import { ApiProperty } from '@nestjs/swagger';

export class PublicFileDto {
  @ApiProperty()
  id: number;
  @ApiProperty()
  url: string;
  @ApiProperty()
  key: string;
}
