-- Struck-through "normal" price shown above each real price, as a percentage on top (0 turns it off).
ALTER TABLE "BusinessSettings" ADD COLUMN "strikePercent" INTEGER NOT NULL DEFAULT 25;
