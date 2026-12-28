"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALLERGIES, BUDGET_PRESETS, CALORIE_PRESETS, COOKING_VIBES, DAYS, DIETS, MEAL_TIMES } from "@/data/options";
import { COOKING_TOOLS } from "@/data/cooking-tools";
import { INGREDIENT_DATABASE } from "@/data/ingredients";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";
import { swapPlannedRecipe } from "@/lib/recipe-swap";
import MealScheduleTab from "@/components/dashboard/MealScheduleTab";
import RecipeSuggestionsTab from "@/components/dashboard/RecipeSuggestionsTab";
import SavedRecipesTab from "@/components/dashboard/SavedRecipesTab";
import RecipeModal from "@/components/dashboard/RecipeModal";
import ResultsDashboard from "@/components/dashboard/ResultsDashboard";
import ShoppingListTab from "@/components/dashboard/ShoppingListTab";
import TipsTab from "@/components/dashboard/TipsTab";
import ProgressBar from "@/components/wizard/ProgressBar";
import MobileSummaryStrip from "@/components/wizard/MobileSummaryStrip";
import SummarySidebar from "@/components/wizard/SummarySidebar";
import AuthModal, { type AuthUser } from "@/components/AuthModal";
import HistoryModal from "@/components/HistoryModal";
import MaterialIcon from "@/components/MaterialIcon";
import type { MealPlan, MealPreferences, Recipe, RecipeSuggestion, ShoppingItem } from "@/types/meal-plan";

// Reading this as: a menu-planning workspace for Indonesian home cooks, with ENERGY 2 / RHYTHM 2 / MOTION 1.
const STEPS = [
  "Anggaran", "Alergi", "Porsi", "Waktu makan", "Hari memasak",
  "Alat masak", "Pola makan", "Gaya memasak", "Kalori", "Bahan dapur",
];
const PREF_KEY = "itefood:preferences";
const PLAN_KEY = "itefood:plan";
const SHOP_KEY = "itefood:shopping";
const initialPreferences: MealPreferences = {
  budget: 250_000, allergies: [], adults: 2, children: 0,
  mealTimes: ["Makan siang", "Makan malam"], days: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"],
  cookingTools: COOKING_TOOLS.filter((tool) => tool.defaultSelected).map((tool) => tool.id),
  customTools: [], diets: [], cookingVibes: [], calorieTarget: null,
  dislikedIngredients: [], pantryIngredients: [],
};
const sampleRecipes = [
  { name: "Ayam panggang dan nasi", mealTime: "Makan siang", ingredients: ["Ayam", "Beras putih", "Bawang putih"], price: 28_000, calories: 480, minutes: 35, tools: ["Kompor", "Wajan"], steps: ["Bumbui ayam dengan bawang putih dan garam.", "Masak ayam di wajan hingga matang.", "Sajikan dengan nasi hangat."] },
  { name: "Tumis kangkung dan nasi", mealTime: "Makan malam", ingredients: ["Kangkung", "Beras putih", "Bawang putih"], price: 16_000, calories: 350, minutes: 20, tools: ["Kompor", "Wajan"], steps: ["Cuci kangkung dan siapkan bawang putih.", "Tumis bawang, masukkan kangkung, lalu masak hingga layu.", "Sajikan bersama nasi."] },
  { name: "Sup ayam sayur", mealTime: "Makan siang", ingredients: ["Ayam", "Wortel", "Kentang", "Bawang putih"], price: 24_000, calories: 390, minutes: 40, tools: ["Kompor", "Panci"], steps: ["Rebus ayam hingga kaldu terbentuk.", "Masukkan wortel dan kentang.", "Bumbui secukupnya dan masak sampai sayur empuk."] },
];
const popularIngredients = ["Beras putih", "Telur ayam", "Ayam", "Bawang putih", "Cabai", "Kangkung", "Tahu", "Tempe"];

const rupiah = (value: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(value);
const normalized = (value: string) => value.toLocaleLowerCase("id-ID").trim();

function isRestricted(name: string, preferences: MealPreferences) {
  return isRestrictedIngredient(name, preferences);
}

function makeDemoPlan(preferences: MealPreferences): MealPlan {
  const safeRecipes = sampleRecipes.filter((recipe) =>
    recipe.ingredients.every((ingredient) => !isRestricted(ingredient, preferences)),
  );
  const combinations = preferences.days.flatMap((day) => preferences.mealTimes.map((mealTime) => ({ day, mealTime })));
  const recipes: Recipe[] = combinations.map(({ day, mealTime }, index) => {
    const example = safeRecipes.find((recipe) => recipe.mealTime === mealTime) ?? safeRecipes[index % Math.max(safeRecipes.length, 1)];
    return {
      id: `demo-${index}`,
      day,
      mealTime,
      name: example?.name ?? "Contoh menu belum tersedia untuk pilihan bahan ini",
      ingredients: example?.ingredients.map((name) => ({ name, amount: "sesuai porsi" })) ?? [],
      estimatedPrice: example?.price ?? 0,
      calories: example?.calories ?? 0,
      durationMinutes: example?.minutes ?? 0,
      tools: example?.tools ?? [],
      steps: example?.steps ?? ["Mode demo tidak membuat resep untuk kombinasi larangan ini. Tambahkan kunci Gemini untuk menyusun menu yang sesuai."],
    };
  });
  const pantry = new Set(preferences.pantryIngredients.map(normalized));
  const uniqueIngredients = [...new Set(recipes.flatMap((recipe) => recipe.ingredients.map(({ name }) => name)))];
  const shoppingList: ShoppingItem[] = uniqueIngredients
    .filter((name) => ![...pantry].some((item) => item === normalized(name) || item.includes(normalized(name))))
    .filter((name) => !isRestricted(name, preferences))
    .map((name, index) => ({
      id: `demo-shop-${index}`,
      name,
      category: INGREDIENT_DATABASE.find((group) => group.items.some((item) => normalized(item).includes(normalized(name))))?.category ?? "Bahan",
      estimatedPrice: 8_000 + (index % 4) * 4_000,
      checked: false,
    }));
  const estimatedTotal = shoppingList.reduce((total, item) => total + item.estimatedPrice, 0);
  const daysCount = Math.max(preferences.days.length, 1);
  return {
    mode: "demo",
    budget: preferences.budget,
    estimatedTotal,
    remainingBudget: preferences.budget - estimatedTotal,
    averageCaloriesPerDay: Math.round(recipes.reduce((total, recipe) => total + recipe.calories, 0) / daysCount),
    recipes,
    shoppingList,
    notes: {
      mealPrep: ["Contoh ini memakai angka ilustrasi, bukan harga atau saran menu terverifikasi."],
      savings: ["Bandingkan harga di pasar atau toko setempat sebelum membeli."],
      substitutions: ["Periksa label kemasan dan risiko kontaminasi silang untuk alergi."],
    },
    sources: [],
  };
}

function ToggleChips({ options, selected, onToggle }: {
  options: string[]; selected: string[]; onToggle: (value: string) => void;
}) {
  return <div className="chip-list">{options.map((option) => (
    <button
      type="button"
      key={option}
      className={`choice-chip ${selected.includes(option) ? "is-selected" : ""}`}
      aria-pressed={selected.includes(option)}
      onClick={() => onToggle(option)}
    >
      {selected.includes(option) && <MaterialIcon name="check" />}
      {option}
    </button>
  ))}</div>;
}

function ToolCard({ tool, selected, onClick }: {
  tool: { id: string; name: string; image: string }; selected: boolean; onClick: () => void;
}) {
  const [failed, setFailed] = useState(!tool.image);
  return (
    <button
      type="button"
      className={`tool-card ${selected ? "is-selected" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span className="tool-photo">
        {!failed ? (
          <Image
            src={tool.image}
            alt={`Foto ${tool.name}`}
            fill
            sizes="(max-width: 640px) 42vw, 180px"
            className="object-cover"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="tool-missing"><MaterialIcon name="skillet" /><small>Foto belum tersedia</small></span>
        )}
        {selected && <span className="tool-check"><MaterialIcon name="check" /></span>}
      </span>
      <span className="tool-name">{tool.name}</span>
      {failed && <span className="tool-path">{tool.image || "Foto belum ditambahkan"}</span>}
    </button>
  );
}

function demoShoppingState(plan: MealPlan) {
  try {
    const saved = localStorage.getItem(SHOP_KEY);
    if (!saved) return plan;
    const checked = new Set<string>(JSON.parse(saved));
    return { ...plan, shoppingList: plan.shoppingList.map((item) => ({ ...item, checked: checked.has(item.id) })) };
  } catch {
    return plan;
  }
}

export default function MealPlanner() {
  const [preferences, setPreferences] = useState<MealPreferences>(initialPreferences);
  const [isHydrated, setIsHydrated] = useState(false);
  const [step, setStep] = useState(0);
  const [view, setView] = useState<"wizard" | "dashboard">("wizard");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [planSaved, setPlanSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [error, setError] = useState("");
  const [ingredientTab, setIngredientTab] = useState<"dislikedIngredients" | "pantryIngredients">("dislikedIngredients");
  const [ingredientSearch, setIngredientSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [openGroup, setOpenGroup] = useState("");
  const [manualAllergy, setManualAllergy] = useState("");
  const [manualIngredient, setManualIngredient] = useState("");
  const [manualToolName, setManualToolName] = useState("");
  const [manualToolImage, setManualToolImage] = useState("");
  const [activeTab, setActiveTab] = useState<"schedule" | "shopping" | "tips" | "recipes" | "saved">("schedule");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [dayFilter, setDayFilter] = useState("Semua hari");
  const [storageMessage, setStorageMessage] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [savedRecipesRefreshKey, setSavedRecipesRefreshKey] = useState(0);
  const skipNextPrefSync = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const safeReadLocalJson = (key: string): unknown => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  };

  const saveSuggestedRecipes = async (recipes: RecipeSuggestion[]) => {
    if (!user) {
      setToastMessage("Masuk atau daftar untuk menyimpan menu ke Rencana saya.");
      setAuthOpen(true);
      return false;
    }

    const response = await fetch("/api/saved-recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipes }),
    });
    const data = await response.json() as { savedCount?: number; error?: string };
    if (!response.ok) throw new Error(data.error || "Menu gagal disimpan.");

    setSavedRecipesRefreshKey((current) => current + 1);
    setView("dashboard");
    setActiveTab("saved");
    setToastMessage(data.savedCount
      ? `${data.savedCount} menu disimpan ke Rencana saya.`
      : "Menu pilihan itu sudah tersimpan di Rencana saya.");
    return true;
  };

  const migrateLocalStorageToAccount = useCallback(async () => {
    const localPreferences = safeReadLocalJson(PREF_KEY);
    const localPlan = safeReadLocalJson(PLAN_KEY);
    const localCheckedIds = safeReadLocalJson(SHOP_KEY);

    if (localPreferences === undefined && localPlan === undefined) {
      return null;
    }

    try {
      const response = await fetch("/api/migrate-local", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: localPreferences,
          plan: localPlan,
          checkedIds: localCheckedIds,
        }),
      });
      if (!response.ok) return null;
      const result = await response.json() as {
        ok?: boolean;
        importedPreferences?: boolean;
        importedPlanId?: string | null;
      };
      if (result.ok) {
        if (localPreferences !== undefined) localStorage.removeItem(PREF_KEY);
        if (localPlan !== undefined) {
          localStorage.removeItem(PLAN_KEY);
          localStorage.removeItem(SHOP_KEY);
        }
      }
      return result;
    } catch {
      return null;
    }
  }, []);

  const loadAccountData = useCallback(async () => {
    const migration = await migrateLocalStorageToAccount();

    try {
      const prefResponse = await fetch("/api/preferences");
      if (prefResponse.ok) {
        const prefData = await prefResponse.json() as { preferences?: Partial<MealPreferences> | null };
        if (prefData.preferences) {
          skipNextPrefSync.current = true;
          setPreferences((current) => ({
            ...current,
            ...prefData.preferences,
            customTools: (prefData.preferences?.customTools ?? []).map(({ name }) => ({ name })),
          }));
        }
      }
    } catch {
      // Keep current preferences if fetch fails.
    }

    if (migration?.importedPlanId) {
      try {
        const planResponse = await fetch(`/api/plans/${encodeURIComponent(migration.importedPlanId)}`);
        if (planResponse.ok) {
          const planData = await planResponse.json() as { plan?: { id: string; payload: MealPlan } };
          if (planData.plan) {
            setPlan(planData.plan.payload);
            setActivePlanId(planData.plan.id);
            setPlanSaved(true);
          }
        }
      } catch {
        // Keep current plan if fetch fails.
      }
    }
  }, [migrateLocalStorageToAccount]);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const meResponse = await fetch("/api/auth/me");
        if (meResponse.ok) {
          const meData = await meResponse.json() as { user?: AuthUser };
          if (!cancelled && meData.user) {
            setUser(meData.user);
            await loadAccountData();
            return;
          }
        }
      } catch {
        // Fall back to localStorage when offline or unauthenticated.
      } finally {
        if (!cancelled) setAuthChecked(true);
      }

      try {
        const savedPreferences = localStorage.getItem(PREF_KEY);
        if (savedPreferences) {
          const parsed = JSON.parse(savedPreferences) as Partial<MealPreferences>;
          // Hydrate after mount to keep server and client markup identical.
          setPreferences((current) => ({
            ...current,
            ...parsed,
            customTools: (parsed.customTools ?? []).map(({ name }) => ({ name })),
          }));
        }
        const savedPlan = localStorage.getItem(PLAN_KEY);
        if (savedPlan) {
          setPlan(demoShoppingState(JSON.parse(savedPlan) as MealPlan));
          setPlanSaved(true);
        }
      } catch {
        setStorageMessage("Data tersimpan tidak bisa dibaca. Pilihan baru tetap bisa disimpan.");
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    };

    void init().finally(() => {
      if (!cancelled) setIsHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, [loadAccountData]);

  useEffect(() => {
    if (!isHydrated) return;
    if (user) {
      if (skipNextPrefSync.current) {
        skipNextPrefSync.current = false;
        return;
      }
      const timer = setTimeout(() => {
        void fetch("/api/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...preferences,
            customTools: preferences.customTools.map(({ name }) => ({ name })),
          }),
        }).catch(() => undefined);
      }, 500);
      return () => clearTimeout(timer);
    }

    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({
        ...preferences,
        customTools: preferences.customTools.map(({ name }) => ({ name })),
      }));
    } catch {
      // Surface localStorage failures instead of dropping saved preferences silently.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStorageMessage("Penyimpanan browser penuh. Hapus beberapa foto alat atau data situs.");
    }
  }, [preferences, isHydrated, user]);

  useEffect(() => {
    if (!isHydrated || !plan || !planSaved) return;
    if (user) return;
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
      localStorage.setItem(SHOP_KEY, JSON.stringify(plan.shoppingList.filter((item) => item.checked).map((item) => item.id)));
    } catch {
      // Surface localStorage failures instead of dropping the shopping state silently.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStorageMessage("Daftar belum tersimpan karena penyimpanan browser penuh.");
    }
  }, [plan, isHydrated, user, planSaved]);

  useEffect(() => {
    if (!confirmReset && !selectedRecipe && !authOpen && !historyOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirmReset(false);
        setSelectedRecipe(null);
        setAuthOpen(false);
        setHistoryOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmReset, selectedRecipe, authOpen, historyOpen]);

  const categories = useMemo(() => ["Semua", ...new Set(INGREDIENT_DATABASE.map((group) => group.category))], []);
  const filteredGroups = useMemo(() => INGREDIENT_DATABASE.filter((group) =>
    (ingredientSearch || category === "Semua" || category === group.category) &&
    (!ingredientSearch || group.items.some((item) => normalized(item).includes(normalized(ingredientSearch)))),
  ).map((group) => ({
    ...group,
    visibleItems: ingredientSearch ? group.items.filter((item) => normalized(item).includes(normalized(ingredientSearch))) : group.items,
  })), [category, ingredientSearch]);
  const selectedIngredients = ingredientTab === "dislikedIngredients"
    ? preferences.dislikedIngredients
    : preferences.pantryIngredients;
  const selectableVisibleIngredients = filteredGroups
    .flatMap((group) => group.visibleItems)
    .filter((name, index, names) => names.indexOf(name) === index)
    .filter((name) => ingredientTab !== "pantryIngredients" || !isRestricted(name, preferences));
  const allVisibleIngredientsSelected = selectableVisibleIngredients.length > 0 &&
    selectableVisibleIngredients.every((name) => selectedIngredients.includes(name));

  const updatePreference = <K extends keyof MealPreferences>(key: K, value: MealPreferences[K]) =>
    setPreferences((current) => {
      const next = { ...current, [key]: value };
      if (key === "allergies" || key === "dislikedIngredients") {
        next.pantryIngredients = current.pantryIngredients.filter((item) => !isRestricted(item, next));
      }
      return next;
    });
  const togglePreference = (key: "allergies" | "mealTimes" | "days" | "cookingTools" | "diets" | "cookingVibes", value: string) =>
    setPreferences((current) => {
      const selected = current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value];
      const next = { ...current, [key]: selected };
      if (key === "allergies") {
        next.pantryIngredients = current.pantryIngredients.filter((item) => !isRestricted(item, next));
      }
      return next;
    });
  const toggleIngredient = (name: string) => {
    if (ingredientTab === "pantryIngredients" && isRestricted(name, preferences)) return;
    setPreferences((current) => {
      const selected = current[ingredientTab].includes(name)
        ? current[ingredientTab].filter((item) => item !== name)
        : [...current[ingredientTab], name];
      const next = { ...current, [ingredientTab]: selected };
      if (ingredientTab === "dislikedIngredients") {
        next.pantryIngredients = current.pantryIngredients.filter((item) => !isRestricted(item, next));
      }
      return next;
    });
  };

  const fillExample = () => {
    setPreferences({
      ...initialPreferences, budget: 250_000, adults: 2, children: 1,
      mealTimes: ["Makan siang", "Makan malam"], days: ["Senin", "Selasa", "Rabu"],
      cookingVibes: ["Cepat & mudah"], pantryIngredients: ["Beras putih", "Bawang putih"],
    });
    setStep(0);
    setError("");
  };

  const toggleAllVisibleIngredients = () => {
    setPreferences((current) => {
      const currentSelection = ingredientTab === "dislikedIngredients"
        ? current.dislikedIngredients
        : current.pantryIngredients;
      const names = [...new Set(filteredGroups.flatMap((group) => group.visibleItems))]
        .filter((name) => ingredientTab !== "pantryIngredients" || !isRestricted(name, current));
      const allSelected = names.length > 0 && names.every((name) => currentSelection.includes(name));
      const nameSet = new Set(names);
      const nextSelection = allSelected
        ? currentSelection.filter((name) => !nameSet.has(name))
        : [...new Set([...currentSelection, ...names])];
      const next = ingredientTab === "dislikedIngredients"
        ? { ...current, dislikedIngredients: nextSelection }
        : { ...current, pantryIngredients: nextSelection };
      if (ingredientTab === "dislikedIngredients") {
        next.pantryIngredients = current.pantryIngredients.filter((item) => !isRestricted(item, next));
      }
      return next;
    });
  };

  const reset = () => {
    setPreferences(initialPreferences);
    setPlan(null);
    setPlanSaved(false);
    setActivePlanId(null);
    setStep(0);
    setView("wizard");
    setConfirmReset(false);
    localStorage.removeItem(PLAN_KEY);
    localStorage.removeItem(SHOP_KEY);
  };

  const saveCurrentPlan = async () => {
    if (!plan) return;
    setSavingPlan(true);
    setStorageMessage("");
    try {
      if (!user) {
        localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
        localStorage.setItem(SHOP_KEY, JSON.stringify(plan.shoppingList.filter((item) => item.checked).map((item) => item.id)));
        setPlanSaved(true);
        setToastMessage("Rencana tersimpan di browser ini.");
        return;
      }
      const response = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          preferences: {
            ...preferences,
            customTools: preferences.customTools.map(({ name }) => ({ name })),
          },
        }),
      });
      const saved = await response.json() as { plan?: { id: string }; error?: string };
      if (!response.ok || !saved.plan?.id) throw new Error(saved.error || "Rencana gagal disimpan.");
      setActivePlanId(saved.plan.id);
      setPlanSaved(true);
      setToastMessage("Rencana tersimpan di akunmu.");
    } catch (caught) {
      setStorageMessage(caught instanceof Error ? caught.message : "Rencana gagal disimpan.");
    } finally {
      setSavingPlan(false);
    }
  };

  const handlePlanChange = (nextPlan: MealPlan) => {
    setPlan(nextPlan);
    setPlanSaved(false);
    if (user && activePlanId) {
      void fetch(`/api/plans/${encodeURIComponent(activePlanId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: nextPlan }),
      }).then((response) => {
        if (response.ok) return;
        setStorageMessage("Perubahan rencana gagal disimpan ke akun.");
      }).catch(() => {
        setStorageMessage("Perubahan rencana gagal disimpan ke akun.");
      });
    }
  };

  const togglePinnedRecipe = (recipe: Recipe) => {
    if (!plan) return;
    handlePlanChange({
      ...plan,
      recipes: plan.recipes.map((item) => item.id === recipe.id ? { ...item, pinned: !item.pinned } : item),
    });
  };

  const swapRecipe = (recipe: Recipe) => {
    if (!plan) return;
    if (recipe.pinned) {
      setToastMessage("Lepas pin sebelum menukar menu ini.");
      return;
    }
    const swapped = swapPlannedRecipe(plan.recipes, recipe.id, (name) => isRestricted(name, preferences));
    if (!swapped) {
      setToastMessage("Belum ada menu lain yang aman untuk ditukar pada waktu makan ini.");
      return;
    }
    handlePlanChange({ ...plan, recipes: swapped.recipes });
    setToastMessage(`Menu ditukar dengan pilihan untuk ${swapped.replacementDay}.`);
  };

  const handleOpenSavedPlan = async (planId: string) => {
    const response = await fetch(`/api/plans/${encodeURIComponent(planId)}`);
    const data = await response.json() as {
      plan?: { id: string; payload: MealPlan; preferencesSnapshot?: Partial<MealPreferences> | null };
      error?: string;
    };
    if (!response.ok || !data.plan) {
      throw new Error(data.error || "Rencana tidak ditemukan.");
    }
    if (data.plan.preferencesSnapshot) {
      skipNextPrefSync.current = true;
      setPreferences((current) => ({
        ...current,
        ...data.plan?.preferencesSnapshot,
        customTools: (data.plan?.preferencesSnapshot?.customTools ?? []).map(({ name }) => ({ name })),
      }));
    }
    setPlan(data.plan.payload);
    setPlanSaved(true);
    setActivePlanId(data.plan.id);
    setDayFilter("Semua hari");
    setView("dashboard");
    setActiveTab("schedule");
  };

  const handlePlanDeleted = (planId: string) => {
    if (activePlanId === planId) {
      setActivePlanId(null);
      setPlan(null);
      setPlanSaved(false);
      setView("wizard");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
    setActivePlanId(null);
    setPlan(null);
    setPlanSaved(false);
    setPreferences(initialPreferences);
    setView("wizard");
    setStep(0);
  };

  const generatePlan = async () => {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...preferences,
          customTools: preferences.customTools.map(({ name }) => ({ name })),
        }),
      });
      const result = await response.json() as MealPlan & { error?: string; mode?: string };
      if (response.status === 503 && result.mode === "demo") {
        const demoPlan = makeDemoPlan(preferences);
        setPlan(demoPlan);
        setPlanSaved(false);
        setActivePlanId(null);
        setView("dashboard");
        setActiveTab("schedule");
        return;
      }
      if (!response.ok) throw new Error(result.error || "Rencana belum bisa dibuat.");
      const nextPlan: MealPlan = {
        ...result, mode: "ai",
        shoppingList: result.shoppingList.map((item) => ({ ...item, checked: false })),
      };
      setPlan(nextPlan);
      setActivePlanId(null);
      setView("dashboard");
      setActiveTab("schedule");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Terjadi kesalahan saat menyusun menu.");
    } finally {
      setLoading(false);
    }
  };

  const addManualIngredient = () => {
    const value = manualIngredient.trim();
    if (!value) return;
    if (ingredientTab === "pantryIngredients" && isRestricted(value, preferences)) {
      setError("Bahan ini termasuk daftar alergi atau tidak disukai.");
      return;
    }
    const selected = preferences[ingredientTab];
    if (!selected.includes(value)) updatePreference(ingredientTab, [...selected, value]);
    setManualIngredient("");
    setError("");
  };

  const addManualAllergy = () => {
    const value = manualAllergy.trim();
    if (!value) return;
    if (!preferences.allergies.includes(value)) {
      updatePreference("allergies", [...preferences.allergies, value]);
    }
    setManualAllergy("");
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return <>
          <p className="step-kicker">01 / Anggaran</p>
          <h2>Berapa anggaran belanja?</h2>
          <p className="step-description">Tentukan batas belanja bahan untuk semua hari dan waktu makan yang dipilih.</p>
          <label className="field-label" htmlFor="budget">Anggaran belanja</label>
          <div className="money-field"><span>Rp</span><input id="budget" inputMode="numeric" value={new Intl.NumberFormat("id-ID").format(preferences.budget)} onChange={(event) => updatePreference("budget", Number(event.target.value.replace(/\D/g, "")))} /></div>
          <p className="field-hint">Pilih nominal cepat atau ketik angka sendiri.</p>
          <div className="chip-list">{BUDGET_PRESETS.map((amount) => <button key={amount} type="button" className={`choice-chip budget-choice ${preferences.budget === amount ? "is-selected" : ""}`} onClick={() => updatePreference("budget", amount)}>{rupiah(amount)}</button>)}</div>
          <aside className="budget-insight" aria-live="polite">
            <MaterialIcon name="calculate" />
            <div>
              <strong>Insight anggaran</strong>
              {preferences.days.length && preferences.mealTimes.length && preferences.adults + preferences.children > 0
                ? <p>Rata-rata <b>{rupiah(Math.round(preferences.budget / (preferences.days.length * preferences.mealTimes.length * (preferences.adults + preferences.children * 0.65)) / 1_000) * 1_000)}</b> per porsi untuk setiap waktu makan. Ini pembagian rata, bukan harga pasar.</p>
                : <p>Pilih hari, waktu makan, dan jumlah porsi untuk melihat pembagian anggaran.</p>}
            </div>
          </aside>
        </>;
      case 1:
        return <>
          <p className="step-kicker">02 / Alergi</p><h2>Bahan yang perlu dihindari?</h2>
          <p className="step-description">Pilih alergi yang berlaku. Kami akan menandainya juga saat memilih stok dapur.</p>
          <ToggleChips options={ALLERGIES.filter((item) => item !== "Lainnya")} selected={preferences.allergies} onToggle={(value) => togglePreference("allergies", value)} />
          <label className="field-label" htmlFor="manual-allergy">Tambah alergi lain</label>
          <div className="inline-form"><input id="manual-allergy" value={manualAllergy} onChange={(event) => setManualAllergy(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addManualAllergy(); } }} placeholder="Contoh: biji tertentu" /><button className="button button-outline" type="button" onClick={addManualAllergy}><MaterialIcon name="add" />Tambah</button></div>
        </>;
      case 2:
        return <>
          <p className="step-kicker">03 / Porsi</p><h2>Untuk berapa orang?</h2>
          <p className="step-description">Porsi anak dihitung sekitar 0,65 porsi dewasa untuk memperkirakan jumlah bahan.</p>
          {(["adults", "children"] as const).map((key) => <div className="counter-row" key={key}><span><strong>{key === "adults" ? "Orang dewasa" : "Anak-anak"}</strong><small>{key === "adults" ? "Porsi standar" : "0,65 porsi dewasa"}</small></span><div className="counter"><button type="button" aria-label={`Kurangi ${key === "adults" ? "orang dewasa" : "anak"}`} onClick={() => updatePreference(key, Math.max(0, preferences[key] - 1))}>−</button><output>{preferences[key]}</output><button type="button" aria-label={`Tambah ${key === "adults" ? "orang dewasa" : "anak"}`} onClick={() => updatePreference(key, Math.min(30, preferences[key] + 1))}>+</button></div></div>)}
          <div className="portion-total"><span>Perkiraan setara porsi dewasa</span><strong>{(preferences.adults + preferences.children * 0.65).toFixed(2).replace(".", ",")}</strong></div>
        </>;
      case 3:
        return <>
          <p className="step-kicker">04 / Waktu makan</p><h2>Kapan menu disiapkan?</h2>
          <p className="step-description">Pilih waktu makan yang ingin masuk ke jadwal.</p>
          <ToggleChips options={MEAL_TIMES} selected={preferences.mealTimes} onToggle={(value) => togglePreference("mealTimes", value)} />
        </>;
      case 4:
        return <>
          <p className="step-kicker">05 / Hari memasak</p><h2>Pilih hari memasak</h2>
          <p className="step-description">Jadwal hanya dibuat untuk hari yang dipilih.</p>
          <div className="chip-list quick-days">
            {[["Semua hari", DAYS], ["Hari kerja", DAYS.slice(0, 5)], ["Akhir pekan", DAYS.slice(5)]].map(([label, days]) => <button key={label as string} type="button" className="choice-chip" onClick={() => updatePreference("days", days as string[])}>{label as string}</button>)}
          </div>
          <ToggleChips options={DAYS} selected={preferences.days} onToggle={(value) => togglePreference("days", value)} />
        </>;
      case 5:
        return <>
          <p className="step-kicker">06 / Alat masak</p><h2>Alat yang tersedia di dapur</h2>
          <p className="step-description">Menu akan memakai alat yang dipilih. Ganti foto di <code>public/images/alat/</code> kapan saja.</p>
          <div className="tool-grid">{COOKING_TOOLS.map((tool) => <ToolCard key={tool.id} tool={tool} selected={preferences.cookingTools.includes(tool.id)} onClick={() => togglePreference("cookingTools", tool.id)} />)}
            {preferences.customTools.map((tool, index) => <ToolCard key={`${tool.name}-${index}`} tool={{ id: `custom-${index}`, name: tool.name, image: tool.image || "" }} selected={preferences.cookingTools.includes(`custom-${index}`)} onClick={() => togglePreference("cookingTools", `custom-${index}`)} />)}
          </div>
          <div className="custom-tool">
            <div><h3>Tambah alat dengan foto</h3><p>Foto hanya dipakai di sesi browser ini.</p></div>
            <div className="inline-form"><label className="button button-outline upload-label"><MaterialIcon name="add" />Pilih foto<input ref={fileInput} type="file" accept="image/*" className="visually-hidden" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 2_000_000) { setError("Ukuran foto maksimal 2 MB."); return; }
              const reader = new FileReader();
              reader.onload = () => setManualToolImage(String(reader.result || ""));
              reader.onerror = () => setError("Foto tidak bisa dibaca. Pilih file lain.");
              reader.readAsDataURL(file);
            }} /></label><input aria-label="Nama alat masak" value={manualToolName} onChange={(event) => setManualToolName(event.target.value)} placeholder="Nama alat" /><button className="button button-primary" type="button" onClick={() => {
              const next = [...preferences.customTools, { name: manualToolName.trim(), image: manualToolImage }];
              setPreferences((current) => ({ ...current, customTools: next, cookingTools: [...current.cookingTools, `custom-${next.length - 1}`] }));
              setManualToolName(""); setManualToolImage("");
              if (fileInput.current) fileInput.current.value = "";
            }} disabled={!manualToolName.trim() || !manualToolImage}>Simpan alat</button></div>
            {manualToolImage && <Image src={manualToolImage} alt={`Pratinjau ${manualToolName || "foto alat masak"}`} width={100} height={75} unoptimized className="upload-preview" />}
          </div>
        </>;
      case 6:
        return <>
          <p className="step-kicker">07 / Pola makan</p><h2>Ada pola makan tertentu?</h2>
          <p className="step-description">Pilihan ini membantu menyaring ide menu. Tetap periksa label bahan saat berbelanja.</p>
          <ToggleChips options={DIETS} selected={preferences.diets} onToggle={(value) => togglePreference("diets", value)} />
        </>;
      case 7:
        return <>
          <p className="step-kicker">08 / Gaya memasak</p><h2>Menu seperti apa yang disukai?</h2>
          <p className="step-description">Pilih suasana memasak yang cocok untuk rutinitas rumah.</p>
          <ToggleChips options={COOKING_VIBES} selected={preferences.cookingVibes} onToggle={(value) => togglePreference("cookingVibes", value)} />
        </>;
      case 8:
        return <>
          <p className="step-kicker">09 / Kalori</p><h2>Gunakan target kalori?</h2>
          <p className="step-description">Angka kalori dari AI adalah perkiraan, bukan saran medis.</p>
          <div className="calorie-options">
            <button type="button" className={`calorie-card ${preferences.calorieTarget === null ? "is-selected" : ""}`} aria-pressed={preferences.calorieTarget === null} onClick={() => updatePreference("calorieTarget", null)}><strong>No target</strong><span>Bebas dari target harian</span></button>
            <button type="button" className={`calorie-card ${preferences.calorieTarget !== null ? "is-selected" : ""}`} aria-pressed={preferences.calorieTarget !== null} onClick={() => updatePreference("calorieTarget", preferences.calorieTarget ?? 2_000)}><strong>Punya target</strong><span>Tentukan kkal per hari per dewasa</span></button>
          </div>
          {preferences.calorieTarget !== null && <><label htmlFor="calories" className="field-label">Target kalori harian per orang dewasa</label><input id="calories" className="text-input mono" type="number" min={500} max={10_000} value={preferences.calorieTarget} onChange={(event) => updatePreference("calorieTarget", Number(event.target.value))} /><div className="chip-list">{CALORIE_PRESETS.map((value) => <button type="button" key={value} className={`choice-chip calorie-choice ${preferences.calorieTarget === value ? "is-selected" : ""}`} onClick={() => updatePreference("calorieTarget", value)}>{value.toLocaleString("id-ID")} kkal</button>)}</div></>}
        </>;
      default:
        return <>
          <p className="step-kicker">10 / Bahan dapur</p><h2>Atur bahan untuk menu</h2>
          <p className="step-description">Bahan alergi dan tidak disukai akan ditandai supaya tidak ikut dipilih sebagai stok dapur.</p>
          <div className="tab-row ingredient-tabs">
            <button type="button" className={ingredientTab === "dislikedIngredients" ? "active" : ""} onClick={() => setIngredientTab("dislikedIngredients")}>Bahan tidak disukai <span>{preferences.dislikedIngredients.length}</span></button>
            <button type="button" className={ingredientTab === "pantryIngredients" ? "active" : ""} onClick={() => setIngredientTab("pantryIngredients")}>Bahan yang sudah ada <span>{preferences.pantryIngredients.length}</span></button>
          </div>
          {(ingredientTab === "dislikedIngredients" ? preferences.dislikedIngredients : preferences.pantryIngredients).length > 0 && <div className="selected-ingredients" aria-label="Bahan terpilih">{(ingredientTab === "dislikedIngredients" ? preferences.dislikedIngredients : preferences.pantryIngredients).map((item) => <button key={item} type="button" className="selected-ingredient" onClick={() => toggleIngredient(item)}>{item}<MaterialIcon name="close" /></button>)}</div>}
          {ingredientTab === "pantryIngredients" && preferences.allergies.length > 0 && <p className="warning-note"><MaterialIcon name="error" /> Pilihan alergi ({preferences.allergies.join(", ")}) tidak bisa ditambahkan ke stok.</p>}
          <label htmlFor="ingredient-search" className="field-label">Cari semua bahan</label>
          <div className="search-field"><MaterialIcon name="search" /><input id="ingredient-search" value={ingredientSearch} onChange={(event) => setIngredientSearch(event.target.value)} placeholder="Ketik nama bahan..." /></div>
          <div className="popular-ingredients"><span>Bahan populer</span><div className="chip-list">{popularIngredients.map((item) => {
            const selectedItems = ingredientTab === "dislikedIngredients" ? preferences.dislikedIngredients : preferences.pantryIngredients;
            return <button key={item} type="button" className={`ingredient-chip ${selectedItems.includes(item) ? "is-selected" : ""}`} aria-pressed={selectedItems.includes(item)} onClick={() => toggleIngredient(item)}>{item}</button>;
          })}</div></div>
          <div className="category-row" aria-label="Filter kategori">{categories.map((item) => {
            const selectedItems = ingredientTab === "dislikedIngredients" ? preferences.dislikedIngredients : preferences.pantryIngredients;
            const count = item === "Semua" ? selectedItems.length : INGREDIENT_DATABASE.filter((group) => group.category === item).flatMap((group) => group.items).filter((name) => selectedItems.includes(name)).length;
            return <button key={item} type="button" className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}{item !== "Semua" && <span> {count}</span>}</button>;
          })}</div>
          <div className="ingredient-bulk-actions">
            <button type="button" className="button button-outline" disabled={selectableVisibleIngredients.length === 0} aria-pressed={allVisibleIngredientsSelected} onClick={toggleAllVisibleIngredients}>
              <MaterialIcon name={allVisibleIngredientsSelected ? "remove_done" : "select_all"} />
              {allVisibleIngredientsSelected ? "Batalkan pilihan yang tampil" : "Pilih semua yang tampil"}
            </button>
            <span>{selectableVisibleIngredients.filter((name) => selectedIngredients.includes(name)).length} dari {selectableVisibleIngredients.length} bahan tampil dipilih</span>
          </div>
          <div className="ingredient-groups">{filteredGroups.map((group) => {
            const groupKey = `${group.category}-${group.subcategory}`;
            const count = group.items.filter((item) => (ingredientTab === "dislikedIngredients" ? preferences.dislikedIngredients : preferences.pantryIngredients).includes(item)).length;
            return <details key={groupKey} open={Boolean(ingredientSearch) || openGroup === groupKey} onToggle={(event) => { if ((event.currentTarget as HTMLDetailsElement).open) setOpenGroup(groupKey); }} className="ingredient-group">
              <summary>{group.subcategory}<span>{count}<MaterialIcon name="expand_more" /></span></summary>
              <div className="ingredient-chip-list">{group.visibleItems.map((item) => {
                const restricted = ingredientTab === "pantryIngredients" && isRestricted(item, preferences);
                const selected = (ingredientTab === "dislikedIngredients" ? preferences.dislikedIngredients : preferences.pantryIngredients).includes(item);
                return <button key={item} type="button" disabled={restricted} title={restricted ? "Bahan ini ditandai sebagai alergi atau tidak disukai" : undefined} className={`ingredient-chip ${selected ? "is-selected" : ""} ${restricted ? "is-restricted" : ""}`} aria-pressed={selected} onClick={() => toggleIngredient(item)}>{item}{restricted && <MaterialIcon name="error" />}</button>;
              })}</div>
            </details>;
          })}</div>
          <label htmlFor="manual-ingredient" className="field-label">Tambah bahan lain</label>
          <div className="inline-form"><input id="manual-ingredient" value={manualIngredient} onChange={(event) => setManualIngredient(event.target.value)} onKeyDown={(event) => { if (event.key !== "Enter") return; event.preventDefault(); if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return; addManualIngredient(); }} placeholder="Tulis nama bahan" /><button type="button" className="button button-outline" onClick={addManualIngredient}><MaterialIcon name="add" />Tambah</button></div>
        </>;
    }
  };

  const renderHeader = () => <header className="topbar">
    <Link className="brand-lockup" href="/" aria-label="ite.food, beranda">
      <Image src="/logo.webp" alt="" width={34} height={34} className="brand-logo" priority />
      <span className="wordmark">ite.food</span>
    </Link>
    <nav className="top-links" aria-label="Navigasi utama">
      <button type="button" className={view === "wizard" ? "active" : ""} aria-current={view === "wizard" ? "page" : undefined} onClick={() => setView("wizard")}>Perencana menu</button>
      <button type="button" className={view === "dashboard" ? "active" : ""} aria-current={view === "dashboard" ? "page" : undefined} onClick={() => { setView("dashboard"); setActiveTab(plan ? "schedule" : "saved"); }}>Rencana saya</button>
    </nav>
    <div className="top-actions">
      {user ? <>
        <span className="account-name"><MaterialIcon name="person" />{user.name}</span>
        <button type="button" className="button button-text" onClick={() => setHistoryOpen(true)}><MaterialIcon name="history" />Riwayat</button>
        <button type="button" className="button button-text logout-action" onClick={() => void handleLogout()}><MaterialIcon name="logout" />Keluar</button>
      </> : authChecked && <button type="button" className="button button-outline" onClick={() => setAuthOpen(true)}><MaterialIcon name="login" />Masuk / Daftar</button>}
      {view === "wizard"
        ? <button type="button" className="button button-text" onClick={() => setConfirmReset(true)}><MaterialIcon name="restart_alt" />Reset</button>
        : <button type="button" className="button button-text" onClick={() => setView("wizard")}><MaterialIcon name="tune" />Ubah Kriteria</button>}
    </div>
  </header>;

  const renderDashboard = () => {
    if (!plan) return <ResultsDashboard>
      <div className="dashboard-heading">
        <div><p className="eyebrow">Rencana saya</p><h1>Menu tersimpan</h1></div>
        <button type="button" className="button button-outline" onClick={() => setView("wizard")}><MaterialIcon name="add" />Cari menu</button>
      </div>
      <SavedRecipesTab hidden={activeTab !== "saved"} refreshKey={savedRecipesRefreshKey} onRequireLogin={() => setAuthOpen(true)} />
      {activeTab !== "saved" && <section className="dashboard-empty">
        <MaterialIcon name="event_note" />
        <h1>Belum ada rencana menu</h1>
        <p>Menu yang kamu pilih dan simpan akan tampil di sini.</p>
        <button type="button" className="button button-primary" onClick={() => setView("wizard")}>Mulai cari menu</button>
      </section>}
    </ResultsDashboard>;
    const spendingProgress = plan.budget > 0 ? Math.min((plan.estimatedTotal / plan.budget) * 100, 100) : 0;
    const savings = plan.budget - plan.estimatedTotal;
    return <ResultsDashboard>
      <div className="dashboard-heading">
        <div><p className="eyebrow">Rencana dapur</p><h1>Menu untuk minggu ini</h1><p className="muted-copy">{plan.mode === "demo" ? "Contoh tampilan. Menu dan harga bukan rekomendasi atau harga pasar." : "Harga dan kalori adalah perkiraan AI, periksa kembali sebelum berbelanja."}</p></div>
        <div className="dashboard-actions">
          {!planSaved && <button type="button" className="button button-primary" disabled={savingPlan} onClick={() => void saveCurrentPlan()}><MaterialIcon name="bookmark_add" />{savingPlan ? "Menyimpan..." : "Simpan rencana"}</button>}
          {user && <button type="button" className="button button-outline" onClick={() => setHistoryOpen(true)}><MaterialIcon name="history" />Riwayat</button>}
          <button type="button" className="button button-outline" onClick={() => window.print()}><MaterialIcon name="print" />Cetak / Simpan PDF</button>
        </div>
      </div>
      {planSaved && <p className="inline-status" role="status"><MaterialIcon name="check_circle" />Rencana ini sudah tersimpan.</p>}
      {storageMessage && <p className="error-message" role="alert"><MaterialIcon name="error" />{storageMessage}</p>}
      {plan.mode === "demo" && <div className="demo-banner"><MaterialIcon name="info" /><span><strong>Mode demo</strong> Menu AI memerlukan Gemini. Rekomendasi resep gratis tersedia di tab Resep.</span></div>}
      <section className="budget-banner" aria-label="Ringkasan anggaran">
        <div className="budget-banner-top">
          <div><span>Total estimasi</span><strong className="mono">{rupiah(plan.estimatedTotal)}</strong></div>
          <div><span>Batas anggaran</span><strong className="mono">{rupiah(plan.budget)}</strong></div>
          <span className={`savings-badge ${savings < 0 ? "over-budget" : ""}`}>{savings < 0 ? `Melebihi ${rupiah(Math.abs(savings))}` : `Hemat ${rupiah(savings)}`}</span>
        </div>
        <div className="budget-progress" role="progressbar" aria-label="Pemakaian anggaran" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(spendingProgress)}>
          <span className={savings < 0 ? "over-budget" : ""} style={{ width: `${spendingProgress}%` }} />
        </div>
        <div className="budget-banner-foot"><span>{Math.round(spendingProgress)}% dari batas anggaran</span><span>{plan.averageCaloriesPerDay.toLocaleString("id-ID")} kkal / hari · {plan.recipes.length} menu</span></div>
      </section>
      <nav className="tab-row dashboard-tabs" aria-label="Bagian rencana">
        <button type="button" className={activeTab === "schedule" ? "active" : ""} aria-pressed={activeTab === "schedule"} onClick={() => setActiveTab("schedule")}><MaterialIcon name="calendar_month" />Jadwal menu</button>
        <button type="button" className={activeTab === "shopping" ? "active" : ""} aria-pressed={activeTab === "shopping"} onClick={() => setActiveTab("shopping")}><MaterialIcon name="shopping_basket" />Daftar belanja <span>{plan.shoppingList.length}</span></button>
        <button type="button" className={activeTab === "tips" ? "active" : ""} aria-pressed={activeTab === "tips"} onClick={() => setActiveTab("tips")}><MaterialIcon name="restaurant" />Catatan & tips</button>
        <button type="button" className={activeTab === "recipes" ? "active" : ""} aria-pressed={activeTab === "recipes"} onClick={() => setActiveTab("recipes")}><MaterialIcon name="search" />Resep</button>
        <button type="button" className={activeTab === "saved" ? "active" : ""} aria-pressed={activeTab === "saved"} onClick={() => setActiveTab("saved")}><MaterialIcon name="bookmark" />Menu tersimpan</button>
      </nav>
      {activeTab === "schedule" && <div className="dashboard-layout">
        <MealScheduleTab recipes={plan.recipes} day={dayFilter} onDayChange={setDayFilter} onOpenRecipe={setSelectedRecipe} onPinRecipe={togglePinnedRecipe} onSwapRecipe={swapRecipe} formatCurrency={rupiah} />
        <ShoppingListTab plan={plan} preferences={preferences} onPlanChange={handlePlanChange} onPantryChange={(items) => updatePreference("pantryIngredients", items)} formatCurrency={rupiah} compact />
      </div>}
      {activeTab === "shopping" && <ShoppingListTab plan={plan} preferences={preferences} onPlanChange={handlePlanChange} onPantryChange={(items) => updatePreference("pantryIngredients", items)} formatCurrency={rupiah} />}
      {activeTab === "tips" && <TipsTab plan={plan} />}
      <RecipeSuggestionsTab preferences={preferences} hidden={activeTab !== "recipes"} onSave={saveSuggestedRecipes} />
      <SavedRecipesTab hidden={activeTab !== "saved"} refreshKey={savedRecipesRefreshKey} onRequireLogin={() => setAuthOpen(true)} />
    </ResultsDashboard>;
  };

  if (view === "dashboard") return <div className="app-shell">
    {renderHeader()}
    {renderDashboard()}
    <footer className="site-footer"><span>ite.food</span><span>Rencana masak yang bisa kamu sesuaikan.</span></footer>
    {toastMessage && <div className="toast-message" role="status" aria-live="polite">{toastMessage}</div>}
    {selectedRecipe && <RecipeModal key={selectedRecipe.id} recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} formatCurrency={rupiah} />}
    {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onSuccess={async (loggedInUser) => { setUser(loggedInUser); await loadAccountData(); setSavedRecipesRefreshKey((current) => current + 1); }} />}
    {historyOpen && user && <HistoryModal activePlanId={activePlanId} formatCurrency={rupiah} onClose={() => setHistoryOpen(false)} onOpenPlan={handleOpenSavedPlan} onPlanDeleted={handlePlanDeleted} />}
  </div>;

  return <div className="app-shell">
    {renderHeader()}
    <main className="planner">
      <h1 className="visually-hidden">Perencana menu AI</h1>
      <ProgressBar steps={STEPS} currentStep={step} onStepChange={setStep} />
      <MobileSummaryStrip budget={preferences.budget} open={summaryOpen} onToggle={() => setSummaryOpen(!summaryOpen)} formatCurrency={rupiah} />
      <div className="planner-grid">
        <section className="step-panel" aria-live="polite">
          {renderStep()}
          {error && <p className="error-message" role="alert"><MaterialIcon name="error" />{error}</p>}
          {storageMessage && <p className="inline-status" role="status">{storageMessage}</p>}
          <div className="step-actions"><button type="button" className="button button-outline" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}><MaterialIcon name="arrow_back" />Kembali</button>{step < 9 ? <button type="button" className="button button-primary ts-button" onClick={() => setStep(Math.min(9, step + 1))}>Lanjutkan<MaterialIcon name="arrow_forward" /></button> : <button type="button" className="button button-primary ts-button" disabled={loading || !isHydrated || preferences.days.length === 0 || preferences.mealTimes.length === 0 || preferences.adults + preferences.children === 0} onClick={generatePlan}>{loading ? "Menyusun menu..." : "Susun rencana menu"}<MaterialIcon name="restaurant_menu" /></button>}</div>
        </section>
        <SummarySidebar preferences={preferences} open={summaryOpen} onExample={fillExample} onReset={() => setConfirmReset(true)} onStepChange={setStep} formatCurrency={rupiah} />
      </div>
    </main>
    <footer className="site-footer"><span>ite.food</span><span>Rencana masak yang bisa kamu sesuaikan.</span></footer>
    {confirmReset && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmReset(false); }}><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title" tabIndex={-1}><button type="button" className="icon-button modal-close" aria-label="Tutup konfirmasi" onClick={() => setConfirmReset(false)}><MaterialIcon name="close" /></button><div className="confirm-icon"><MaterialIcon name="restart_alt" /></div><h2 id="reset-title">Hapus pilihan dan rencana?</h2><p>Preferensi dan daftar menu yang tersimpan di browser akan dihapus.</p><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setConfirmReset(false)}>Batal</button><button type="button" className="button button-danger" onClick={reset}>Ya, reset</button></div></section></div>}
    {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onSuccess={async (loggedInUser) => { setUser(loggedInUser); await loadAccountData(); setSavedRecipesRefreshKey((current) => current + 1); }} />}
    {historyOpen && user && <HistoryModal activePlanId={activePlanId} formatCurrency={rupiah} onClose={() => setHistoryOpen(false)} onOpenPlan={handleOpenSavedPlan} onPlanDeleted={handlePlanDeleted} />}
  </div>;
}
