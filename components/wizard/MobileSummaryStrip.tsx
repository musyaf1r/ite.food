import MaterialIcon from "@/components/MaterialIcon";

export default function MobileSummaryStrip({ budget, open, onToggle, formatCurrency }: {
  budget: number;
  open: boolean;
  onToggle: () => void;
  formatCurrency: (value: number) => string;
}) {
  return <button className="summary-strip" type="button" aria-expanded={open} onClick={onToggle}>
    <span><MaterialIcon name="shopping_basket" />Ringkasan pilihan</span>
    <span className="mono">{formatCurrency(budget)} <MaterialIcon name="expand_more" /></span>
  </button>;
}
