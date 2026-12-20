"use client";

import { Clipboard, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { useState } from "react";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";
import type { MealPlan, MealPreferences, ShoppingItem } from "@/types/meal-plan";

export default function ShoppingListTab({ plan, preferences, onPlanChange, formatCurrency }: {
  plan: MealPlan;
  preferences: MealPreferences;
  onPlanChange: (plan: MealPlan) => void;
  formatCurrency: (value: number) => string;
}) {
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const total = plan.shoppingList.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const checkedTotal = plan.shoppingList.filter((item) => item.checked).reduce((sum, item) => sum + item.estimatedPrice, 0);
  const addItem = () => {
    const name = draft.trim();
    if (!name) return;
    if (isRestrictedIngredient(name, preferences)) {
      setMessage("Bahan ini termasuk daftar alergi atau tidak disukai.");
      return;
    }
    const item: ShoppingItem = { id: `manual-${Date.now()}`, name, category: "Tambahan", estimatedPrice: 0, checked: false };
    onPlanChange({ ...plan, shoppingList: [...plan.shoppingList, item] });
    setDraft("");
    setMessage("");
  };
  const copyList = async () => {
    const text = ["Daftar belanja ite.food", ...plan.shoppingList.map((item) => `${item.checked ? "[x]" : "[ ]"} ${item.name}${item.estimatedPrice ? ` · ${formatCurrency(item.estimatedPrice)}` : ""}`), `Total perkiraan: ${formatCurrency(total)}`].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Daftar belanja disalin.");
    } catch {
      setMessage("Clipboard tidak tersedia. Salin daftar secara manual dari layar.");
    }
  };
  return <section className="dashboard-section">
    <div className="section-heading"><div><h2>Daftar belanja</h2><p>Centang bahan yang sudah masuk keranjang.</p></div><button type="button" className="button button-outline" onClick={copyList}><Clipboard size={16} aria-hidden="true" />Salin daftar</button></div>
    {message && <p className="inline-status" role="status">{message}</p>}
    <div className="shopping-summary"><span>Estimasi total</span><strong>{formatCurrency(total)}</strong><small>{formatCurrency(checkedTotal)} sudah dicentang</small></div>
    <ul className="shopping-list">{plan.shoppingList.map((item) => <li key={item.id} className={item.checked ? "checked" : ""}>
      <label><input type="checkbox" checked={item.checked} onChange={() => onPlanChange({ ...plan, shoppingList: plan.shoppingList.map((entry) => entry.id === item.id ? { ...entry, checked: !entry.checked } : entry) })} /><span><strong>{item.name}</strong><small>{item.category}</small></span></label>
      <span>{item.estimatedPrice ? formatCurrency(item.estimatedPrice) : "Belum ada harga"}</span>
      <button type="button" className="icon-button" aria-label={`Hapus ${item.name}`} onClick={() => onPlanChange({ ...plan, shoppingList: plan.shoppingList.filter((entry) => entry.id !== item.id) })}><Trash2 size={16} aria-hidden="true" /></button>
    </li>)}</ul>
    {plan.shoppingList.length === 0 && <div className="empty-state"><ShoppingBasket size={23} aria-hidden="true" /><strong>Daftar belanja masih kosong</strong><span>Menu ini memakai bahan yang sudah ada atau belum punya estimasi harga.</span></div>}
    <form className="inline-form add-shopping" onSubmit={(event) => { event.preventDefault(); addItem(); }}><label className="visually-hidden" htmlFor="shopping-add">Bahan tambahan</label><input id="shopping-add" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Tambah bahan ke daftar" /><button type="submit" className="button button-primary" disabled={!draft.trim()}><Plus size={16} aria-hidden="true" />Tambah item</button></form>
  </section>;
}
