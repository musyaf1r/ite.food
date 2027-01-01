import Image from "next/image";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "./shared";

export default function LandingHeader({ searching, reducedMotion, transition, authUser, logoutLoading, logoutError, onLogin, onSearch, onLogout }: {
  searching: boolean;
  reducedMotion: boolean;
  transition: Transition;
  authUser: AuthUser | null;
  logoutLoading: boolean;
  logoutError: string;
  onLogin: () => void;
  onSearch: () => void;
  onLogout: () => void;
}) {
  return (
    <header className={`landing-header ${searching ? "is-searching" : ""}`}>
      <motion.div layout transition={transition} className="landing-brand">
        <Image src="/logo.webp" width={38} height={38} alt="" priority />
        <span>ite.food</span>
      </motion.div>
      <AnimatePresence initial={false}>
        {searching && (
          <motion.button
            key="header-recipe"
            type="button"
            className="header-recipe-button"
            initial={reducedMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
            transition={transition}
            aria-current="step"
            onClick={onSearch}
          >
            Cari resep
          </motion.button>
        )}
      </AnimatePresence>
      {searching && (
        <div className="header-account-actions">
          {authUser ? (
            <>
              {logoutError && <p className="header-logout-error" role="alert">{logoutError}</p>}
              <Button
                type="button"
                variant="outline"
                className="header-logout-button"
                disabled={logoutLoading}
                onClick={onLogout}
              >
                <LogOut size={15} aria-hidden="true" />
                {logoutLoading ? "Keluar..." : "Keluar"}
              </Button>
            </>
          ) : (
            <Button type="button" onClick={onLogin}>Masuk</Button>
          )}
        </div>
      )}
    </header>
  );
}
