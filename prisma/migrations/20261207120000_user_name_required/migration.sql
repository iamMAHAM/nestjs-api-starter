-- Better Auth requires `user.name`. Backfill rows created while it was
-- nullable from the local part of the email before adding the constraint.
UPDATE "user" SET "name" = split_part("email", '@', 1) WHERE "name" IS NULL;

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "name" SET NOT NULL;
