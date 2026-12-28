import MaterialIcon from "@/components/MaterialIcon";
import type { MealPreferences } from "@/types/meal-plan";

function SummaryRow({ label, value, onClick, numeric = false }: { label: string; value: string; onClick: () => void; numeric?: boolean }) {
  return <button type="button" className="summary-row" onClick={onClick}>
    <span>{label}</span><strong className={numeric ? "mono" : ""} title={value}>{value}</strong><MaterialIcon name="chevron_right" />
  </button>;
}

export default function SummarySidebar({ preferences, open, onExample, onReset, formatCurrency, onStepChange }: {
  preferences: MealPreferences;
  open: boolean;
  onExample: () => void;
  onReset: () => void;
  formatCurrency: (value: number) => string;
  onStepChange: (step: number) => void;
}) {
  const portions = `${preferences.adults} dewasa, ${preferences.children} anak`;
  return <aside className={`summary-panel ${open ? "is-open" : ""}`} aria-label="Ringkasan preferensi">
    <div className="summary-title"><div><p className="eyebrow">Preferensi menu</p><h2>Ringkasan dapur</h2></div><MaterialIcon name="soup_kitchen" /></div>
    <SummaryRow label="Anggaran" value={formatCurrency(preferences.budget)} onClick={() => onStepChange(0)} numeric />
    <SummaryRow label="Alergi" value={preferences.allergies.join(", ") || "Tidak ada"} onClick={() => onStepChange(1)} />
    <SummaryRow label="Porsi" value={portions} onClick={() => onStepChange(2)} />
    <SummaryRow label="Waktu makan" value={preferences.mealTimes.join(", ") || "Belum dipilih"} onClick={() => onStepChange(3)} />
    <SummaryRow label="Hari memasak" value={preferences.days.join(", ") || "Belum dipilih"} onClick={() => onStepChange(4)} />
    <SummaryRow label="Alat masak" value={`${preferences.cookingTools.length} alat`} onClick={() => onStepChange(5)} />
    <SummaryRow label="Pola makan" value={preferences.diets.join(", ") || "Belum dipilih"} onClick={() => onStepChange(6)} />
    <SummaryRow label="Gaya memasak" value={preferences.cookingVibes.join(", ") || "Belum dipilih"} onClick={() => onStepChange(7)} />
    <SummaryRow label="Kalori" value={preferences.calorieTarget ? `${preferences.calorieTarget.toLocaleString("id-ID")} kkal` : "Tanpa target"} onClick={() => onStepChange(8)} numeric />
    <SummaryRow label="Bahan dapur" value={`${preferences.pantryIngredients.length} bahan tersedia`} onClick={() => onStepChange(9)} />
    <div className="summary-buttons"><button type="button" className="button button-outline" onClick={onExample}>Isi contoh cepat</button><button type="button" className="button button-text" onClick={onReset}>Reset pilihan</button></div>
  </aside>;
}
