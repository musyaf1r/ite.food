-- CreateTable
CREATE TABLE "Recipe" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mealTimes" TEXT[],
    "allergens" TEXT[],
    "diets" TEXT[],
    "vibes" TEXT[],
    "tools" TEXT[],
    "ingredients" JSONB NOT NULL,
    "steps" TEXT[],
    "estimatedPrice" INTEGER NOT NULL,
    "calories" INTEGER NOT NULL,
    "servings" INTEGER NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recipe_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Recipe_name_key" ON "Recipe"("name");
