import { useRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BUDGET_PRESETS, parseBudgetAmount } from "@/data/options";
import { CardTop, Chip } from "./shared";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function BudgetPanel({ budget, budgetDraft, onBack, onDraftChange, onBudgetChange, onContinue, screenMotion }: {
  budget: bigint;
  budgetDraft: string;
  onBack: () => void;
  onDraftChange: (value: string) => void;
  onBudgetChange: (value: bigint) => void;
  onContinue: () => void;
  screenMotion: HTMLMotionProps<"section">;
}) {
  const budgetDraftAmount = parseBudgetAmount(budgetDraft);
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <motion.section
      className="budget-layer max-[760px]:!items-end max-[760px]:!justify-items-center max-[760px]:!p-0"
      aria-labelledby="budget-title"
      {...screenMotion}
      onAnimationComplete={() => titleRef.current?.focus()}
    >
      <div className="w-full max-w-md max-h-full overflow-y-auto rounded-[28px] bg-white/95 p-7 shadow-2xl shadow-black/10 ring-1 ring-black/5 backdrop-blur-md max-[760px]:!h-[50svh] max-[760px]:!max-h-[50svh] max-[760px]:!max-w-none max-[760px]:!rounded-b-none max-[760px]:!p-4">
        <CardTop screen="budget" onBack={onBack} />
        <h2 id="budget-title" ref={titleRef} tabIndex={-1} className="m-0 text-3xl font-extrabold tracking-tight">Tentukan budget masakmu</h2>
        <p className="mb-5 mt-2 text-sm text-black/55">Pilih batas belanja untuk resep yang ingin kamu cari.</p>
        <label className="mb-1.5 block text-xs font-semibold" htmlFor="custom-budget">Nominal (Rp)</label>
        <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-[#f7f8f5] px-4 text-2xl font-bold focus-within:border-[#075a76]">
          <span className="text-black/40">Rp</span>
          <input
            id="custom-budget"
            className="min-w-0 flex-1 bg-transparent py-3 tabular-nums outline-none"
            type="text"
            inputMode="numeric"
            value={budgetDraft}
            onChange={(event) => onDraftChange(event.currentTarget.value)}
            aria-invalid={budgetDraftAmount === null}
            aria-describedby="budget-input-hint"
          />
        </div>
        <p id="budget-input-hint" className={`mb-4 mt-1.5 text-xs ${budgetDraftAmount === null ? "text-red-700" : "text-black/50"}`} aria-live="polite">
          {budgetDraftAmount === null ? "Masukkan angka bulat lebih dari Rp0." : currency.format(budgetDraftAmount)}
        </p>
        <div className="flex flex-wrap gap-2">
          {BUDGET_PRESETS.map((preset) => (
            <Chip
              key={String(preset)}
              label={currency.format(preset)}
              selected={budget === preset}
              onClick={() => onBudgetChange(preset)}
            />
          ))}
        </div>
        <Button type="button" className="mt-6 w-full" disabled={budgetDraftAmount === null} onClick={onContinue}>
          Terapkan budget <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </div>
    </motion.section>
  );
}
