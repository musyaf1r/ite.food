"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import type { MealPreferences, RecipeSuggestion } from "@/types/meal-plan";

const recipeSuggestionSchema = z.object({
  id: z.string(),
  name: z.string(),
  area: z.string().nullable(),
  category: z.string().nullable(),
  matchedIngredients: z.array(z.string()),
  ingredients: z.array(z.object({ name: z.string(), amount: z.string() })),
  instructions: z.array(z.string()),
  sourceUrl: z.string().nullable(),
  videoUrl: z.string().nullable(),
});

const responseSchema = z.union([
  z.object({ recipes: z.array(recipeSuggestionSchema) }),
  z.object({ error: z.string() }),
]);

export default function RecipeSuggestionsTab({ preferences, hidden }: {
  preferences: MealPreferences;
  hidden: boolean;
}) {
  const [recipes, setRecipes] = useState<RecipeSuggestion[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchRecipes = async () => {
    setLoading(true);
    setHasSearched(true);
    setError("");
    setRecipes([]);
    try {
      const response = await fetch("/api/recipes/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pantryIngredients: preferences.pantryIngredients,
          allergies: preferences.allergies,
          dislikedIngredients: preferences.dislikedIngredients,
        }),
      });
      const parsed = responseSchema.safeParse(await response.json());
      if (!parsed.success) throw new Error("Respons pencarian resep tidak valid.");
      if (!response.ok) {
        throw new Error("error" in parsed.data ? parsed.data.error : "Pencarian resep gagal.");
      }
      if ("error" in parsed.data) throw new Error(parsed.data.error);
      setRecipes(parsed.data.recipes);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Pencarian resep gagal.");
    } finally {
      setLoading(false);
    }
  };

  return <section className="dashboard-section suggestions-section" hidden={hidden} aria-busy={loading}>
    <div className="section-heading">
      <div>
        <h2>Resep dari bahan dapur</h2>
        <p>Rekomendasi gratis yang dicari dari bahan pilihanmu.</p>
      </div>
    </div>
    <p className="suggestion-note">
      Pencarian menggabungkan hasil hingga tiga bahan dapur yang didukung. Tiap resep menampilkan bahan yang cocok, tidak selalu semua pilihanmu. Resep sumber dapat berbahasa Inggris dan tidak mencantumkan harga atau kalori. Hasil alergi disaring dari daftar bahan yang tersedia, jadi periksa kembali resep aslinya.
    </p>
    <div className="suggestion-actions">
      <button
        type="button"
        className="button button-primary"
        onClick={searchRecipes}
        disabled={loading || preferences.pantryIngredients.length === 0}
      >
        <Search size={16} aria-hidden="true" />
        {loading ? "Mencari resep..." : "Cari resep dari bahan"}
      </button>
      {preferences.pantryIngredients.length === 0 && <span className="field-hint">Pilih bahan di langkah Bahan dapur terlebih dahulu.</span>}
    </div>
    {error && <p className="error-message" role="alert">{error}</p>}
    {loading && <p className="suggestion-status" role="status">Sedang mencari resep yang cocok.</p>}
    {!loading && !error && hasSearched && recipes.length === 0 && <div className="empty-state">
      <Search size={22} aria-hidden="true" />
      <strong>Belum ada resep yang cocok</strong>
      <span>Coba bahan dapur lain yang dikenal TheMealDB.</span>
    </div>}
    {!loading && !error && !hasSearched && <div className="empty-state">
      <Search size={22} aria-hidden="true" />
      <strong>Mulai dari bahan yang kamu punya</strong>
      <span>Pencarian resep akan memakai bahan yang dipilih di formulir.</span>
    </div>}
    {recipes.length > 0 && <div className="suggestion-list">
      {recipes.map((recipe) => <article className="suggestion-item" key={recipe.id}>
        <h3>{recipe.name}</h3>
        {(recipe.area || recipe.category) && <p className="suggestion-meta">{[recipe.area, recipe.category].filter(Boolean).join(" · ")}</p>}
        <p className="suggestion-match"><strong>Bahan yang cocok:</strong> {recipe.matchedIngredients.join(", ")}</p>
        <details className="suggestion-details">
          <summary>Lihat bahan dan langkah</summary>
          <div className="suggestion-detail-content">
            <h4>Bahan</h4>
            {recipe.ingredients.length > 0
              ? <ul>{recipe.ingredients.map((ingredient, index) => <li key={`${ingredient.name}-${index}`}>{ingredient.amount ? `${ingredient.amount} ` : ""}{ingredient.name}</li>)}</ul>
              : <p>Bahan tidak tersedia dari sumber.</p>}
            <h4>Langkah memasak</h4>
            {recipe.instructions.length > 0
              ? <ol>{recipe.instructions.map((step, index) => <li key={index}>{step}</li>)}</ol>
              : <p>Instruksi tidak tersedia dari sumber.</p>}
          </div>
        </details>
        <div className="suggestion-links">
          {recipe.sourceUrl && <a href={recipe.sourceUrl} target="_blank" rel="noreferrer">Buka resep asli</a>}
          {recipe.videoUrl && <a href={recipe.videoUrl} target="_blank" rel="noreferrer">Tonton video resep</a>}
        </div>
      </article>)}
    </div>}
    <p className="suggestion-attribution">Data resep dari <a href="https://www.themealdb.com/api.php" target="_blank" rel="noreferrer">TheMealDB</a>.</p>
  </section>;
}
