import { Injectable, Logger } from '@nestjs/common';
import { SuppliersSeederService } from './services/suppliers.seeder';
import { CategoriesSeederService } from './services/categories.seeder';
import { ProductsSeederService } from './services/products.seeder';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private readonly suppliersSeeder: SuppliersSeederService,
    private readonly categoriesSeeder: CategoriesSeederService,
    private readonly productsSeeder: ProductsSeederService,
  ) {}

  async seedAll(): Promise<void> {
    this.logger.log('🌱 Starting database seeding...');

    try {
      await this.suppliersSeeder.seed();
      await this.categoriesSeeder.seed();
      await this.productsSeeder.seed();

      this.logger.log('All seeds completed successfully!');
    } catch (error) {
      this.logger.error('Seeding failed:', error);
      throw error;
    }
  }

  async clearAll(): Promise<void> {
    this.logger.log('Clearing all data...');

    try {
      await this.productsSeeder.clear();
      await this.categoriesSeeder.clear();
      await this.suppliersSeeder.clear();

      this.logger.log('All data cleared successfully!');
    } catch (error) {
      this.logger.error('Clearing failed:', error);
      throw error;
    }
  }

  async reseed(): Promise<void> {
    await this.clearAll();
    await this.seedAll();
  }
}
