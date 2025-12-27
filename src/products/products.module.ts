import { Module } from '@nestjs/common';
import { CreateProductHandler } from './commands/create-product.handler';
import { SearchProductsHandler } from './queries/search-products.handler';
import { ProductsController } from './products.controller';
import { CqrsModule } from '@nestjs/cqrs';
import { PrismaModule } from '../prisma/prisma.module';
import { ElasticsearchCustomModule } from '../elasticsearch-custom/elasticsearch-custom.module';

@Module({
  imports: [CqrsModule, PrismaModule, ElasticsearchCustomModule],
  controllers: [ProductsController],
  providers: [CreateProductHandler, SearchProductsHandler],
  exports: [],
})
export class ProductsModule {}
