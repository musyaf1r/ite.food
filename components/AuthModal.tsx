"use client";

import { CircleAlert, LogIn, UserPlus, X } from "lucide-react";
import { useState } from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export default function AuthModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (user: AuthUser) => Promise<void> | void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, password };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json() as { user?: AuthUser; error?: string };
      if (!response.ok || !data.user) {
        throw new Error(data.error || "Autentikasi gagal.");
      }
      await onSuccess(data.user);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="icon-button modal-close"
          aria-label="Tutup jendela akun"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>

        <p className="step-kicker">Akun ite.food</p>
        <h2 id="auth-modal-title">
          {mode === "login" ? "Masuk ke akunmu" : "Buat akun baru"}
        </h2>
        <p>
          {mode === "login"
            ? "Simpan preferensi, riwayat rencana menu, dan daftar belanjamu."
            : "Daftar untuk menyimpan rencana menu dan checklist belanja secara permanen."}
        </p>

        <div className="tab-row" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            <LogIn size={15} aria-hidden="true" />
            Masuk
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            <UserPlus size={15} aria-hidden="true" />
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <div>
              <label className="field-label" htmlFor="auth-name" style={{ marginTop: 8 }}>
                Nama
              </label>
              <input
                id="auth-name"
                className="text-input"
                style={{ maxWidth: "100%" }}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nama lengkap"
                required
                minLength={2}
                autoComplete="name"
              />
            </div>
          )}

          <div>
            <label className="field-label" htmlFor="auth-email" style={{ marginTop: 8 }}>
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              className="text-input"
              style={{ maxWidth: "100%" }}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@contoh.com"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="auth-password" style={{ marginTop: 8 }}>
              Kata sandi
            </label>
            <input
              id="auth-password"
              type="password"
              className="text-input"
              style={{ maxWidth: "100%" }}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "register" ? "Minimal 6 karakter" : "Masukkan kata sandi"}
              required
              minLength={mode === "register" ? 6 : 1}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
            />
          </div>

          {error && (
            <p className="error-message" role="alert" style={{ marginTop: 12 }}>
              <CircleAlert size={16} aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="modal-actions" style={{ marginTop: 18 }}>
            <button type="button" className="button button-outline" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="button button-primary" disabled={loading}>
              {loading
                ? "Memproses..."
                : mode === "login"
                  ? "Masuk"
                  : "Daftar sekarang"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
