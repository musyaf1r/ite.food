CREATE TABLE "SavedRecipe" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sourceRecipeId" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedRecipe_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SavedRecipe_userId_sourceRecipeId_key"
ON "SavedRecipe"("userId", "sourceRecipeId");

CREATE INDEX "SavedRecipe_userId_createdAt_idx"
ON "SavedRecipe"("userId", "createdAt");

ALTER TABLE "SavedRecipe"
ADD CONSTRAINT "SavedRecipe_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
