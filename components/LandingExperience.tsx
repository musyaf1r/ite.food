"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ArrowLeft, ArrowRight, LogOut } from "lucide-react";
import { COOKING_TOOLS, getVisibleCookingTools } from "@/data/cooking-tools";
import { BUDGET_PRESETS, parseBudgetAmount } from "@/data/options";
import { INGREDIENT_DATABASE } from "@/data/ingredients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const MEALS = ["Sarapan", "Bekal", "Makan siang", "Makan malam"];
const ALLERGIES = ["Susu/dairy", "Telur", "Kacang tanah", "Kacang pohon", "Gluten/gandum", "Kedelai", "Ikan", "Udang", "Kerang", "Krustasea", "Wijen", "Babi/non-halal", "Jagung"];

// Ganti target rak & sink: dobel klik bendanya (mode dev), lalu salin angka dari console.
const RAK_PIRING = { target: "375m 50m -220m", orbit: "0deg 80deg 0m" };
const WASTAFEL = { target: "150m -2m 16m", orbit: "100deg 75deg -10m" };

const DIETS = ["Vegetarian", "Vegan", "Pescatarian", "Keto", "Protein tinggi", "GLP-1 friendly", "Anti-inflammatory", "Mediterranean", "Rendah gula", "Rendah karbohidrat", "Halal friendly"];
const CATEGORIES = [...new Set(INGREDIENT_DATABASE.map((group) => group.category))];
// Sama dengan RAK_PIRING, hanya targetnya agak ke bawah (angka tengah).
const POLA_MAKAN = { target: "375m 40m -220m", orbit: "0deg 80deg 0m" };
const KULKAS = { target: "500m 25m -15m", orbit: "-65deg 80deg 50m" };

const kitchenCamera = {
  landing: { target: "342m 33m auto", orbit: "0deg 75deg 10m" },
  budget: { target: "342m 35m -55m", orbit: "0deg 75deg 100m" },
  tools: { target: "333m -5m -220m", orbit: "0deg 75deg 18m" },
  meals: RAK_PIRING,
  diet: POLA_MAKAN,
  fridge: KULKAS,
  allergy: WASTAFEL,
  done: KULKAS,
};

type Screen = "landing" | "budget" | "tools" | "meals" | "diet" | "allergy" | "fridge" | "done";
type AuthMode = "login" | "register";
type AuthUser = { id: string; name: string; email: string };
type AuthResponse = { user?: AuthUser; error?: string };

function setKitchenCamera(viewer: Element, screen: Screen) {
  const camera = kitchenCamera[screen];
  viewer.setAttribute("camera-target", camera.target);
  viewer.setAttribute("camera-orbit", camera.orbit);
}

function KitchenModel({ screen }: { screen: Screen }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const [status, setStatus] = useState("Menyiapkan dapur 3D…");

  useEffect(() => {
    const viewerContainer = containerRef.current;
    if (!viewerContainer) return;

    let disposed = false;
    let viewer: HTMLElement | null = null;
    const handleLoad = () => setStatus("");
    const handleError = () => setStatus("Model dapur belum bisa dimuat. Coba muat ulang halaman.");

    const mountViewer = async () => {
      try {
        await import("@google/model-viewer");
        if (disposed) return;

        viewer = document.createElement("model-viewer");
        setKitchenCamera(viewer, screenRef.current);
        viewer.setAttribute("src", "/dapur.glb");
        viewer.setAttribute("alt", "Dapur modern dengan peralatan masak");
        viewer.setAttribute("loading", "lazy");
        viewer.setAttribute("shadow-intensity", "0.6");
        viewer.setAttribute("interpolation-decay", "120");
        viewer.style.display = "block";
        viewer.style.width = "100%";
        viewer.style.height = "100%";
        viewer.addEventListener("load", handleLoad);
        viewer.addEventListener("error", handleError);
        viewerContainer.replaceChildren(viewer);
      } catch (error) {
        console.error("Gagal memuat viewer dapur 3D:", error);
        setStatus("Tampilan dapur 3D tidak dapat dimuat saat ini.");
      }
    };

    void mountViewer();
    return () => {
      disposed = true;
      viewer?.removeEventListener("load", handleLoad);
      viewer?.removeEventListener("error", handleError);
      viewerContainer.replaceChildren();
    };
  }, []);

  useEffect(() => {
    const viewer = containerRef.current?.querySelector("model-viewer");
    if (viewer) setKitchenCamera(viewer, screen);
  }, [screen]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const logPoint = (event: MouseEvent) => {
      const viewer = containerRef.current?.querySelector("model-viewer") as
        | (Element & { positionAndNormalFromPoint(x: number, y: number): { position: object } | null })
        | null;
      const hit = viewer?.positionAndNormalFromPoint(event.clientX, event.clientY);
      if (hit) console.log("target:", String(hit.position));
    };
    window.addEventListener("dblclick", logPoint);
    return () => window.removeEventListener("dblclick", logPoint);
  }, []);

  return (
    <div className="kitchen-model">
      <div className="model-viewer-slot" ref={containerRef} />
      {status && <p className="model-status" role="status">{status}</p>}
    </div>
  );
}

export default function LandingExperience() {
  const reducedMotion = useReducedMotion();
  const [screen, setScreen] = useState<Screen>("landing");
  const [budget, setBudget] = useState<bigint>(BUDGET_PRESETS[1]);
  const [budgetDraft, setBudgetDraft] = useState(String(BUDGET_PRESETS[1]));
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [activeTool, setActiveTool] = useState(0);
  const [carouselDirection, setCarouselDirection] = useState(1);
  const [meals, setMeals] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [diets, setDiets] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [query, setQuery] = useState("");
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const budgetTitleRef = useRef<HTMLHeadingElement>(null);
  const toolsTitleRef = useRef<HTMLHeadingElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const authTitleRef = useRef<HTMLHeadingElement>(null);
  const hasOpenedBudget = useRef(false);
  const transition = { duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] as const };
  const screenMotion = {
    initial: reducedMotion ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    exit: reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: -16, transition: { duration: 0.25 } },
    transition,
  };

  useEffect(() => {
    if (screen === "budget") hasOpenedBudget.current = true;
  }, [screen]);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (response.status === 401) return;

        const data = await response.json() as AuthResponse;
        if (!response.ok || !data.user) {
          throw new Error(data.error || "Gagal memeriksa sesi akun.");
        }
        if (active) setAuthUser(data.user);
      } catch (error) {
        console.error("Gagal memeriksa sesi akun:", error);
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const openAuth = (mode: AuthMode) => {
    setAuthError("");
    setAuthMode(mode);
  };

  const closeAuth = () => {
    setAuthError("");
    setAuthMode(null);
  };

  const handleLogout = async () => {
    setLogoutError("");
    setLogoutLoading(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Gagal keluar dari sesi.");
      setAuthUser(null);
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Gagal keluar dari sesi.");
    } finally {
      setLogoutLoading(false);
    }
  };

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!authMode) return;

    setAuthError("");
    setAuthLoading(true);
    try {
      const isLogin = authMode === "login";
      const response = await fetch(isLogin ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isLogin
            ? { email: authEmail, password: authPassword }
            : { name: authName, email: authEmail, password: authPassword },
        ),
      });
      const data = await response.json() as AuthResponse;
      if (!response.ok || !data.user) {
        throw new Error(data.error || "Autentikasi gagal.");
      }

      setAuthUser(data.user);
      setAuthPassword("");
      setAuthMode(null);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setAuthLoading(false);
    }
  };

  const updateBudget = (value: bigint) => {
    setBudget(value);
    setBudgetDraft(value.toString());
  };

  const budgetDraftAmount = parseBudgetAmount(budgetDraft);

  const updateBudgetDraft = (value: string) => {
    setBudgetDraft(value);
    const amount = parseBudgetAmount(value);
    if (amount !== null) setBudget(amount);
  };

  const toggleTool = (id: string) => {
    setSelectedTools((current) => (
      current.includes(id) ? current.filter((toolId) => toolId !== id) : [...current, id]
    ));
  };

  const moveTool = (direction: -1 | 1) => {
    setCarouselDirection(direction);
    setActiveTool((current) => (current + direction + COOKING_TOOLS.length) % COOKING_TOOLS.length);
  };

  const visibleTools = getVisibleCookingTools(activeTool);
  const selectedEquipment = COOKING_TOOLS.filter((tool) => selectedTools.includes(tool.id));

  const toggle = (item: string) => (current: string[]) => (
    current.includes(item) ? current.filter((value) => value !== item) : [...current, item]
  );
  const previousScreen: Record<Screen, Screen> = {
    landing: "landing", budget: "landing", tools: "budget", meals: "tools", diet: "meals", allergy: "diet", fridge: "allergy", done: "fridge",
  };

  const steps = {
    meals: { title: "Mau masak untuk kapan?", hint: "Boleh pilih lebih dari satu.", options: MEALS, value: meals, set: setMeals, next: "diet" },
    diet: { title: "Pola makanmu seperti apa?", hint: "Kosongkan kalau tidak ada.", options: DIETS, value: diets, set: setDiets, next: "allergy" },
    allergy: { title: "Ada alergi atau pantangan?", hint: "Kosongkan kalau tidak ada.", options: ALLERGIES, value: allergies, set: setAllergies, next: "fridge" },
    fridge: {
      title: "Ada bahan apa di kulkas?",
      hint: "Cari atau pilih per kategori.",
      options: [...new Set(INGREDIENT_DATABASE
        .filter((group) => query.trim() || group.category === category)
        .flatMap((group) => group.items))]
        .filter((item) => item.toLowerCase().includes(query.trim().toLowerCase())),
      value: ingredients, set: setIngredients, next: "done",
    },
  } as const;
  const step = screen === "meals" || screen === "diet" || screen === "allergy" || screen === "fridge" ? steps[screen] : null;
  const summary = [
    { label: "Alat", items: selectedEquipment.map((tool) => tool.name) },
    { label: "Waktu makan", items: meals },
    { label: "Pola makan", items: diets },
    { label: "Alergi", items: allergies },
    { label: "Bahan", items: ingredients },
  ];

  return (
    <main
      className={`landing-shell ${screen !== "landing" ? "budget-open" : ""}`}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (authMode) closeAuth();
        else setScreen(previousScreen[screen]);
      }}
    >
      <header className={`landing-header ${screen !== "landing" ? "is-searching" : ""}`}>
        <motion.div layout transition={transition} className="landing-brand">
          <Image src="/logo.webp" width={38} height={38} alt="" priority />
          <span>ite.food</span>
        </motion.div>
        <AnimatePresence initial={false}>
          {screen !== "landing" && (
            <motion.button
              key="header-recipe"
              type="button"
              className="header-recipe-button"
              initial={reducedMotion ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
              transition={transition}
              aria-current="step"
              onClick={() => setScreen("budget")}
            >
              Cari resep
            </motion.button>
          )}
        </AnimatePresence>
        {screen !== "landing" && (
          <div className="header-account-actions">
            {authUser ? (
              <>
                {logoutError && <p className="header-logout-error" role="alert">{logoutError}</p>}
                <Button
                  type="button"
                  variant="outline"
                  className="header-logout-button"
                  disabled={logoutLoading}
                  onClick={handleLogout}
                >
                  <LogOut size={15} aria-hidden="true" />
                  {logoutLoading ? "Keluar..." : "Keluar"}
                </Button>
              </>
            ) : (
              <Button type="button" onClick={() => openAuth("login")}>Masuk</Button>
            )}
          </div>
        )}
      </header>

      <section className="landing-hero" id="beranda">
        <motion.div
          layout
          className={`kitchen-stage-frame ${screen !== "landing" ? "is-wide" : ""}`}
          transition={transition}
        >
          <div className={`kitchen-stage ${screen !== "landing" ? "is-wide" : ""}`}>
            <div className="kitchen-wash" />
            <KitchenModel screen={screen} />
          </div>
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          {screen === "landing" ? (
            <motion.div
              key="landing"
              className="landing-content"
              {...screenMotion}
              onAnimationComplete={() => {
                if (hasOpenedBudget.current) searchButtonRef.current?.focus();
              }}
            >
              <p className="hero-eyebrow">MENU RUMAHAN, LEBIH TERENCANA</p>
              <h1>
                {authUser
                  ? <>Halo, selamat datang<br /><em>{authUser.name}</em></>
                  : <>Masak enak,<br /><em>tanpa bingung</em></>}
              </h1>
              <p className="hero-description">
                {authUser
                  ? `Kamu masuk sebagai ${authUser.email}.`
                  : "Rencanakan masakanmu sesuai budget dan alat dapurmu."}
              </p>
              <div className="guest-search">
                <button
                  ref={searchButtonRef}
                  type="button"
                  className="search-recipe-button"
                  onClick={() => setScreen("budget")}
                >
                  Cari resep <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          ) : screen === "budget" ? (
            <motion.section
              key="budget"
              className="budget-layer"
              aria-labelledby="budget-title"
              {...screenMotion}
              onAnimationComplete={() => budgetTitleRef.current?.focus()}
            >
              <div className="budget-card">
                <button className="budget-back" type="button" onClick={() => setScreen("landing")}>
                  <ArrowLeft size={16} aria-hidden="true" /> Kembali
                </button>
                <p className="budget-eyebrow">Satu langkah sebelum mencari</p>
                <h2 id="budget-title" ref={budgetTitleRef} tabIndex={-1}>Tentukan budget masakmu</h2>
                <p className="budget-description">Pilih batas belanja untuk resep yang ingin kamu cari.</p>
                <label className="budget-label" htmlFor="custom-budget">Nominal custom (Rp)</label>
                <input
                  id="custom-budget"
                  className="budget-custom-input"
                  type="text"
                  inputMode="numeric"
                  placeholder="350000"
                  pattern="[0-9]*"
                  value={budgetDraft}
                  onChange={(event) => updateBudgetDraft(event.currentTarget.value)}
                  aria-invalid={budgetDraftAmount === null}
                  aria-describedby="budget-input-hint"
                />
                <p id="budget-input-hint" className={`budget-input-hint ${budgetDraftAmount === null ? "has-error" : ""}`} aria-live="polite">
                  {budgetDraftAmount === null
                    ? "Masukkan angka bulat lebih dari Rp0."
                    : "Tidak ada batas maksimum. Masukkan angka tanpa titik, misalnya 350000."}
                </p>
                <div className="budget-presets" aria-label="Rekomendasi budget">
                  <p className="budget-presets-label">Rekomendasi budget</p>
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      className={budget === preset ? "selected" : ""}
                      aria-pressed={budget === preset}
                      onClick={() => updateBudget(preset)}
                    >
                      {currency.format(preset)}
                    </button>
                  ))}
                </div>
                <button className="budget-submit" type="button" disabled={budgetDraftAmount === null} onClick={() => setScreen("tools")}>
                  Terapkan budget <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </motion.section>
          ) : screen === "tools" ? (
            <motion.section
              key="tools"
              className="tools-layer"
              aria-labelledby="tools-title"
              {...screenMotion}
              onAnimationComplete={() => toolsTitleRef.current?.focus()}
            >
              <button className="budget-back tools-back" type="button" onClick={() => setScreen("budget")}>
                <ArrowLeft size={16} aria-hidden="true" /> Kembali ke budget
              </button>
              <div className="equipment-section">
                <p className="equipment-eyebrow">Peralatan dapur</p>
                <h2 id="tools-title" ref={toolsTitleRef} tabIndex={-1}>Pilih alat masakmu</h2>
                <p className="equipment-description">Jelajahi alat yang tersedia untuk membantu proses memasak.</p>
                <div className="equipment-carousel" role="region" aria-label="Koleksi alat dapur" aria-roledescription="carousel">
                  <button className="carousel-arrow" type="button" aria-label="Alat sebelumnya" onClick={() => moveTool(-1)}>
                    <ArrowLeft size={20} aria-hidden="true" />
                  </button>
                  <div className="equipment-track">
                    <AnimatePresence initial={false} mode="popLayout">
                      {visibleTools.map(({ position, index, tool }) => (
                        <motion.div
                          key={tool.id}
                          layout="position"
                          className={`equipment-slide ${position === 0 ? "is-current" : "is-neighbor"}`}
                          initial={reducedMotion ? false : { opacity: 0, x: carouselDirection * 24 }}
                          animate={{ opacity: 1, scale: position === 0 ? 1 : 0.9, x: 0 }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: carouselDirection * -24 }}
                          transition={{ duration: reducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
                          role="group"
                          aria-roledescription="slide"
                          aria-label={`${tool.name}, ${index + 1} dari ${COOKING_TOOLS.length}`}
                        >
                          <article className={`equipment-card ${position === 0 ? "is-current" : "is-neighbor"} ${selectedTools.includes(tool.id) ? "is-selected" : ""}`}>
                            <span className="equipment-image-wrap">
                              <Image src={tool.image} width={640} height={640} sizes="(max-width: 760px) 78vw, 28vw" alt="" />
                            </span>
                            <span className="equipment-name">{tool.name}</span>
                          </article>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  <button className="carousel-arrow" type="button" aria-label="Alat berikutnya" onClick={() => moveTool(1)}>
                    <ArrowRight size={20} aria-hidden="true" />
                  </button>
                </div>
                {visibleTools.filter((v) => v.position === 0).map(({ tool }) => {
                  const selected = selectedTools.includes(tool.id);
                  return (
                    <Button
                      key={tool.id}
                      type="button"
                      className="equipment-select-button mx-auto flex"
                      variant={selected ? "outline" : "default"}
                      aria-pressed={selected}
                      onClick={() => toggleTool(tool.id)}
                    >
                      {selected && <Check size={16} aria-hidden="true" />}
                      {selected ? "Hapus pilihan" : "Pilih alat"}
                    </Button>
                  );
                })}
                <p className="equipment-count" aria-live="polite">{activeTool + 1} / {COOKING_TOOLS.length}</p>
                <button className="budget-submit !w-auto" type="button" disabled={selectedTools.length === 0} onClick={() => setScreen("meals")}>
                  Lanjut <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </motion.section>
          ) : (
            <motion.section
              key={screen}
              className="budget-layer"
              style={{ placeItems: "center start" }}
              aria-labelledby="step-title"
              {...screenMotion}
            >
              <div className="budget-card max-h-full overflow-y-auto">
                <button className="budget-back" type="button" onClick={() => setScreen(previousScreen[screen])}>
                  <ArrowLeft size={16} aria-hidden="true" /> Kembali
                </button>
                <h2 id="step-title">{step?.title ?? "Pilihanmu sudah lengkap"}</h2>
                <p className="budget-description">{step?.hint ?? "Cek lagi semua pilihanmu di panel Daftar."}</p>
                {step && (
                  <>
                    {screen === "fridge" && (
                      <>
                        <input
                          className="budget-custom-input mb-3"
                          type="search"
                          aria-label="Cari bahan"
                          placeholder="Cari bahan, misalnya tempe"
                          value={query}
                          onChange={(event) => setQuery(event.currentTarget.value)}
                        />
                        <div className="budget-presets mb-3">
                          {CATEGORIES.map((name) => (
                            <button
                              key={name}
                              type="button"
                              className={!query.trim() && category === name ? "selected" : ""}
                              onClick={() => { setCategory(name); setQuery(""); }}
                            >
                              {name}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    <div className={`budget-presets ${screen === "fridge" ? "max-h-[28vh] overflow-y-auto border-t pt-3" : ""}`}>
                      {step.options.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className={step.value.includes(item) ? "selected" : ""}
                          aria-pressed={step.value.includes(item)}
                          onClick={() => step.set(toggle(item))}
                        >
                          {item}
                        </button>
                      ))}
                      {step.options.length === 0 && <p className="budget-input-hint">Bahan tidak ditemukan.</p>}
                    </div>
                    <button
                      className="budget-submit"
                      type="button"
                      disabled={screen === "meals" && meals.length === 0}
                      onClick={() => setScreen(step.next)}
                    >
                      Lanjut <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </section>

      {screen !== "landing" && screen !== "budget" && (
        <aside className="budget-summary" style={{ position: "fixed", top: 90, right: 16, width: 210, zIndex: 10 }} aria-label="Daftar pilihan">
          <details>
            <summary className="cursor-pointer">
              <strong className="text-sm">Daftar</strong>
              <span className="mt-1 block text-xs tabular-nums">
                {currency.format(budget)} · {summary.reduce((total, group) => total + group.items.length, 0)} pilihan
              </span>
            </summary>
            {summary.map(({ label, items }) => (
              <div className="selected-tools-list" key={label}>
                <h3>{label} <span>{items.length}</span></h3>
                {items.length > 0
                  ? <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                  : <p>Belum dipilih.</p>}
              </div>
            ))}
          </details>
        </aside>
      )}

      <AnimatePresence>
        {authMode !== null && (
          <motion.div
            key="auth-overlay"
            className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.section
              className="auth-content max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="auth-title"
              initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={transition}
              onAnimationComplete={() => authTitleRef.current?.focus()}
            >
              <button className="budget-back auth-back" type="button" onClick={closeAuth}>
                <ArrowLeft size={16} aria-hidden="true" /> Kembali
              </button>
              <p className="auth-eyebrow">Akun ite.food</p>
              <h2 id="auth-title" ref={authTitleRef} tabIndex={-1}>
                {authMode === "login" ? "Masuk ke akunmu" : "Buat akun baru"}
              </h2>
              <p className="auth-description">
                {authMode === "login"
                  ? "Masuk untuk menyimpan preferensi dan data masakmu."
                  : "Daftar agar data masakmu tersimpan di akun."}
              </p>
              <div className="auth-mode-switch" role="group" aria-label="Pilih mode akun">
                <Button
                  type="button"
                  variant={authMode === "login" ? "default" : "outline"}
                  aria-pressed={authMode === "login"}
                  onClick={() => openAuth("login")}
                >
                  Masuk
                </Button>
                <Button
                  type="button"
                  variant={authMode === "register" ? "default" : "outline"}
                  aria-pressed={authMode === "register"}
                  onClick={() => openAuth("register")}
                >
                  Daftar
                </Button>
              </div>
              <form className="auth-form" onSubmit={handleAuthSubmit}>
                {authMode === "register" && (
                  <div className="auth-field">
                    <label htmlFor="auth-name">Nama</label>
                    <Input
                      id="auth-name"
                      value={authName}
                      onChange={(event) => setAuthName(event.currentTarget.value)}
                      placeholder="Nama lengkap"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={80}
                    />
                  </div>
                )}
                <div className="auth-field">
                  <label htmlFor="auth-email">Email</label>
                  <Input
                    id="auth-email"
                    type="email"
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.currentTarget.value)}
                    placeholder="nama@contoh.com"
                    autoComplete="email"
                    required
                    maxLength={120}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="auth-password">Kata sandi</label>
                  <Input
                    id="auth-password"
                    type="password"
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.currentTarget.value)}
                    placeholder={authMode === "register" ? "Minimal 6 karakter" : "Masukkan kata sandi"}
                    autoComplete={authMode === "register" ? "new-password" : "current-password"}
                    required
                    minLength={authMode === "register" ? 6 : 1}
                    maxLength={128}
                  />
                </div>
                {authError && <p className="auth-error" role="alert">{authError}</p>}
                <Button className="auth-submit" type="submit" disabled={authLoading}>
                  {authLoading ? "Memproses..." : authMode === "login" ? "Masuk" : "Daftar sekarang"}
                </Button>
              </form>
              <p className="auth-guest-note">
                Atau{" "}
                <button type="button" onClick={closeAuth}>lanjut tanpa akun</button>
              </p>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}