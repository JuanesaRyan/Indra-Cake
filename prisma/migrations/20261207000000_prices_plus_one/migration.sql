-- Owner: raise every price by Rp 1 (49.999 -> 50.000, 124.999 -> 125.000, 399.999 -> 400.000).
-- Only touches prices ending in 999, so admin-entered round prices are left alone.
-- Undo: UPDATE "Product" SET "basePrice" = "basePrice" - 1 WHERE "basePrice" % 1000 = 0 AND "basePrice" > 0;
UPDATE "Product" SET "basePrice" = "basePrice" + 1 WHERE "basePrice" % 1000 = 999;
