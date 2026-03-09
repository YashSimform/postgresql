import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Laptop' })
  name: string;

  @ApiPropertyOptional({ example: 'A high-end laptop' })
  description?: string;

  @ApiProperty({ example: 999.99 })
  price: number;

  @ApiProperty({ example: 1 })
  category_id: number;
}
