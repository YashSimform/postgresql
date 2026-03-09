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
import { CategoryEntity } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  async onModuleInit() {
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS categories (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) UNIQUE NOT NULL,
          description TEXT DEFAULT ''
        )
      `);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to initialize categories table: ${error}`,
      );
    }
  }

  async create(
    createCategoryDto: CreateCategoryDto,
  ): Promise<ApiResponse<CategoryEntity>> {
    try {
      const { name, description = '' } = createCategoryDto;
      const result = await this.pool.query(
        'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
        [name, description],
      );
      return {
        success: true,
        message: 'Category created successfully',
        data: result.rows[0],
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to create category: ${error}`,
      );
    }
  }

  async findAll(): Promise<ApiResponse<CategoryEntity[]>> {
    try {
      const result = await this.pool.query(
        'SELECT * FROM categories ORDER BY id ASC',
      );
      return {
        success: true,
        message: 'Categories fetched successfully',
        data: result.rows,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to fetch categories: ${error}`,
      );
    }
  }

  async findOne(id: number): Promise<ApiResponse<CategoryEntity>> {
    try {
      const result = await this.pool.query(
        'SELECT * FROM categories WHERE id = $1',
        [id],
      );
      if (!result.rows[0])
        throw new NotFoundException(`Category #${id} not found`);
      return {
        success: true,
        message: 'Category fetched successfully',
        data: result.rows[0],
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `Failed to fetch category: ${error}`,
      );
    }
  }

  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<ApiResponse<CategoryEntity>> {
    try {
      const fields = Object.keys(updateCategoryDto) as (keyof UpdateCategoryDto)[];
      if (fields.length === 0) return this.findOne(id);
      const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const values = [...fields.map((f) => updateCategoryDto[f]), id];
      const result = await this.pool.query(
        `UPDATE categories SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`,
        values,
      );
      if (!result.rows[0])
        throw new NotFoundException(`Category #${id} not found`);
      return {
        success: true,
        message: 'Category updated successfully',
        data: result.rows[0],
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `Failed to update category: ${error}`,
      );
    }
  }

  async remove(id: number): Promise<ApiResponse<null>> {
    try {
      const result = await this.pool.query(
        'DELETE FROM categories WHERE id = $1 RETURNING id',
        [id],
      );
      if (result.rowCount === 0)
        throw new NotFoundException(`Category #${id} not found`);
      return {
        success: true,
        message: `Category #${id} deleted successfully`,
        data: null,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `Failed to delete category: ${error}`,
      );
    }
  }
}
