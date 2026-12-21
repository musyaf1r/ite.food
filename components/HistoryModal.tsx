"use client";

import { CalendarDays, CircleAlert, FolderOpen, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

export type SavedPlanSummary = {
  id: string;
  title: string;
  planDate: string;
  mode: "ai" | "demo";
  budget: number;
  estimatedTotal: number;
  remainingBudget: number;
  averageCaloriesPerDay: number;
  recipeCount: number;
  shoppingCount: number;
  checkedCount: number;
  createdAt: string;
  updatedAt: string;
};

export default function HistoryModal({
  activePlanId,
  formatCurrency,
  onClose,
  onOpenPlan,
  onPlanDeleted,
}: {
  activePlanId: string | null;
  formatCurrency: (value: number) => string;
  onClose: () => void;
  onOpenPlan: (planId: string) => Promise<void>;
  onPlanDeleted: (planId: string) => void;
}) {
  const [plans, setPlans] = useState<SavedPlanSummary[]>([]);
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadPlans = async () => {
      try {
        const url = dateFilter ? `/api/plans?date=${encodeURIComponent(dateFilter)}` : "/api/plans";
        const response = await fetch(url);
        const data = await response.json() as { plans?: SavedPlanSummary[]; error?: string };
        if (!response.ok) {
          throw new Error(data.error || "Gagal memuat riwayat.");
        }
        if (!cancelled) {
          setPlans(data.plans ?? []);
          setError("");
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Gagal memuat riwayat.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    void loadPlans();
    return () => {
      cancelled = true;
    };
  }, [dateFilter]);

  const handleOpen = async (planId: string) => {
    setBusyId(planId);
    setError("");
    try {
      await onOpenPlan(planId);
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal membuka rencana.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (planId: string) => {
    setBusyId(planId);
    setError("");
    try {
      const response = await fetch(`/api/plans/${encodeURIComponent(planId)}`, {
        method: "DELETE",
      });
      const data = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Gagal menghapus rencana.");
      }
      setPlans((current) => current.filter((item) => item.id !== planId));
      onPlanDeleted(planId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal menghapus rencana.");
    } finally {
      setBusyId(null);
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
        className="recipe-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
        tabIndex={-1}
      >
        <button
          type="button"
          className="icon-button modal-close"
          aria-label="Tutup riwayat rencana"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>

        <p className="step-kicker">Riwayat tersimpan</p>
        <h2 id="history-modal-title">Rencana menu kamu</h2>
        <p>Buka kembali rencana lama beserta progres daftar belanjanya tanpa perlu generate ulang.</p>

        <div className="inline-form" style={{ margin: "14px 0 18px" }}>
          <label className="visually-hidden" htmlFor="history-date-filter">
            Filter tanggal
          </label>
          <input
            id="history-date-filter"
            type="date"
            value={dateFilter}
            onChange={(event) => {
              setLoading(true);
              setDateFilter(event.target.value);
            }}
          />
          {dateFilter && (
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                setLoading(true);
                setDateFilter("");
              }}
            >
              Semua tanggal
            </button>
          )}
        </div>

        {error && (
          <p className="error-message" role="alert" style={{ marginBottom: 12 }}>
            <CircleAlert size={16} aria-hidden="true" />
            {error}
          </p>
        )}

        {loading ? (
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Memuat riwayat rencana...</p>
        ) : plans.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={22} aria-hidden="true" />
            <strong>Belum ada rencana tersimpan</strong>
            <span>
              {dateFilter
                ? "Tidak ada rencana pada tanggal tersebut."
                : "Susun rencana menu terlebih dahulu agar tersimpan di akunmu."}
            </span>
          </div>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
            {plans.map((item) => {
              const isActive = item.id === activePlanId;
              const isBusy = busyId === item.id;
              return (
                <li
                  key={item.id}
                  style={{
                    padding: 14,
                    border: isActive ? "2px solid var(--sage)" : "1px solid var(--border)",
                    borderRadius: 10,
                    background: isActive ? "var(--soft-sage)" : "#fff",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 14 }}>{item.title}</strong>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "2px 7px",
                          borderRadius: 99,
                          background: "#f0ece5",
                          color: "var(--ink)",
                          textTransform: "uppercase",
                        }}
                      >
                        {item.mode === "ai" ? "AI" : "Demo"}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
                      {new Intl.DateTimeFormat("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(item.planDate))}
                      {" · "}
                      {formatCurrency(item.estimatedTotal)}
                      {" · "}
                      {item.recipeCount} resep
                      {" · "}
                      Belanja {item.checkedCount}/{item.shoppingCount}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      type="button"
                      className="button button-primary"
                      style={{ minHeight: 38, padding: "6px 12px" }}
                      disabled={isBusy}
                      onClick={() => void handleOpen(item.id)}
                    >
                      <FolderOpen size={15} aria-hidden="true" />
                      {isBusy ? "Membuka..." : "Buka"}
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Hapus ${item.title}`}
                      disabled={isBusy}
                      onClick={() => void handleDelete(item.id)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
