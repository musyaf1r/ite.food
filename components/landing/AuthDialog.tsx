import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AuthMode, AuthResponse, AuthUser } from "./shared";

export default function AuthDialog({ mode, error, onErrorChange, onModeChange, onClose, onAuthenticated, transition, reducedMotion }: {
  mode: AuthMode | null;
  error: string;
  onErrorChange: (error: string) => void;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
  transition: Transition;
  reducedMotion: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const closeDialog = () => {
    onErrorChange("");
    onClose();
  };

  const changeMode = (nextMode: AuthMode) => {
    onErrorChange("");
    onModeChange(nextMode);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!mode) return;

    onErrorChange("");
    setLoading(true);
    try {
      const isLogin = mode === "login";
      const response = await fetch(isLogin ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      });
      const data = await response.json() as AuthResponse;
      if (!response.ok || !data.user) throw new Error(data.error || "Autentikasi gagal.");

      onAuthenticated(data.user);
      setPassword("");
      closeDialog();
    } catch (submitError) {
      onErrorChange(submitError instanceof Error ? submitError.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {mode !== null && (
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
            onAnimationComplete={() => titleRef.current?.focus()}
          >
            <button className="budget-back auth-back" type="button" onClick={closeDialog}>
              <ArrowLeft size={16} aria-hidden="true" /> Kembali
            </button>
            <p className="auth-eyebrow">Akun ite.food</p>
            <h2 id="auth-title" ref={titleRef} tabIndex={-1}>
              {mode === "login" ? "Masuk ke akunmu" : "Buat akun baru"}
            </h2>
            <p className="auth-description">
              {mode === "login"
                ? "Masuk untuk menyimpan preferensi dan data masakmu."
                : "Daftar agar data masakmu tersimpan di akun."}
            </p>
            <div className="auth-mode-switch" role="group" aria-label="Pilih mode akun">
              <Button type="button" variant={mode === "login" ? "default" : "outline"} aria-pressed={mode === "login"} onClick={() => changeMode("login")}>Masuk</Button>
              <Button type="button" variant={mode === "register" ? "default" : "outline"} aria-pressed={mode === "register"} onClick={() => changeMode("register")}>Daftar</Button>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "register" && (
                <div className="auth-field">
                  <label htmlFor="auth-name">Nama</label>
                  <Input id="auth-name" value={name} onChange={(event) => setName(event.currentTarget.value)} placeholder="Nama lengkap" autoComplete="name" required minLength={2} maxLength={80} />
                </div>
              )}
              <div className="auth-field">
                <label htmlFor="auth-email">Email</label>
                <Input id="auth-email" type="email" value={email} onChange={(event) => setEmail(event.currentTarget.value)} placeholder="nama@contoh.com" autoComplete="email" required maxLength={120} />
              </div>
              <div className="auth-field">
                <label htmlFor="auth-password">Kata sandi</label>
                <Input id="auth-password" type="password" value={password} onChange={(event) => setPassword(event.currentTarget.value)} placeholder={mode === "register" ? "Minimal 6 karakter" : "Masukkan kata sandi"} autoComplete={mode === "register" ? "new-password" : "current-password"} required minLength={mode === "register" ? 6 : 1} maxLength={128} />
              </div>
              {error && <p className="auth-error" role="alert">{error}</p>}
              <Button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar sekarang"}
              </Button>
            </form>
            <p className="auth-guest-note">
              Atau{" "}
              <button type="button" onClick={closeDialog}>lanjut tanpa akun</button>
            </p>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
