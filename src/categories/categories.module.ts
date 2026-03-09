import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { databaseProviders } from '../config/database.config';

@Module({
  controllers: [CategoriesController],
  providers: [...databaseProviders, CategoriesService],
})
export class CategoriesModule {}
