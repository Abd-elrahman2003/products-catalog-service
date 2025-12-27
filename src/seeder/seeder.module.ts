import { Module } from '@nestjs/common';
import { SeederService } from './seeder.service';
import { SuppliersSeederService } from './services/suppliers.seeder';
import { CategoriesSeederService } from './services/categories.seeder';
import { ProductsSeederService } from './services/products.seeder';
import { ProductsModule } from '../products/products.module';
import { CqrsModule } from '@nestjs/cqrs';

@Module({
  imports: [ProductsModule, CqrsModule],
  providers: [
    SeederService,
    SuppliersSeederService,
    CategoriesSeederService,
    ProductsSeederService,
  ],
  exports: [SeederService],
})
export class SeederModule {}
