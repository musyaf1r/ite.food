import { CookingPot } from "lucide-react";
import type { MealPreferences } from "@/types/meal-plan";

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="summary-row"><span>{label}</span><strong title={value}>{value}</strong></div>;
}

export default function SummarySidebar({ preferences, open, onExample, onReset, formatCurrency }: {
  preferences: MealPreferences;
  open: boolean;
  onExample: () => void;
  onReset: () => void;
  formatCurrency: (value: number) => string;
}) {
  const portions = `${preferences.adults} dewasa, ${preferences.children} anak`;
  return <aside className={`summary-panel ${open ? "is-open" : ""}`} aria-label="Ringkasan preferensi">
    <div className="summary-title"><div><p className="eyebrow">Pilihanmu</p><h2>Ringkasan dapur</h2></div><CookingPot size={22} aria-hidden="true" /></div>
    <SummaryRow label="Anggaran" value={formatCurrency(preferences.budget)} />
    <SummaryRow label="Porsi" value={portions} />
    <SummaryRow label="Jadwal" value={`${preferences.days.length} hari · ${preferences.mealTimes.length} waktu`} />
    <SummaryRow label="Alat dipilih" value={`${preferences.cookingTools.length} alat`} />
    <SummaryRow label="Pola makan" value={preferences.diets.join(", ") || "Belum dipilih"} />
    <SummaryRow label="Alergi" value={preferences.allergies.join(", ") || "Tidak ada"} />
    <SummaryRow label="Bahan tersedia" value={`${preferences.pantryIngredients.length} bahan`} />
    <div className="summary-bottom"><span>Kalori harian</span><strong>{preferences.calorieTarget ? `${preferences.calorieTarget.toLocaleString("id-ID")} kkal` : "Tanpa target"}</strong></div>
    <div className="summary-buttons"><button type="button" className="button button-outline" onClick={onExample}>Isi contoh cepat</button><button type="button" className="button button-text" onClick={onReset}>Reset pilihan</button></div>
  </aside>;
}
