import {
  Injectable,
  Inject,
  OnModuleInit,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../config/database.config';
import { ApiResponse } from '../common/interfaces/response.interface';
import { ProductWithRelations } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

const PRODUCT_JOIN_QUERY = `
  SELECT
    p.*,
    c.name   AS category_name,
    c.description AS category_description,
    u.name   AS user_name,
    u.email  AS user_email
  FROM products p
  INNER JOIN categories c ON p.category_id = c.id
  INNER JOIN users      u ON p.user_id     = u.id
`;

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  async onModuleInit() {
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS products (
          id          SERIAL PRIMARY KEY,
          name        VARCHAR(255) NOT NULL,
          description TEXT DEFAULT '',
          price       NUMERIC(10, 2) NOT NULL,
          category_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
          user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at  TIMESTAMP DEFAULT NOW()
        )
      `);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to initialize products table: ${error}`,
      );
    }
  }

  async create(
    createProductDto: CreateProductDto,
    userId: number,
  ): Promise<ApiResponse<ProductWithRelations>> {
    try {
      const { name, description = '', price, category_id } = createProductDto;
      const inserted = await this.pool.query(
        `INSERT INTO products (name, description, price, category_id, user_id)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [name, description, price, category_id, userId],
      );
      const result = await this.pool.query(
        `${PRODUCT_JOIN_QUERY} WHERE p.id = $1`,
        [inserted.rows[0].id],
      );
      return {
        success: true,
        message: 'Product created successfully',
        data: result.rows[0],
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to create product: ${error}`,
      );
    }
  }

  async findAll(): Promise<ApiResponse<ProductWithRelations[]>> {
    try {
      const result = await this.pool.query(
        `${PRODUCT_JOIN_QUERY} ORDER BY p.id ASC`,
      );
      return {
        success: true,
        message: 'Products fetched successfully',
        data: result.rows,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to fetch products: ${error}`,
      );
    }
  }

  async findOne(id: number): Promise<ApiResponse<ProductWithRelations>> {
    try {
      const result = await this.pool.query(
        `${PRODUCT_JOIN_QUERY} WHERE p.id = $1`,
        [id],
      );
      if (!result.rows[0])
        throw new NotFoundException(`Product #${id} not found`);
      return {
        success: true,
        message: 'Product fetched successfully',
        data: result.rows[0],
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `Failed to fetch product: ${error}`,
      );
    }
  }

  async findByCategory(
    categoryId: number,
  ): Promise<ApiResponse<ProductWithRelations[]>> {
    try {
      const result = await this.pool.query(
        `${PRODUCT_JOIN_QUERY} WHERE p.category_id = $1 ORDER BY p.id ASC`,
        [categoryId],
      );
      return {
        success: true,
        message: `Products for category #${categoryId} fetched successfully`,
        data: result.rows,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to fetch products by category: ${error}`,
      );
    }
  }

  async findByUser(
    userId: number,
  ): Promise<ApiResponse<ProductWithRelations[]>> {
    try {
      const result = await this.pool.query(
        `${PRODUCT_JOIN_QUERY} WHERE p.user_id = $1 ORDER BY p.id ASC`,
        [userId],
      );
      return {
        success: true,
        message: `Products for user #${userId} fetched successfully`,
        data: result.rows,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to fetch products by user: ${error}`,
      );
    }
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
    userId: number,
  ): Promise<ApiResponse<ProductWithRelations>> {
    try {
      const existing = await this.pool.query(
        'SELECT user_id FROM products WHERE id = $1',
        [id],
      );
      if (!existing.rows[0])
        throw new NotFoundException(`Product #${id} not found`);
      if (existing.rows[0].user_id !== userId)
        throw new NotFoundException(`You can only update your own products`);

      const fields = Object.keys(updateProductDto) as (keyof UpdateProductDto)[];
      if (fields.length === 0) return this.findOne(id);
      const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const values = [...fields.map((f) => updateProductDto[f]), id];
      await this.pool.query(
        `UPDATE products SET ${setClause} WHERE id = $${fields.length + 1}`,
        values,
      );
      return this.findOne(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `Failed to update product: ${error}`,
      );
    }
  }

  async remove(id: number, userId: number): Promise<ApiResponse<null>> {
    try {
      const existing = await this.pool.query(
        'SELECT user_id FROM products WHERE id = $1',
        [id],
      );
      if (!existing.rows[0])
        throw new NotFoundException(`Product #${id} not found`);
      if (existing.rows[0].user_id !== userId)
        throw new NotFoundException(`You can only delete your own products`);

      await this.pool.query('DELETE FROM products WHERE id = $1', [id]);
      return {
        success: true,
        message: `Product #${id} deleted successfully`,
        data: null,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `Failed to delete product: ${error}`,
      );
    }
  }
}
