import { useState, type Dispatch, type SetStateAction } from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { ArrowRight, Moon, Package, Sun, Sunrise } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { INGREDIENT_DATABASE } from "@/data/ingredients";
import { ALLERGIES, CARD, DIETS, MEALS, PANEL_SLIDE, CardTop, Chip, type Screen } from "./shared";

const CATEGORIES = [...new Set(INGREDIENT_DATABASE.map((group) => group.category))];
const MEAL_ICONS = [Sunrise, Package, Sun, Moon];
type ListSetter = Dispatch<SetStateAction<string[]>>;

export default function PreferencesPanel({ screen, meals, setMeals, diets, setDiets, allergies, setAllergies, ingredients, setIngredients, avoided, setAvoided, previousScreen, onNavigate, screenMotion, reducedMotion }: {
  screen: Extract<Screen, "meals" | "diet" | "allergy" | "fridge" | "done">;
  meals: string[];
  setMeals: ListSetter;
  diets: string[];
  setDiets: ListSetter;
  allergies: string[];
  setAllergies: ListSetter;
  ingredients: string[];
  setIngredients: ListSetter;
  avoided: string[];
  setAvoided: ListSetter;
  previousScreen: Record<Screen, Screen>;
  onNavigate: (screen: Screen) => void;
  screenMotion: HTMLMotionProps<"section">;
  reducedMotion: boolean;
}) {
  const [fridgeTab, setFridgeTab] = useState<"have" | "avoid">("have");
  const [slide, setSlide] = useState(0);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [query, setQuery] = useState("");

  const steps = {
    meals: { title: "Mau masak untuk kapan?", hint: "Boleh pilih lebih dari satu.", options: MEALS, value: meals, set: setMeals, next: "diet" },
    diet: { title: "Pola makanmu seperti apa?", hint: "Kosongkan kalau tidak ada.", options: DIETS, value: diets, set: setDiets, next: "allergy" },
    allergy: { title: "Ada alergi atau pantangan?", hint: "Kosongkan kalau tidak ada.", options: ALLERGIES, value: allergies, set: setAllergies, next: "fridge" },
    fridge: { title: "Isi kulkasmu", hint: "Tandai bahan yang ada dan yang mau dihindari.", options: [] as string[], value: ingredients, set: setIngredients, next: "done" },
  } as const;
  const step = screen === "done" ? null : steps[screen];
  const avoiding = fridgeTab === "avoid";
  const picked = avoiding ? avoided : ingredients;
  const toggle = (item: string) => (current: string[]) => (
    current.includes(item) ? current.filter((value) => value !== item) : [...current, item]
  );
  const pick = (items: readonly string[], remove: boolean) => {
    const [setActive, setOther] = avoiding ? [setAvoided, setIngredients] : [setIngredients, setAvoided];
    setActive((current) => remove
      ? current.filter((item) => !items.includes(item))
      : [...new Set([...current, ...items])]);
    if (!remove) setOther((current) => current.filter((item) => !items.includes(item)));
  };
  const search = query.trim().toLowerCase();
  const groups = INGREDIENT_DATABASE
    .filter((group) => search || group.category === category)
    .map((group) => ({ ...group, items: group.items.filter((item) => item.toLowerCase().includes(search)) }))
    .filter((group) => group.items.length > 0);

  return (
    <motion.section
      key={screen}
      className="budget-layer max-[760px]:!items-end max-[760px]:!justify-items-center max-[760px]:!p-0"
      style={{ placeItems: "center start" }}
      aria-labelledby="step-title"
      {...screenMotion}
    >
      <div className={CARD}>
        <CardTop screen={screen} onBack={() => onNavigate(previousScreen[screen])} />
        <h2 id="step-title" className="m-0 text-3xl font-extrabold tracking-tight">{step?.title ?? "Pilihanmu sudah lengkap"}</h2>
        <p className="mb-5 mt-2 text-sm text-black/55">{step?.hint ?? "Cek lagi semua pilihanmu di panel Daftar."}</p>
        {step && (
          <>
            {screen === "fridge" && (
              <>
                <div className="relative mb-3 grid grid-cols-2 gap-1 rounded-full bg-black/5 p-1" role="group" aria-label="Jenis daftar bahan">
                  <motion.span
                    aria-hidden="true"
                    className="absolute bottom-1 left-1 top-1 w-[calc(50%-6px)] rounded-full shadow-md"
                    initial={false}
                    animate={{ x: avoiding ? "calc(100% + 4px)" : "0%", backgroundColor: avoiding ? "#a63e3b" : "#075a76" }}
                    transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                  />
                  {(["have", "avoid"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={fridgeTab === tab}
                      onClick={() => { setSlide(tab === "avoid" ? 1 : -1); setFridgeTab(tab); }}
                      className={`relative rounded-full py-2 transition-colors duration-300 ${fridgeTab === tab ? "!text-white" : "!text-black/55"}`}
                    >
                      <span className="relative text-xs font-bold">
                        {tab === "have" ? `Yang ada (${ingredients.length})` : `Tidak disuka (${avoided.length})`}
                      </span>
                    </button>
                  ))}
                </div>
                <Input
                  type="search"
                  aria-label="Cari bahan"
                  placeholder="Cari bahan, misalnya tempe"
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
                <div className="my-3 flex flex-wrap gap-1.5">
                  {CATEGORIES.map((name) => (
                    <Chip key={name} label={name} selected={!search && category === name} onClick={() => { setSlide(0); setCategory(name); setQuery(""); }} />
                  ))}
                </div>
                <div className="relative h-[32vh] overflow-hidden max-[760px]:h-[22svh]">
                  <AnimatePresence initial={false} custom={slide}>
                    <motion.div
                      key={`${fridgeTab}-${category}`}
                      custom={slide}
                      variants={PANEL_SLIDE}
                      initial={reducedMotion ? false : "enter"}
                      animate="center"
                      exit={reducedMotion ? { opacity: 0 } : "exit"}
                      transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 space-y-2 overflow-y-auto"
                    >
                      {groups.map((group) => {
                        const all = group.items.every((item) => picked.includes(item));
                        return (
                          <section key={`${group.category}-${group.subcategory}`} className="rounded-2xl bg-[#f7f8f5] p-3">
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <h3 className="m-0 text-xs font-bold">{group.subcategory}</h3>
                              {avoiding && (
                                <Button type="button" variant="outline" className="!min-h-8 shrink-0 !px-3" onClick={() => pick(group.items, all)}>
                                  {all ? "Batalkan semua" : "Pilih semua"}
                                </Button>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {group.items.map((item) => (
                                <Chip key={item} disabled={!avoiding && avoided.includes(item)} danger={avoiding} label={item} selected={picked.includes(item)} onClick={() => pick([item], picked.includes(item))} />
                              ))}
                            </div>
                          </section>
                        );
                      })}
                      {groups.length === 0 && <p className="text-xs text-black/50">Bahan tidak ditemukan.</p>}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            )}
            {screen === "meals" ? (
              <div className="grid grid-cols-2 gap-3">
                {MEALS.map((item, index) => {
                  const Icon = MEAL_ICONS[index];
                  const selected = meals.includes(item);
                  return (
                    <motion.button
                      key={item}
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={selected}
                      onClick={() => setMeals(toggle(item))}
                      className={`rounded-2xl border p-4 ${selected ? "border-[#075a76] bg-[#075a76] !text-white" : "border-black/10 bg-white"}`}
                    >
                      <span className="flex flex-col items-center gap-2 text-sm font-semibold">
                        <Icon size={24} aria-hidden="true" />
                        {item}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            ) : screen !== "fridge" && (
              <div className="flex flex-wrap content-start gap-2">
                {step.options.map((item) => (
                  <Chip key={item} label={item} selected={step.value.includes(item)} onClick={() => step.set(toggle(item))} />
                ))}
              </div>
            )}
            <Button type="button" className="mt-6 w-full" disabled={screen === "meals" && meals.length === 0} onClick={() => onNavigate(step.next)}>
              Lanjut <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
    </motion.section>
  );
}
