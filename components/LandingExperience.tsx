"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { COOKING_TOOLS } from "@/data/cooking-tools";
import { BUDGET_PRESETS, parseBudgetAmount } from "@/data/options";
import AuthDialog from "@/components/landing/AuthDialog";
import BudgetPanel from "@/components/landing/BudgetPanel";
import KitchenLoadingOverlay from "@/components/landing/KitchenLoadingOverlay";
import KitchenModel from "@/components/landing/KitchenModel";
import LandingHeader from "@/components/landing/LandingHeader";
import PreferencesPanel from "@/components/landing/PreferencesPanel";
import SelectionSummary from "@/components/landing/SelectionSummary";
import ToolsPanel from "@/components/landing/ToolsPanel";
import type { AuthMode, AuthResponse, AuthUser, Screen } from "@/components/landing/shared";
import DoneCard from "@/components/landing/DoneCard";

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function LandingExperience() {
  const reducedMotion = useReducedMotion() ?? false;
  const [screen, setScreen] = useState<Screen>("landing");
  const [budget, setBudget] = useState<bigint>(BUDGET_PRESETS[1]);
  const [budgetDraft, setBudgetDraft] = useState(String(BUDGET_PRESETS[1]));
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [meals, setMeals] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [diets, setDiets] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [avoided, setAvoided] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [authError, setAuthError] = useState("");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const hasOpenedBudget = useRef(false);
  const handleReady = useCallback(() => setReady(true), []);
  const transition = { duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] as const };
  const screenMotion = {
    initial: reducedMotion ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    exit: reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: -16, transition: { duration: 0.25 } },
    transition,
  };
  const previousScreen: Record<Screen, Screen> = {
    landing: "landing",
    budget: "landing",
    tools: "budget",
    meals: "tools",
    diet: "meals",
    allergy: "diet",
    fridge: "allergy",
    done: "fridge",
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

  const updateBudget = (value: bigint) => {
    setBudget(value);
    setBudgetDraft(value.toString());
  };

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

  const selectedEquipment = COOKING_TOOLS.filter((tool) => selectedTools.includes(tool.id));
  const summary = [
    { label: "Alat", items: selectedEquipment.map((tool) => tool.name) },
    { label: "Waktu makan", items: meals },
    { label: "Pola makan", items: diets },
    { label: "Alergi", items: allergies },
    { label: "Bahan ada", items: ingredients },
    { label: "Tidak disuka", items: avoided },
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
      <LandingHeader
        searching={screen !== "landing"}
        reducedMotion={reducedMotion}
        transition={transition}
        authUser={authUser}
        logoutLoading={logoutLoading}
        logoutError={logoutError}
        onLogin={() => openAuth("login")}
        onSearch={() => setScreen("budget")}
        onLogout={handleLogout}
      />

      <section className="landing-hero" id="beranda">
        <motion.div
          layout
          className={`kitchen-stage-frame ${screen !== "landing" ? "is-wide max-[760px]:!bottom-[47svh]" : ""}`}
          transition={transition}
        >
          <div className={`kitchen-stage ${screen !== "landing" ? "is-wide" : ""}`}>
            <div className="kitchen-wash" />
            <KitchenModel screen={screen} onProgress={setProgress} onReady={handleReady} />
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
            <BudgetPanel
              key="budget"
              budget={budget}
              budgetDraft={budgetDraft}
              onBack={() => setScreen("landing")}
              onDraftChange={updateBudgetDraft}
              onBudgetChange={updateBudget}
              onContinue={() => setScreen("tools")}
              screenMotion={screenMotion}
            />
          ) : screen === "tools" ? (
            <ToolsPanel
              key="tools"
              selectedTools={selectedTools}
              onToggle={toggleTool}
              onBack={() => setScreen("budget")}
              onContinue={() => setScreen("meals")}
              screenMotion={screenMotion}
             reducedMotion={reducedMotion}
            />
          ) : screen === "done" ? (
            <DoneCard
              key="done"
              onReview={() => setScreen("tools")}
              onSearch={() => console.log("cari resep")}
            />
          ) : (
            <PreferencesPanel
              key={screen}
              screen={screen}
              meals={meals}
              setMeals={setMeals}
              diets={diets}
              setDiets={setDiets}
              allergies={allergies}
              setAllergies={setAllergies}
              ingredients={ingredients}
              setIngredients={setIngredients}
              avoided={avoided}
              setAvoided={setAvoided}
              previousScreen={previousScreen}
              onNavigate={setScreen}
              screenMotion={screenMotion}
              reducedMotion={reducedMotion}
            />
          )
          
          }
        </AnimatePresence>
      </section>

      <SelectionSummary
        screen={screen}
        groups={summary}
        budgetLabel={currency.format(budget)}
        isOpen={summaryOpen}
        onToggle={() => setSummaryOpen((open) => !open)}
        transition={transition}
        reducedMotion={reducedMotion}
      />

      <KitchenLoadingOverlay ready={ready} progress={progress} reducedMotion={reducedMotion} transition={transition} />

      <AuthDialog
        mode={authMode}
        error={authError}
        onErrorChange={setAuthError}
        onModeChange={(mode) => {
          setAuthError("");
          setAuthMode(mode);
        }}
        onClose={closeAuth}
        onAuthenticated={setAuthUser}
        transition={transition}
        reducedMotion={reducedMotion}
      />
    </main>
  );
}
