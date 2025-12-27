import { EventType } from '@prisma/client';

export const eventMap = {
  [EventType.PRODUCT_CREATED]: 'product_created',
  [EventType.PRODUCT_UPDATED]: 'product_updated',
  [EventType.PRODUCT_DELETED]: 'product_deleted',
  [EventType.VARIANT_CREATED]: 'variant_created',
  [EventType.VARIANT_UPDATED]: 'variant_updated',
  [EventType.VARIANT_DELETED]: 'variant_deleted',
};
