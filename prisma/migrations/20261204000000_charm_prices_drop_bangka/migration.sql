-- Charm pricing requested by the owner: Rp 50.000 -> Rp 49.999, Rp 400.000 -> Rp 399.999.
-- Option adjustments stay round, so Nastar 750 gr becomes 49.999 + 75.000 = 124.999.
UPDATE "Product" SET "basePrice" = "basePrice" - 1 WHERE "basePrice" > 0 AND "basePrice" % 1000 = 0;

-- Owner asked to remove the empty "Khas Bangka Belitung" category; kept if products were added to it.
DELETE FROM "ProductCategory" c
WHERE c."slug" = 'khas-bangka-belitung'
  AND NOT EXISTS (SELECT 1 FROM "Product" p WHERE p."categoryId" = c."id");
