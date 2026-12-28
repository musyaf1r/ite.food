import Image from "next/image";
import MaterialIcon from "@/components/MaterialIcon";
import type { Recipe } from "@/types/meal-plan";

const recipeImages = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=960&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=960&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=960&q=80",
];
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

export default function MealScheduleTab({ recipes, day, onDayChange, onOpenRecipe, onPinRecipe, onSwapRecipe, formatCurrency }: {
  recipes: Recipe[];
  day: string;
  onDayChange: (day: string) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onPinRecipe: (recipe: Recipe) => void;
  onSwapRecipe: (recipe: Recipe) => void;
  formatCurrency: (value: number) => string;
}) {
  const visibleRecipes = recipes.filter((recipe) => day === "Semua hari" || recipe.day === day);
  return <section className="dashboard-section">
    <div className="section-heading"><div><h2>Menu minggu ini</h2><p>Pilih satu menu untuk melihat resep lengkapnya.</p></div></div>
    <nav className="day-tabs" aria-label="Filter hari">
      {["Semua Hari", ...weekdays].map((item) => {
        const value = item === "Semua Hari" ? "Semua hari" : item;
        return <button type="button" key={item} className={day === value ? "active" : ""} aria-pressed={day === value} onClick={() => onDayChange(value)}>{item}</button>;
      })}
    </nav>
    {visibleRecipes.length === 0 ? <div className="empty-state"><MaterialIcon name="calendar_month" /><strong>Belum ada menu untuk hari ini</strong><span>Pilih hari lain atau ubah preferensi memasak.</span></div> : <div className="recipe-grid">{visibleRecipes.map((recipe, index) => (
      <article className="recipe-card" key={recipe.id}>
        <div className="recipe-image">
          <Image src={recipeImages[index % recipeImages.length]} alt={`Ilustrasi sajian untuk ${recipe.name}`} width={960} height={640} sizes="(max-width: 680px) 100vw, (max-width: 1040px) 40vw, 35vw" loading="lazy" />
          <span className="recipe-category">{recipe.mealTime}</span>
          <span className="recipe-day">{recipe.day}</span>
        </div>
        <div className="recipe-card-content">
          <h3>{recipe.name}</h3>
          <div className="recipe-card-facts">
            <span><MaterialIcon name="schedule" />{recipe.durationMinutes} menit</span>
            <span><MaterialIcon name="local_fire_department" />{recipe.calories.toLocaleString("id-ID")} kkal</span>
          </div>
          <strong className="recipe-card-price">{formatCurrency(recipe.estimatedPrice)}</strong>
          <div className="recipe-card-actions">
            <button type="button" className={`icon-button ${recipe.pinned ? "is-pinned" : ""}`} aria-label={recipe.pinned ? `Lepas pin ${recipe.name}` : `Pin ${recipe.name}`} aria-pressed={Boolean(recipe.pinned)} onClick={() => onPinRecipe(recipe)}>
              <MaterialIcon name={recipe.pinned ? "keep" : "keep_off"} />
            </button>
            <button type="button" className="button button-outline" disabled={Boolean(recipe.pinned)} title={recipe.pinned ? "Lepas pin sebelum menukar menu" : undefined} onClick={() => onSwapRecipe(recipe)}>
              <MaterialIcon name="swap_horiz" />Tukar
            </button>
            <button type="button" className="button button-primary" onClick={() => onOpenRecipe(recipe)}>Lihat resep</button>
          </div>
        </div>
      </article>
    ))}</div>}
  </section>;
}
