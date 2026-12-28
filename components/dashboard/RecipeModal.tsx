"use client";

import { useState } from "react";
import MaterialIcon from "@/components/MaterialIcon";
import type { Recipe } from "@/types/meal-plan";

export default function RecipeModal({ recipe, onClose, formatCurrency }: {
  recipe: Recipe;
  onClose: () => void;
  formatCurrency: (value: number) => string;
}) {
  const [activeTab, setActiveTab] = useState<"steps" | "ingredients">("steps");
  const [checked, setChecked] = useState<string[]>([]);
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-title" tabIndex={-1}>
      <button type="button" className="icon-button modal-close" aria-label="Tutup detail resep" onClick={onClose}><MaterialIcon name="close" /></button>
      <p className="step-kicker">{recipe.day} / {recipe.mealTime}</p><h2 id="recipe-title">{recipe.name}</h2>
      <div className="recipe-facts"><span><MaterialIcon name="schedule" />{recipe.durationMinutes} menit</span><span><MaterialIcon name="local_fire_department" />{recipe.calories.toLocaleString("id-ID")} kkal</span><span>{formatCurrency(recipe.estimatedPrice)}</span></div>
      <div className="tab-row recipe-modal-tabs" aria-label="Bagian resep">
        <button type="button" aria-pressed={activeTab === "steps"} className={activeTab === "steps" ? "active" : ""} onClick={() => setActiveTab("steps")}>Langkah Masak</button>
        <button type="button" aria-pressed={activeTab === "ingredients"} className={activeTab === "ingredients" ? "active" : ""} onClick={() => setActiveTab("ingredients")}>Checklist Bahan</button>
      </div>
      {activeTab === "steps" ? <>
        <h3>Langkah memasak</h3><ol className="recipe-steps">{recipe.steps.map((item, index) => <li key={index}>{item}</li>)}</ol>
        <h3>Alat masak</h3><p>{recipe.tools.join(", ") || "Tidak disebutkan"}</p>
      </> : <>
        <h3>Bahan dan takaran</h3>
        <ul className="recipe-ingredients checklist-ingredients">{recipe.ingredients.map((item, index) => {
          const itemId = `${recipe.id}-${index}`;
          return <li key={itemId}><label><input type="checkbox" checked={checked.includes(itemId)} onChange={() => setChecked((items) => items.includes(itemId) ? items.filter((id) => id !== itemId) : [...items, itemId])} /><span>{item.name}</span></label><strong>{item.amount}</strong></li>;
        })}</ul>
      </>}
    </section>
  </div>;
}
