import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CommandBus } from '@nestjs/cqrs';
import { CreateProductCommand } from '../../products/commands/create-product.command';

@Injectable()
export class ProductsSeederService {
  private readonly logger = new Logger(ProductsSeederService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly commandBus: CommandBus,
  ) {}

  async seed(): Promise<void> {
    this.logger.log('Seeding products...');

    const suppliers = await this.prisma.supplier.findMany();
    const categories = await this.prisma.category.findMany({
      where: { parentId: { not: null } },
    });

    if (suppliers.length === 0 || categories.length === 0) {
      this.logger.warn(
        'No suppliers or categories found. Please seed them first.',
      );
      return;
    }

    const products = [
      {
        name: 'iPhone 15 Pro',
        description: 'Latest Apple smartphone with A17 Pro chip',
        thumb: 'iphone-15-pro.jpg',
        supplierId: suppliers[0].id,
        categoryId:
          categories.find((c) => c.slug === 'smartphones')?.id ||
          categories[0].id,
        variants: [
          {
            sku: 'IP15P-128-BLK',
            price: 999.99,
            stock: 50,
            attributes: { color: 'Black', storage: '128GB' },
          },
          {
            sku: 'IP15P-256-BLK',
            price: 1099.99,
            stock: 30,
            attributes: { color: 'Black', storage: '256GB' },
          },
          {
            sku: 'IP15P-128-WHT',
            price: 999.99,
            stock: 40,
            attributes: { color: 'White', storage: '128GB' },
          },
        ],
      },
      {
        name: 'MacBook Pro 14"',
        description: 'Powerful laptop for professionals',
        thumb: 'macbook-pro-14.jpg',
        supplierId: suppliers[0].id,
        categoryId:
          categories.find((c) => c.slug === 'laptops')?.id || categories[0].id,
        variants: [
          {
            sku: 'MBP14-512-SLV',
            price: 1999.99,
            stock: 20,
            attributes: { color: 'Silver', storage: '512GB', ram: '16GB' },
          },
          {
            sku: 'MBP14-1TB-SLV',
            price: 2499.99,
            stock: 15,
            attributes: { color: 'Silver', storage: '1TB', ram: '32GB' },
          },
        ],
      },
      {
        name: 'Classic Cotton T-Shirt',
        description: 'Comfortable everyday cotton t-shirt',
        thumb: 'cotton-tshirt.jpg',
        supplierId: suppliers[1 % suppliers.length].id,
        categoryId:
          categories.find((c) => c.slug === 't-shirts')?.id || categories[0].id,
        variants: [
          {
            sku: 'TSH-RED-S',
            price: 24.99,
            stock: 100,
            attributes: { color: 'Red', size: 'S' },
          },
          {
            sku: 'TSH-RED-M',
            price: 24.99,
            stock: 150,
            attributes: { color: 'Red', size: 'M' },
          },
          {
            sku: 'TSH-RED-L',
            price: 24.99,
            stock: 120,
            attributes: { color: 'Red', size: 'L' },
          },
          {
            sku: 'TSH-BLU-M',
            price: 24.99,
            stock: 80,
            attributes: { color: 'Blue', size: 'M' },
          },
        ],
      },
      {
        name: 'Slim Fit Jeans',
        description: 'Modern slim fit denim jeans',
        thumb: 'slim-jeans.jpg',
        supplierId: suppliers[2 % suppliers.length].id,
        categoryId:
          categories.find((c) => c.slug === 'jeans')?.id || categories[0].id,
        variants: [
          {
            sku: 'JNS-BLU-30',
            price: 59.99,
            stock: 60,
            attributes: { color: 'Blue', waist: '30', length: '32' },
          },
          {
            sku: 'JNS-BLU-32',
            price: 59.99,
            stock: 75,
            attributes: { color: 'Blue', waist: '32', length: '32' },
          },
          {
            sku: 'JNS-BLK-32',
            price: 59.99,
            stock: 50,
            attributes: { color: 'Black', waist: '32', length: '32' },
          },
        ],
      },
    ];

    for (const product of products) {
      const command = new CreateProductCommand(
        product,
        product.variants.map((variant) => ({
          sku: variant.sku,
          price: variant.price,
          stock: variant.stock,
          attributes: variant.attributes,
          totalSales: variant.totalSales,
          totalViews: variant.totalViews,
        })),
      );
      await this.commandBus.execute(command);
    }

    this.logger.log(`✅ Seeded ${products.length} products with variants`);
  }

  async clear(): Promise<void> {
    this.logger.log('Clearing products and variants...');
    await this.prisma.variant.deleteMany();
    await this.prisma.product.deleteMany();
    await this.prisma.outBox.deleteMany();

    this.logger.log('Cleared all products and variants');
  }
}
