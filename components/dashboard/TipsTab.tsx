import MaterialIcon from "@/components/MaterialIcon";
import type { MealPlan } from "@/types/meal-plan";

export default function TipsTab({ plan }: { plan: MealPlan }) {
  return <section className="dashboard-section tips-layout">
    {(["mealPrep", "savings", "substitutions"] as const).map((key) => <article key={key} className="tips-block">
      <span>{key === "mealPrep" ? "01" : key === "savings" ? "02" : "03"}</span>
      <h2>{key === "mealPrep" ? "Persiapan masak" : key === "savings" ? "Penghematan" : "Pengganti bahan"}</h2>
      <ul>{plan.notes[key].map((note, index) => <li key={`${key}-${index}`}>{note}</li>)}</ul>
    </article>)}
    {plan.sources.length > 0 && <div className="sources"><h2>Sumber pencarian</h2>{plan.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}<MaterialIcon name="arrow_forward" /></a>)}</div>}
  </section>;
}
