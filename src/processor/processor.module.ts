import { Module } from '@nestjs/common';
import { OutboxProcessor } from './outbox.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { ElasticsearchCustomModule } from '../elasticsearch-custom/elasticsearch-custom.module';

@Module({
  imports: [PrismaModule, ElasticsearchCustomModule],
  providers: [OutboxProcessor],
})
export class ProcessorModule {}
