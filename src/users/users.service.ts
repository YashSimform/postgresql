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
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  async onModuleInit() {
    try {
      await this.pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL
        )
      `);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to initialize users table: ${error}`,
      );
    }
  }

  async create(createUserDto: CreateUserDto): Promise<ApiResponse<UserEntity>> {
    try {
      const { name, email, password } = createUserDto;
      const result = await this.pool.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
        [name, email, password],
      );
      return { success: true, message: 'User created successfully', data: result.rows[0] };
    } catch (error) {
      throw new InternalServerErrorException(`Failed to create user: ${error}`);
    }
  }

  async findAll(): Promise<ApiResponse<UserEntity[]>> {
    try {
      const result = await this.pool.query('SELECT id, name, email FROM users');
      return { success: true, message: 'Users fetched successfully', data: result.rows };
    } catch (error) {
      throw new InternalServerErrorException(`Failed to fetch users: ${error}`);
    }
  }

  async findOne(id: number): Promise<ApiResponse<UserEntity>> {
    try {
      const result = await this.pool.query(
        'SELECT id, name, email FROM users WHERE id = $1',
        [id],
      );
      if (!result.rows[0]) throw new NotFoundException(`User #${id} not found`);
      return { success: true, message: 'User fetched successfully', data: result.rows[0] };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(`Failed to fetch user: ${error}`);
    }
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<ApiResponse<UserEntity>> {
    try {
      const fields = Object.keys(updateUserDto) as (keyof UpdateUserDto)[];
      if (fields.length === 0) return this.findOne(id);
      const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
      const values = [...fields.map((f) => updateUserDto[f]), id];
      const result = await this.pool.query(
        `UPDATE users SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`,
        values,
      );
      if (!result.rows[0]) throw new NotFoundException(`User #${id} not found`);
      return { success: true, message: 'User updated successfully', data: result.rows[0] };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(`Failed to update user: ${error}`);
    }
  }

  async remove(id: number): Promise<ApiResponse<null>> {
    try {
      const result = await this.pool.query(
        'DELETE FROM users WHERE id = $1 RETURNING id',
        [id],
      );
      if (result.rowCount === 0)
        throw new NotFoundException(`User #${id} not found`);
      return { success: true, message: `User #${id} deleted successfully`, data: null };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(`Failed to delete user: ${error}`);
    }
  }
}