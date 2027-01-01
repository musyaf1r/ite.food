import { motion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";

export type Screen = "landing" | "budget" | "tools" | "meals" | "diet" | "allergy" | "fridge" | "done";
export type AuthMode = "login" | "register";
export type AuthUser = { id: string; name: string; email: string };
export type AuthResponse = { user?: AuthUser; error?: string };

export const MEALS = ["Sarapan", "Bekal", "Makan siang", "Makan malam"];
export const ALLERGIES = ["Susu/dairy", "Telur", "Kacang tanah", "Kacang pohon", "Gluten/gandum", "Kedelai", "Ikan", "Udang", "Kerang", "Krustasea", "Wijen", "Babi/non-halal", "Jagung"];
export const DIETS = ["Vegetarian", "Vegan", "Pescatarian", "Keto", "Protein tinggi", "GLP-1 friendly", "Anti-inflammatory", "Mediterranean", "Rendah gula", "Rendah karbohidrat", "Halal friendly"];

export const CARD = "w-full max-w-md max-h-full overflow-y-auto rounded-[28px] bg-white/95 p-7 shadow-2xl shadow-black/10 ring-1 ring-black/5 backdrop-blur-md max-[760px]:!h-[50svh] max-[760px]:!max-h-[50svh] max-[760px]:!max-w-none max-[760px]:!rounded-b-none max-[760px]:!p-4";
export const STEPS: Screen[] = ["budget", "tools", "meals", "diet", "allergy", "fridge"];
export const PANEL_SLIDE = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 56, y: direction ? 0 : 10 }),
  center: { opacity: 1, x: 0, y: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -56 }),
};

export function Chip({ label, selected, onClick, danger, disabled }: { label: string; selected: boolean; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      aria-pressed={selected}
      disabled={disabled}
      title={disabled ? "Ada di daftar tidak disuka" : undefined}
      onClick={onClick}
      className={`disabled:!cursor-not-allowed disabled:line-through disabled:opacity-40 rounded-full border px-3.5 py-2 transition-colors ${selected ? `!text-white ${danger ? "border-[#a63e3b] bg-[#a63e3b]" : "border-[#075a76] bg-[#075a76]"}` : "border-black/10 bg-white hover:border-[#075a76] hover:bg-[#edf5f2]"}`}
    >
      <span className="flex items-center gap-1.5 text-xs font-semibold">
        {selected && <Check size={13} aria-hidden="true" />}
        {label}
      </span>
    </motion.button>
  );
}

export function CardTop({ screen, onBack }: { screen: Screen; onBack: () => void }) {
  const current = STEPS.indexOf(screen);
  return (
    <div className="mb-5">
      <button className="budget-back !mb-3" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> Kembali
      </button>
      {current >= 0 && (
        <div className="flex gap-1.5" role="img" aria-label={`Langkah ${current + 1} dari ${STEPS.length}`}>
          {STEPS.map((name, index) => (
            <span key={name} className={`h-1.5 flex-1 rounded-full ${index <= current ? "bg-[#075a76]" : "bg-black/10"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
