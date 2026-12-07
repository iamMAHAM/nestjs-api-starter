-- Better Auth requires `user.name`. Backfill rows created while it was
-- nullable before adding the constraint. `name` is public (other users see
-- it) while `email` is not, so the placeholder must not be derived from it.
UPDATE "user" SET "name" = 'User' WHERE "name" IS NULL;

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "name" SET NOT NULL;
