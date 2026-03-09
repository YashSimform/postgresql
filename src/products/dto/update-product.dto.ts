import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProductDto {
  @ApiPropertyOptional({ example: 'Laptop' })
  name?: string;

  @ApiPropertyOptional({ example: 'A high-end laptop' })
  description?: string;

  @ApiPropertyOptional({ example: 999.99 })
  price?: number;

  @ApiPropertyOptional({ example: 1 })
  category_id?: number;
}
