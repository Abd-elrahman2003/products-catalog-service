import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { SeederModule } from './seeder/seeder.module';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { ProcessorModule } from './processor/processor.module';
import { ElasticsearchCustomModule } from './elasticsearch-custom/elasticsearch-custom.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    PrismaModule,
    SeederModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    ProductsModule,
    ProcessorModule,
    ElasticsearchCustomModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
