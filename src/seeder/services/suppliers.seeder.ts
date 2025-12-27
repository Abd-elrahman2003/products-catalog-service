import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SuppliersSeederService {
  private readonly logger = new Logger(SuppliersSeederService.name);

  constructor(private readonly prisma: PrismaService) {}

  async seed(): Promise<void> {
    const suppliers = [
      { name: 'Aladdin' },
      { name: 'Emaar' },
      { name: 'Mohamed Ali' },
      { name: 'Ahmed Mohamed' },
    ];

    this.logger.log('Seeding suppliers...');

    await this.prisma.supplier.createMany({
      data: suppliers,
      skipDuplicates: true,
    });

    this.logger.log(`✅ Seeded ${suppliers.length} suppliers`);
  }

  async clear(): Promise<void> {
    this.logger.log('Clearing suppliers...');
    await this.prisma.supplier.deleteMany();
    this.logger.log('✅ Cleared all suppliers');
  }
}
