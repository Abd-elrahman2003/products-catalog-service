// outbox/outbox.processor.ts
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { EventType, OutBoxStatus } from '@prisma/client';
import { ElasticDocument } from './processor.type';
import { eventMap } from './events-enum.map';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class OutboxProcessor {
  private readonly logger = new Logger(OutboxProcessor.name);
  private isProcessing = false;

  constructor(
    @Inject('ELASTICSEARCH_CLIENT') private readonly elastic: Client,
    private readonly prisma: PrismaService,
  ) {}

  @Cron('*/5 * * * * *')
  async handleOutbox() {
    // Skip if previous job is still running
    if (this.isProcessing) {
      this.logger.debug('Previous outbox job still running, skipping...');
      return;
    }

    this.isProcessing = true;
    try {
      const events = await this.prisma.outBox.findMany({
        where: {
          status: OutBoxStatus.PENDING,
        },
        take: 50,
      });

      if (!events.length) return;

      const ids: number[] = [];
      for (const event of events) {
        try {
          await this.processEvent(event.payload, event.event);
          ids.push(event.id);
        } catch (err) {
          this.logger.error(
            `Failed to process outbox event ${event.id}: ${err}`,
          );
          let retryCount = 0;
          while (retryCount < 3) {
            try {
              await this.processEvent(event.payload, event.event);
              ids.push(event.id);
              break;
            } catch (error) {
              this.logger.error(
                `Failed to process outbox event ${event.id} after ${retryCount} retries: ${error}`,
              );
              retryCount++;
            }
          }
          if (retryCount >= 3) {
            this.logger.error(
              `Failed to process outbox event ${event.id} after 3 retries`,
            );
            await this.prisma.outBox.update({
              where: { id: event.id },
              data: { status: OutBoxStatus.FAILED },
            });
          }
        }
      }

      await this.prisma.outBox.updateMany({
        where: {
          id: {
            in: ids,
          },
        },
        data: {
          status: OutBoxStatus.COMPLETED,
        },
      });
    } finally {
      this.isProcessing = false;
    }
  }

  sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async processEvent(payload: any, eventType: EventType) {
    await this.sleep(1000);
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;

    switch (eventType) {
      case EventType.PRODUCT_CREATED:
        const variants = data?.variants || [];
        if (variants.length === 0) {
          this.logger.warn('No variants found in payload');
          return;
        }
        const indexName = eventMap[EventType.PRODUCT_CREATED];
        const operations = variants.flatMap((v: any) => [
          { index: { _index: indexName, _id: `${data.product.id}-${v.sku}` } },
          {
            variantId: v.sku,
            productId: data.product.id,
            title: data.product?.name,
            categoryId: data.product?.category?.id,
            supplierId: data.product?.supplier?.id,
            category: data.product?.category?.name,
            supplier: data.product?.supplier?.name,
            price: v.price,
            attributes: v.attributes,
            salesCount: v.totalSales,
            popularityScore: v.totalViews,
          } as ElasticDocument,
        ]);

        await this.elastic.bulk({ operations });
        break;

      default:
        this.logger.warn(`Unknown event type: ${eventType}`);
    }
  }
}
