-- Owner: the pineapple-shaped cookies are nastar in another shape, so show them on Kue Nastar.
INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder")
SELECT gen_random_uuid()::text, p."id", v.url, v.alt,
       (SELECT COALESCE(MAX(i."sortOrder"), -1) FROM "ProductImage" i WHERE i."productId" = p."id") + v.ord
FROM "Product" p
CROSS JOIN (VALUES
  ('/images/nastar-pineapple-tray.jpg', 'Nastar berbentuk nanas Indra Cake', 1),
  ('/images/pineapple-tart-wrapped.jpg', 'Nastar bentuk nanas dalam kemasan satuan', 2)
) AS v(url, alt, ord)
WHERE p."slug" = 'kue-nastar'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = v.url);
