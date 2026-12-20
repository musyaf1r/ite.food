import { ArrowRight, Clock3, X } from "lucide-react";
import type { Recipe } from "@/types/meal-plan";

export default function RecipeModal({ recipe, onClose, formatCurrency }: {
  recipe: Recipe;
  onClose: () => void;
  formatCurrency: (value: number) => string;
}) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-title" tabIndex={-1}>
      <button type="button" className="icon-button modal-close" aria-label="Tutup detail resep" onClick={onClose}><X size={20} aria-hidden="true" /></button>
      <p className="step-kicker">{recipe.day} / {recipe.mealTime}</p><h2 id="recipe-title">{recipe.name}</h2>
      <div className="recipe-facts"><span><Clock3 size={15} aria-hidden="true" />{recipe.durationMinutes} menit</span><span>{recipe.calories.toLocaleString("id-ID")} kkal</span><span>{formatCurrency(recipe.estimatedPrice)}</span></div>
      <h3>Bahan dan takaran</h3><ul className="recipe-ingredients">{recipe.ingredients.map((item, index) => <li key={`${item.name}-${index}`}><span>{item.name}</span><strong>{item.amount}</strong></li>)}</ul>
      <h3>Alat masak</h3><p>{recipe.tools.join(", ") || "Tidak disebutkan"}</p><h3>Langkah memasak</h3><ol className="recipe-steps">{recipe.steps.map((item, index) => <li key={index}>{item}</li>)}</ol>
      <div className="reference-links">{["Google", "YouTube", "Cookpad"].map((site) => {
        const query = encodeURIComponent(`${recipe.name} resep`);
        const href = site === "Google" ? `https://www.google.com/search?q=${query}` : site === "YouTube" ? `https://www.youtube.com/results?search_query=${query}` : `https://cookpad.com/id/search/${query}`;
        return <a key={site} href={href} target="_blank" rel="noreferrer">Cari di {site}<ArrowRight size={14} aria-hidden="true" /></a>;
      })}</div>
    </section>
  </div>;
}
