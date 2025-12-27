import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductCommand } from './create-product.command';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { EventType, OutBoxStatus } from '@prisma/client';

@CommandHandler(CreateProductCommand)
export class CreateProductHandler implements ICommandHandler<CreateProductCommand> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(command: CreateProductCommand): Promise<void> {
    const { product, variants } = command;

    await this.prisma.$transaction(async (tx) => {
      let totalSales = 0;
      let totalViews = 0;
      for (const variant of variants) {
        variant.totalSales = Math.floor(Math.random() * 1000);
        variant.totalViews = Math.floor(Math.random() * 1000);
        totalSales += variant.totalSales;
        totalViews += variant.totalViews;
      }

      const createdProduct = await tx.product.create({
        data: {
          name: product.name,
          description: product.description,
          thumb: product.thumb,
          supplierId: product.supplierId,
          categoryId: product.categoryId,
          totalSales: totalSales,
          totalViews: totalViews,
          variants: {
            createMany: {
              data: variants.map((v) => ({
                sku: v.sku,
                price: v.price,
                stock: v.stock,
                attributes: v.attributes,
                totalSales: v.totalSales,
                totalViews: v.totalViews,
              })),
            },
          },
        },
        include: {
          supplier: true,
          category: true,
        },
      });

      const createdVariants = await tx.variant.findMany({
        where: {
          productId: createdProduct.id,
        },
      });

      await tx.outBox.create({
        data: {
          status: OutBoxStatus.PENDING,
          payload: JSON.stringify({
            product: createdProduct,
            variants: createdVariants,
          }),
          event: EventType.PRODUCT_CREATED,
        },
      });
    });
  }
}
