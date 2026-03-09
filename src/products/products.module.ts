import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { databaseProviders } from '../config/database.config';

@Module({
  controllers: [ProductsController],
  providers: [...databaseProviders, ProductsService],
})
export class ProductsModule {}
