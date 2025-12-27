-- DropIndex
DROP INDEX "variants_product_id_idx";

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "total_sales" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "total_views" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "variants" ADD COLUMN     "total_views" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "variants_total_views_idx" ON "variants"("total_views");
