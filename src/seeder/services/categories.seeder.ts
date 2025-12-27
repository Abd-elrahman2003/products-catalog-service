import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface CategoryData {
  name: string;
  slug: string;
  parentId: number | null;
  children?: { name: string; slug: string }[];
}

@Injectable()
export class CategoriesSeederService {
  private readonly logger = new Logger(CategoriesSeederService.name);

  constructor(private readonly prisma: PrismaService) {}

  async seed(): Promise<void> {
    const categories: CategoryData[] = [
      {
        name: 'Electronics',
        slug: 'electronics',
        parentId: null,
        children: [
          { name: 'Smartphones', slug: 'smartphones' },
          { name: 'Laptops', slug: 'laptops' },
          { name: 'Tablets', slug: 'tablets' },
          { name: 'Desktops', slug: 'desktops' },
        ],
      },
      {
        name: 'Clothing',
        slug: 'clothing',
        parentId: null,
        children: [
          { name: 'T-Shirts', slug: 't-shirts' },
          { name: 'Jeans', slug: 'jeans' },
        ],
      },
      { name: 'Books', slug: 'books', parentId: null },
      { name: 'Movies', slug: 'movies', parentId: null },
      { name: 'Music', slug: 'music', parentId: null },
      { name: 'Games', slug: 'games', parentId: null },
      { name: 'Toys', slug: 'toys', parentId: null },
      { name: 'Other', slug: 'other', parentId: null },
    ];

    this.logger.log('Seeding categories...');

    for (const category of categories) {
      await this.prisma.category.create({
        data: {
          name: category.name,
          slug: category.slug,
          parentId: category.parentId,
          children: {
            createMany: {
              data:
                category.children?.map((child) => ({
                  name: child.name,
                  slug: child.slug,
                })) || [],
            },
          },
        },
      });
    }

    this.logger.log(`✅ Seeded ${categories.length} categories`);
  }

  async clear(): Promise<void> {
    this.logger.log('Clearing categories...');
    // Delete children first, then parents
    await this.prisma.category.deleteMany({
      where: { parentId: { not: null } },
    });
    await this.prisma.category.deleteMany({ where: { parentId: null } });
    this.logger.log('✅ Cleared all categories');
  }
}
