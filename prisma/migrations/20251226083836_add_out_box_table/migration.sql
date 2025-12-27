-- CreateEnum
CREATE TYPE "OutBoxStatus" AS ENUM ('PENDING', 'FAILED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED', 'VARIANT_CREATED', 'VARIANT_UPDATED', 'VARIANT_DELETED');

-- CreateTable
CREATE TABLE "out_box" (
    "id" SERIAL NOT NULL,
    "payload" JSONB NOT NULL,
    "event" "EventType" NOT NULL,
    "status" "OutBoxStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "out_box_pkey" PRIMARY KEY ("id")
);
