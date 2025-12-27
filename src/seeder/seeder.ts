import { NestFactory } from '@nestjs/core';
import { SeederModule } from './seeder.module';
import { SeederService } from './seeder.service';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('Seeder');
  const app = await NestFactory.createApplicationContext(SeederModule);

  try {
    const seederService = app.get(SeederService);
    const command = process.argv[2];

    switch (command) {
      case 'clear':
        await seederService.clearAll();
        break;
      case 'reseed':
        await seederService.reseed();
        break;
      default:
        await seederService.seedAll();
    }

    logger.log('🎉 Seeding completed!');
  } catch (error) {
    logger.error('Seeding failed', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

void bootstrap();
