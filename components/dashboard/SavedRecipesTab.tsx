"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import MaterialIcon from "@/components/MaterialIcon";
import { recipeSuggestionSchema } from "@/lib/validation";

const responseSchema = z.object({
  recipes: z.array(z.object({
    id: z.string(),
    recipe: recipeSuggestionSchema,
    createdAt: z.string(),
  })),
});

type SavedRecipeRow = z.infer<typeof responseSchema>["recipes"][number];

export default function SavedRecipesTab({ hidden, refreshKey, onRequireLogin }: {
  hidden: boolean;
  refreshKey: number;
  onRequireLogin: () => void;
}) {
  const [recipes, setRecipes] = useState<SavedRecipeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    if (hidden) return;
    let cancelled = false;
    void fetch("/api/saved-recipes")
      .then(async (response) => {
        const data = await response.json() as { recipes?: unknown; error?: string };
        if (response.status === 401) {
          if (!cancelled) setNeedsLogin(true);
          throw new Error(data.error || "Masuk untuk melihat menu tersimpan.");
        }
        if (!response.ok) throw new Error(data.error || "Gagal memuat menu tersimpan.");
        const parsed = responseSchema.safeParse(data);
        if (!parsed.success) throw new Error("Data menu tersimpan tidak valid.");
        if (!cancelled) {
          setRecipes(parsed.data.recipes);
          setError("");
          setNeedsLogin(false);
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : "Gagal memuat menu tersimpan.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hidden, refreshKey]);

  const deleteRecipe = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/saved-recipes/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Gagal menghapus menu.");
      setRecipes((current) => current.filter((item) => item.id !== id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal menghapus menu.");
    } finally {
      setBusyId(null);
    }
  };

  return <section className="dashboard-section saved-recipes-section" hidden={hidden}>
    <div className="section-heading">
      <div>
        <h2>Menu tersimpan</h2>
        <p>Hanya menu yang kamu pilih dan simpan yang tercatat di sini.</p>
      </div>
    </div>
    {error && <p className="error-message" role="alert"><MaterialIcon name="error" />{error}</p>}
    {needsLogin && <button type="button" className="button button-primary" onClick={onRequireLogin}><MaterialIcon name="login" />Masuk / Daftar</button>}
    {loading ? <p className="suggestion-status" role="status">Memuat menu tersimpan...</p>
      : !error && recipes.length === 0 ? <div className="empty-state">
        <MaterialIcon name="bookmark_border" />
        <strong>Belum ada menu tersimpan</strong>
        <span>Cari resep, pilih menu yang kamu suka, lalu simpan ke sini.</span>
      </div>
        : recipes.length > 0 && <div className="saved-recipe-table-wrap">
          <table className="saved-recipe-table">
            <thead>
              <tr><th scope="col">Menu</th><th scope="col">Bahan yang cocok</th><th scope="col">Disimpan</th><th scope="col">Aksi</th></tr>
            </thead>
            <tbody>
              {recipes.map(({ id, recipe, createdAt }) => <tr key={id}>
                <th scope="row">
                  <strong>{recipe.name}</strong>
                  {(recipe.area || recipe.category) && <small>{[recipe.area, recipe.category].filter(Boolean).join(" · ")}</small>}
                  <details className="suggestion-details">
                    <summary>Lihat resep</summary>
                    <div className="suggestion-detail-content">
                      <h4>Bahan</h4>
                      <ul>{recipe.ingredients.map((item, index) => <li key={`${item.name}-${index}`}>{item.amount ? `${item.amount} ` : ""}{item.name}</li>)}</ul>
                      <h4>Langkah memasak</h4>
                      <ol>{recipe.instructions.map((step, index) => <li key={index}>{step}</li>)}</ol>
                    </div>
                  </details>
                  {recipe.sourceUrl && <a className="saved-recipe-source" href={recipe.sourceUrl} target="_blank" rel="noreferrer">Sumber resep</a>}
                </th>
                <td>{recipe.matchedIngredients.join(", ") || "—"}</td>
                <td>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(createdAt))}</td>
                <td><button type="button" className="icon-button" aria-label={`Hapus ${recipe.name} dari menu tersimpan`} disabled={busyId === id} onClick={() => void deleteRecipe(id)}><MaterialIcon name="delete" /></button></td>
              </tr>)}
            </tbody>
          </table>
        </div>}
  </section>;
}
