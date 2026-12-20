import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import type { Recipe } from "@/types/meal-plan";

export default function MealScheduleTab({ recipes, days, day, onDayChange, onOpenRecipe, formatCurrency }: {
  recipes: Recipe[];
  days: string[];
  day: string;
  onDayChange: (day: string) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  formatCurrency: (value: number) => string;
}) {
  const visibleRecipes = recipes.filter((recipe) => day === "Semua hari" || recipe.day === day);
  return <section className="dashboard-section">
    <div className="section-heading"><div><h2>Jadwal menu</h2><p>Pilih menu untuk membaca bahan dan langkah memasak.</p></div><label className="filter-label">Hari<select value={day} onChange={(event) => onDayChange(event.target.value)}><option>Semua hari</option>{days.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    {visibleRecipes.length === 0 ? <div className="empty-state"><CalendarDays size={23} aria-hidden="true" /><strong>Belum ada menu untuk hari ini</strong><span>Pilih hari lain atau ubah preferensi memasak.</span></div> : <div className="recipe-list">{visibleRecipes.map((recipe) => <button type="button" className="recipe-row" key={recipe.id} onClick={() => onOpenRecipe(recipe)}>
      <span className="recipe-date"><small>{recipe.day}</small><strong>{recipe.mealTime}</strong></span>
      <span className="recipe-info"><strong>{recipe.name}</strong><small><Clock3 size={14} aria-hidden="true" />{recipe.durationMinutes} menit <span>·</span>{recipe.ingredients.length} bahan</small></span>
      <span className="recipe-price">{formatCurrency(recipe.estimatedPrice)}<ArrowRight size={17} aria-hidden="true" /></span>
    </button>)}</div>}
  </section>;
}
