"use client";

import { useState } from "react";
import MaterialIcon from "@/components/MaterialIcon";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";
import type { MealPlan, MealPreferences, ShoppingItem } from "@/types/meal-plan";

type ShoppingFilter = "all" | "buy" | "pantry";

export default function ShoppingListTab({ plan, preferences, onPlanChange, onPantryChange, formatCurrency, compact = false }: {
  plan: MealPlan;
  preferences: MealPreferences;
  onPlanChange: (plan: MealPlan) => void;
  onPantryChange: (ingredients: string[]) => void;
  formatCurrency: (value: number) => string;
  compact?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<ShoppingFilter>("all");
  const total = plan.shoppingList.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const checkedTotal = plan.shoppingList.filter((item) => item.checked).reduce((sum, item) => sum + item.estimatedPrice, 0);
  const visibleItems = filter === "buy" ? plan.shoppingList.filter((item) => !item.checked) : filter === "pantry" ? [] : plan.shoppingList;
  const addItem = () => {
    const name = draft.trim();
    if (!name) return;
    if (isRestrictedIngredient(name, preferences)) {
      setMessage("Bahan ini termasuk daftar alergi atau tidak disukai.");
      return;
    }
    if (filter === "pantry") {
      if (preferences.pantryIngredients.some((item) => item.toLocaleLowerCase("id-ID") === name.toLocaleLowerCase("id-ID"))) {
        setMessage("Bahan ini sudah tercatat di dapur.");
        return;
      }
      onPantryChange([...preferences.pantryIngredients, name]);
      setDraft("");
      setMessage("");
      return;
    }
    if (plan.shoppingList.some((item) => item.name.toLocaleLowerCase("id-ID") === name.toLocaleLowerCase("id-ID"))) {
      setMessage("Bahan ini sudah ada di daftar belanja.");
      return;
    }
    const item: ShoppingItem = { id: `manual-${Date.now()}`, name, category: "Tambahan", estimatedPrice: 0, checked: false };
    onPlanChange({ ...plan, shoppingList: [...plan.shoppingList, item] });
    setDraft("");
    setMessage("");
  };
  const copyList = async () => {
    const text = [
      "Daftar belanja ite.food",
      "Perlu dibeli:",
      ...plan.shoppingList.map((item) => `${item.checked ? "[x]" : "[ ]"} ${item.name}${item.estimatedPrice ? ` · ${formatCurrency(item.estimatedPrice)}` : ""}`),
      "",
      "Sudah ada di dapur:",
      ...(preferences.pantryIngredients.length ? preferences.pantryIngredients.map((item) => `[x] ${item}`) : ["Belum ada"]),
      `Total perkiraan: ${formatCurrency(total)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Daftar belanja disalin.");
    } catch {
      setMessage("Clipboard tidak tersedia. Salin daftar secara manual dari layar.");
    }
  };
  return <section className="dashboard-section">
    <div className="section-heading shopping-heading"><div><h2>Daftar Belanja</h2><p>{compact ? "Yang perlu dibeli dan stok yang sudah tersedia." : "Centang bahan yang sudah masuk keranjang."}</p></div><button type="button" className="button button-outline copy-shopping" onClick={copyList}><MaterialIcon name="content_copy" />{compact ? "Salin" : "Salin daftar"}</button></div>
    <div className="shopping-filters" aria-label="Filter daftar belanja">
      {([["all", "Semua"], ["buy", "Perlu dibeli"], ["pantry", "Di dapur"]] as const).map(([value, label]) => <button key={value} type="button" className={filter === value ? "active" : ""} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
    </div>
    {message && <p className="inline-status" role="status">{message}</p>}
    {!compact && <div className="shopping-summary"><span>Estimasi total</span><strong>{formatCurrency(total)}</strong><small><span className="mono">{formatCurrency(checkedTotal)}</span> sudah dicentang</small></div>}
    {filter !== "pantry" && visibleItems.length > 0 && <ul className="shopping-list">{visibleItems.map((item) => <li key={item.id} className={item.checked ? "checked" : ""}>
      <label><input type="checkbox" checked={item.checked} onChange={() => onPlanChange({ ...plan, shoppingList: plan.shoppingList.map((entry) => entry.id === item.id ? { ...entry, checked: !entry.checked } : entry) })} /><span><strong>{item.name}</strong><small>{item.category}</small></span></label>
      <span className={item.estimatedPrice ? "mono" : ""}>{item.estimatedPrice ? formatCurrency(item.estimatedPrice) : "Belum ada harga"}</span>
      <button type="button" className="icon-button" aria-label={`Hapus ${item.name}`} onClick={() => onPlanChange({ ...plan, shoppingList: plan.shoppingList.filter((entry) => entry.id !== item.id) })}><MaterialIcon name="delete" /></button>
    </li>)}</ul>}
    {(filter === "all" || filter === "pantry") && preferences.pantryIngredients.length > 0 && <ul className="shopping-list pantry-items" aria-label="Bahan tersedia di dapur">{preferences.pantryIngredients.map((item) => <li key={item}>
      <span className="pantry-item"><MaterialIcon name="check_circle" /><strong>{item}</strong></span>
      <span>Di dapur</span>
      <button type="button" className="icon-button" aria-label={`Hapus ${item} dari stok dapur`} onClick={() => onPantryChange(preferences.pantryIngredients.filter((entry) => entry !== item))}><MaterialIcon name="close" /></button>
    </li>)}</ul>}
    {filter === "pantry" && preferences.pantryIngredients.length === 0 && <div className="empty-state"><MaterialIcon name="kitchen" /><strong>Belum ada bahan di dapur</strong><span>Tambahkan stok yang sudah tersedia memakai kolom di bawah.</span></div>}
    {filter === "buy" && visibleItems.length === 0 && <div className="empty-state"><MaterialIcon name="shopping_basket" /><strong>Semua bahan sudah ditandai</strong><span>Tambahkan bahan baru atau lihat semua daftar.</span></div>}
    {filter === "all" && plan.shoppingList.length === 0 && preferences.pantryIngredients.length === 0 && <div className="empty-state"><MaterialIcon name="shopping_basket" /><strong>Daftar belanja masih kosong</strong><span>Tambahkan bahan untuk mulai menyusun daftar.</span></div>}
    <form className="inline-form add-shopping" onSubmit={(event) => { event.preventDefault(); addItem(); }}><label className="visually-hidden" htmlFor="shopping-add">{filter === "pantry" ? "Bahan yang sudah ada" : "Bahan tambahan"}</label><input id="shopping-add" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={filter === "pantry" ? "Tambah bahan yang tersedia" : "Tambah bahan ke daftar"} /><button type="submit" className="button button-primary" disabled={!draft.trim()}><MaterialIcon name="add" />Tambah</button></form>
  </section>;
}
