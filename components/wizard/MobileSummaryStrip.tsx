import { ChevronDown, ShoppingBasket } from "lucide-react";

export default function MobileSummaryStrip({ budget, open, onToggle, formatCurrency }: {
  budget: number;
  open: boolean;
  onToggle: () => void;
  formatCurrency: (value: number) => string;
}) {
  return <button className="summary-strip" type="button" aria-expanded={open} onClick={onToggle}>
    <span><ShoppingBasket size={16} aria-hidden="true" />Ringkasan pilihan</span>
    <span>{formatCurrency(budget)} <ChevronDown size={15} aria-hidden="true" /></span>
  </button>;
}
