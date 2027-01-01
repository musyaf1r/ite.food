import { AnimatePresence, motion, type Transition } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Screen } from "./shared";

export type SummaryGroup = { label: string; items: string[] };

export default function SelectionSummary({ screen, groups, budgetLabel, isOpen, onToggle, transition, reducedMotion }: {
  screen: Screen;
  groups: SummaryGroup[];
  budgetLabel: string;
  isOpen: boolean;
  onToggle: () => void;
  transition: Transition;
  reducedMotion: boolean;
}) {
  if (screen === "landing" || screen === "budget") return null;

  return (
    <motion.aside
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed right-4 top-[90px] max-[760px]:right-2 max-[760px]:top-[76px] max-[760px]:w-40 z-10 w-56 overflow-hidden rounded-2xl bg-white/95 shadow-xl ring-1 ring-black/5 backdrop-blur-md"
      aria-label="Daftar pilihan"
    >
      <button type="button" className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left" aria-expanded={isOpen} onClick={onToggle}>
        <span>
          <span className="block text-sm font-bold">Daftar · {groups.reduce((total, group) => total + group.items.length, 0)}</span>
          <span className="block text-xs font-semibold tabular-nums text-[#075a76]">{budgetLabel}</span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={transition} className="overflow-hidden">
            <div className="max-h-[55vh] max-[760px]:max-h-[32svh] overflow-y-auto px-4 pb-4">
              {groups.map(({ label, items }) => (
                <div className="selected-tools-list" key={label}>
                  <h3>{label} <span>{items.length}</span></h3>
                  {items.length > 0
                    ? <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                    : <p>Belum dipilih.</p>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
