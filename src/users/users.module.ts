import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { databaseProviders } from '../config/database.config';

@Module({
  controllers: [UsersController],
  providers: [...databaseProviders, UsersService],
})
export class UsersModule {}