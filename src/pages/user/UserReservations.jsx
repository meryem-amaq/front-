// src/pages/user/UserReservations.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  Plus,
  X,
  RefreshCcw,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  Ban,
  XCircle,
  History,
  Sparkles,
  Filter,
  ClipboardCheck,
} from "lucide-react";

/* ── Helpers ─────────────────────────────────────────────────────────────── */

const norm = (s) => String(s || "").toLowerCase().trim();

function formatDate(str) {
  if (!str) return "—";
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(str) {
  if (!str) return "—";
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toApiDateTime(dtLocal) {
  if (!dtLocal) return "";
  const [d, t] = dtLocal.split("T");
  if (!d || !t) return "";
  return `${d} ${t}:00`;
}

function isAllowedHour(dtLocal) {
  if (!dtLocal) return true;
  const h = Number((dtLocal.split("T")[1] || "").split(":")[0] || 0);
  return h >= 10 && h <= 15;
}

function formatLastSync(d) {
  if (!d) return "—";
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/* ── Badges ─────────────────────────────────────────────────────────────── */

function StatusBadge({ status }) {
  const s = norm(status);
  const base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "7px 11px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 950,
    border: "1px solid transparent",
    whiteSpace: "nowrap",
  };

  if (s === "confirmée") {
    return (
      <span
        style={{
          ...base,
          background: "#ecfdf5",
          color: "#16a34a",
          borderColor: "#bbf7d0",
        }}
      >
        <CheckCircle2 size={14} /> Confirmée
      </span>
    );
  }

  if (s === "refusée") {
    return (
      <span
        style={{
          ...base,
          background: "#fff1f2",
          color: "#dc2626",
          borderColor: "#fecaca",
        }}
      >
        <XCircle size={14} /> Refusée
      </span>
    );
  }

  if (s === "annulée") {
    return (
      <span
        style={{
          ...base,
          background: "#f8fafc",
          color: "#64748b",
          borderColor: "#e2e8f0",
        }}
      >
        <Ban size={14} /> Annulée
      </span>
    );
  }

  return (
    <span
      style={{
        ...base,
        background: "#fff7ed",
        color: "#d97706",
        borderColor: "#fed7aa",
      }}
    >
      <AlertCircle size={14} /> En attente
    </span>
  );
}

function attendancePillStyle(status) {
  const s = norm(status);
  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: "7px 11px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 950,
    border: "1px solid transparent",
    whiteSpace: "nowrap",
  };

  if (s === "present") {
    return {
      ...base,
      background: "#ecfdf5",
      color: "#16a34a",
      borderColor: "#bbf7d0",
    };
  }

  if (s === "absent") {
    return {
      ...base,
      background: "#fff1f2",
      color: "#dc2626",
      borderColor: "#fecaca",
    };
  }

  return {
    ...base,
    background: "#f8fafc",
    color: "#0f172a",
    borderColor: "#e2e8f0",
  };
}

/* ── Segmented Presence ─────────────────────────────────────────────────── */

function SegmentedPresence({ value, onChange }) {
  return (
    <div
      style={{
        display: "inline-flex",
        background: "#f1f5f9",
        border: "1px solid #e2e8f0",
        borderRadius: 14,
        padding: 4,
        gap: 4,
      }}
    >
      {[
        { v: "present", label: "Présent" },
        { v: "absent", label: "Absent" },
      ].map((opt) => (
        <button
          key={opt.v}
          type="button"
          onClick={() => onChange(opt.v)}
          style={{
            border: "none",
            cursor: "pointer",
            padding: "8px 11px",
            borderRadius: 10,
            fontWeight: 950,
            fontSize: 12,
            background: value === opt.v ? "white" : "transparent",
            boxShadow:
              value === opt.v ? "0 8px 18px rgba(15,23,42,0.08)" : "none",
            color: value === opt.v ? "#0f172a" : "#64748b",
            transition: "all .15s ease",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ── Main ───────────────────────────────────────────────────────────────── */

export default function UserReservations() {
  const [items, setItems] = useState([]);
  const [machines, setMachines] = useState([]);

  const [toast, setToast] = useState({ open: false, type: "ok", text: "" });
  const toastTimerRef = useRef(null);

  const [attMsg, setAttMsg] = useState("");
  const [attErr, setAttErr] = useState("");
  const attToastTimerRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [lastSync, setLastSync] = useState(null);
  const [syncSpin, setSyncSpin] = useState(false);

  const [form, setForm] = useState({
    machine_id: "",
    start_at: "",
    end_at: "",
  });

  const [attLoadingId, setAttLoadingId] = useState(null);
  const [attDraft, setAttDraft] = useState({});

  const [noteModal, setNoteModal] = useState({
    open: false,
    title: "",
    text: "",
  });

  const clearToastTimer = () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = null;
  };

  const clearAttToastTimer = () => {
    if (attToastTimerRef.current) window.clearTimeout(attToastTimerRef.current);
    attToastTimerRef.current = null;
  };

  useEffect(() => {
    return () => {
      clearToastTimer();
      clearAttToastTimer();
    };
  }, []);

  const showToast = useCallback((text, type = "ok", ms = 3000) => {
    clearToastTimer();
    setToast({ open: true, type, text });

    toastTimerRef.current = window.setTimeout(() => {
      setToast({ open: false, type: "ok", text: "" });
      toastTimerRef.current = null;
    }, ms);
  }, []);

  const showAttToast = useCallback((text, type = "ok", ms = 3000) => {
    clearAttToastTimer();

    if (type === "ok") {
      setAttMsg(text);
      setAttErr("");
    } else {
      setAttErr(text);
      setAttMsg("");
    }

    attToastTimerRef.current = window.setTimeout(() => {
      setAttMsg("");
      setAttErr("");
      attToastTimerRef.current = null;
    }, ms);
  }, []);

  const styles = {
    pageWrap: {
      display: "grid",
      gap: 18,
    },

    headerHero: {
      position: "relative",
      overflow: "hidden",
      background: "linear-gradient(135deg, #ffffff 0%, #f8fbfd 100%)",
      border: "1px solid #e3edf4",
      borderRadius: 24,
      padding: 22,
      boxShadow: "0 14px 30px rgba(15,23,42,0.05)",
      animation: "fadeUp .4s ease",
    },

    heroGlow: {
      position: "absolute",
      top: -35,
      right: -30,
      width: 140,
      height: 140,
      borderRadius: "50%",
      background:
        "radial-gradient(circle, rgba(250,204,21,0.18) 0%, rgba(56,189,248,0.08) 45%, transparent 72%)",
      pointerEvents: "none",
    },

    headerTop: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 14,
      flexWrap: "wrap",
    },

    titleWrap: {
      minWidth: 0,
    },

    titleRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 6,
    },

    title: {
      margin: 0,
      fontSize: 30,
      fontWeight: 950,
      color: "#0f172a",
      letterSpacing: -0.4,
    },

    subtitle: {
      margin: 0,
      color: "#64748b",
      fontWeight: 650,
      fontSize: 14,
    },

    syncBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 14px",
      borderRadius: 999,
      background: "#fffbea",
      border: "1px solid #fde68a",
      color: "#92400e",
      fontWeight: 800,
      fontSize: 13,
      boxShadow: "0 8px 18px rgba(250,204,21,0.12)",
    },

    actionRow: {
      display: "inline-flex",
      gap: 10,
      alignItems: "center",
      flexWrap: "wrap",
      marginTop: 18,
    },

    btnPrimary: {
      border: "1px solid #f8df84",
      background: "linear-gradient(135deg, #fff8db 0%, #fff1b8 100%)",
      color: "#8a5a00",
      padding: "11px 15px",
      borderRadius: 14,
      cursor: "pointer",
      fontWeight: 950,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      boxShadow: "0 10px 22px rgba(250,204,21,0.16)",
      transition: "all .16s ease",
      opacity: loading ? 0.7 : 1,
    },

    btn: {
      border: "1px solid #dbe5ec",
      background: "white",
      color: "#0f172a",
      padding: "11px 13px",
      borderRadius: 14,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      transition: "all .16s ease",
    },

    banner: (variant) => ({
      border: "1px solid",
      borderColor: variant === "ok" ? "#bbf7d0" : "#fecaca",
      background:
        variant === "ok"
          ? "linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)"
          : "#fff1f2",
      color: variant === "ok" ? "#166534" : "#be123c",
      padding: "13px 15px",
      borderRadius: 16,
      fontWeight: 950,
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 10,
      boxShadow: "0 8px 18px rgba(15,23,42,0.04)",
      animation: "fadeUp .3s ease",
    }),

    bannerX: {
      border: "none",
      background: "transparent",
      cursor: "pointer",
      color: "inherit",
      lineHeight: 0,
    },

    stats: {
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      gap: 14,
    },

    stat: {
      background: "white",
      border: "1px solid #e3edf4",
      borderRadius: 18,
      padding: 16,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      boxShadow: "0 10px 22px rgba(15,23,42,0.04)",
      minHeight: 92,
      animation: "fadeUp .45s ease",
      transition: "transform .18s ease, box-shadow .18s ease",
    },

    statLabel: {
      fontSize: 12,
      color: "#64748b",
      fontWeight: 900,
      marginBottom: 6,
    },

    statValue: {
      fontSize: 28,
      color: "#0f172a",
      fontWeight: 950,
      letterSpacing: -0.3,
      lineHeight: 1,
    },

    iconBadge: (bg, fg) => ({
      width: 42,
      height: 42,
      borderRadius: 14,
      background: bg,
      color: fg,
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
    }),

    panel: {
      background: "white",
      border: "1px solid #e3edf4",
      borderRadius: 22,
      padding: 18,
      boxShadow: "0 12px 24px rgba(15,23,42,0.04)",
      animation: "fadeUp .55s ease",
    },

    panelHead: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 14,
      flexWrap: "wrap",
    },

    panelTitleRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
    },

    panelTitle: {
      fontWeight: 950,
      fontSize: 17,
      color: "#0f172a",
    },

    panelSub: {
      color: "#64748b",
      fontWeight: 700,
      fontSize: 13,
      marginTop: 2,
    },

    toolbar: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      flexWrap: "wrap",
    },

    filterWrap: {
      position: "relative",
      minWidth: 190,
    },

    select: {
      border: "1px solid #dbe5ec",
      borderRadius: 14,
      padding: "11px 38px 11px 12px",
      fontWeight: 900,
      fontSize: 13,
      background: "#fbfdff",
      cursor: "pointer",
      appearance: "none",
      outline: "none",
      color: "#0f172a",
      width: "100%",
    },

    tableWrap: {
      border: "1px solid #eef2f7",
      borderRadius: 18,
      overflow: "auto",
      background: "white",
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: 1020,
      background: "white",
    },

    th: {
      textAlign: "left",
      padding: "13px 14px",
      fontSize: 12,
      fontWeight: 950,
      color: "#64748b",
      background: "#f8fafc",
      borderBottom: "1px solid #eef2ff",
      position: "sticky",
      top: 0,
      zIndex: 1,
      whiteSpace: "nowrap",
    },

    tr: {
      borderBottom: "1px solid #f1f5f9",
      transition: "background .14s ease",
    },

    td: {
      padding: "14px 14px",
      fontWeight: 850,
      color: "#0f172a",
      verticalAlign: "middle",
      whiteSpace: "nowrap",
    },

    muted: {
      color: "#cbd5e1",
      fontWeight: 900,
    },

    machineCell: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      minWidth: 260,
    },

    machineAvatar: {
      width: 40,
      height: 40,
      borderRadius: 14,
      background: "linear-gradient(135deg, #fff8db 0%, #eef8fd 100%)",
      color: "#8a5a00",
      display: "grid",
      placeItems: "center",
      fontWeight: 950,
      letterSpacing: 0.2,
      flexShrink: 0,
      border: "1px solid #e8eef8",
    },

    note: {
      maxWidth: 260,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      color: "#64748b",
      fontWeight: 750,
      fontSize: 12,
    },

    miniBtn: (disabled) => ({
      border: "1px solid #f8df84",
      background: disabled ? "#fff3c4" : "#fff8db",
      color: "#8a5a00",
      padding: "9px 11px",
      borderRadius: 12,
      cursor: disabled ? "not-allowed" : "pointer",
      fontWeight: 950,
      whiteSpace: "nowrap",
      transition: "all .15s ease",
    }),

    dangerLink: {
      border: "none",
      background: "transparent",
      cursor: "pointer",
      color: "#dc2626",
      fontWeight: 950,
      fontSize: 13,
    },

    modalBackdrop: {
      position: "fixed",
      inset: 0,
      background: "rgba(15,23,42,0.55)",
      display: "grid",
      placeItems: "center",
      zIndex: 200,
      padding: 16,
      animation: "fadeIn .2s ease",
    },

    modal: {
      width: "min(620px, 100%)",
      background: "white",
      borderRadius: 24,
      boxShadow: "0 30px 80px rgba(15,23,42,0.28)",
      overflow: "hidden",
      animation: "scaleIn .2s ease",
    },

    modalHead: {
      padding: "18px 20px",
      borderBottom: "1px solid #f1f5f9",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },

    modalTitle: {
      fontWeight: 950,
      fontSize: 18,
      color: "#0f172a",
    },

    modalSub: {
      fontSize: 12,
      color: "#64748b",
      marginTop: 2,
      fontWeight: 700,
    },

    modalBody: {
      padding: 20,
      display: "grid",
      gap: 14,
    },

    modalFoot: {
      padding: "14px 20px",
      borderTop: "1px solid #f1f5f9",
      display: "flex",
      justifyContent: "flex-end",
      gap: 10,
      flexWrap: "wrap",
    },

    label: {
      fontSize: 11,
      fontWeight: 950,
      color: "#64748b",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },

    input: {
      border: "1.5px solid #e5e7eb",
      borderRadius: 14,
      padding: "12px 13px",
      outline: "none",
      fontWeight: 850,
      fontSize: 14,
      background: "white",
    },

    hint: {
      display: "flex",
      gap: 10,
      alignItems: "flex-start",
      background: "#fffbeb",
      border: "1px solid #fde68a",
      borderRadius: 14,
      padding: "11px 13px",
      fontSize: 12,
      color: "#92400e",
      fontWeight: 850,
    },

    emptyRow: {
      padding: 34,
      textAlign: "center",
      color: "#94a3b8",
      fontWeight: 950,
    },
  };

  const loadAll = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);

      try {
        const [r1, r2] = await Promise.all([
          api.get("/reservations"),
          api.get("/machines"),
        ]);

        setItems(r1.data || []);
        setMachines(r2.data || []);
        setLastSync(new Date());
      } catch (e) {
        if (!silent) {
          showToast(
            e?.response?.data?.message || "Erreur chargement",
            "err",
            3000
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadAll({ silent: false });
  }, [loadAll]);

  useEffect(() => {
    const t = setInterval(() => {
      if (!document.hidden) {
        setSyncSpin(true);
        loadAll({ silent: true }).finally(() => {
          setTimeout(() => setSyncSpin(false), 500);
        });
      }
    }, 20000);

    const onFocus = () => {
      setSyncSpin(true);
      loadAll({ silent: true }).finally(() => {
        setTimeout(() => setSyncSpin(false), 500);
      });
    };

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(t);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadAll]);

  const stats = useMemo(() => {
    const total = items.length;
    const confirmed = items.filter((r) => norm(r.status) === "confirmée").length;
    const pending = items.filter((r) => norm(r.status) === "en_attente").length;
    const refused = items.filter((r) => norm(r.status) === "refusée").length;
    const upcoming = items.filter(
      (r) => r.start_at && new Date(r.start_at) > new Date()
    ).length;
    return { total, confirmed, pending, refused, upcoming };
  }, [items]);

  const filtered = useMemo(
    () =>
      items.filter(
        (r) => !statusFilter || norm(r.status) === norm(statusFilter)
      ),
    [items, statusFilter]
  );

  const markAttendance = async (reservationId) => {
    const status = attDraft[reservationId] || "present";
    setAttLoadingId(reservationId);

    try {
      await api.post("/attendance/mark", {
        reservation_id: reservationId,
        status,
      });

      showAttToast("✅ Présence enregistrée", "ok", 2500);
      await loadAll({ silent: true });
    } catch (e) {
      showAttToast(
        e?.response?.data?.message || "Erreur mark attendance",
        "err",
        3000
      );
    } finally {
      setAttLoadingId(null);
    }
  };

  const create = async (e) => {
    e.preventDefault();

    if (!form.machine_id) {
      return showToast("Choisis une machine.", "err", 3000);
    }

    if (!form.start_at || !form.end_at) {
      return showToast("Choisis la date début et fin.", "err", 3000);
    }

    const s = new Date(form.start_at);
    const en = new Date(form.end_at);

    if (Number.isNaN(s.getTime()) || Number.isNaN(en.getTime())) {
      return showToast("Dates invalides.", "err", 3000);
    }

    if (en <= s) {
      return showToast("La fin doit être après le début.", "err", 3000);
    }

    if (!isAllowedHour(form.start_at) || !isAllowedHour(form.end_at)) {
      return showToast(
        "Horaires autorisés : 10:00 → 15:00 uniquement.",
        "err",
        3000
      );
    }

    try {
      await api.post("/reservations", {
        machine_id: form.machine_id,
        start_at: toApiDateTime(form.start_at),
        end_at: toApiDateTime(form.end_at),
      });

      showToast("✅ Réservation créée", "ok", 2200);
      setForm({ machine_id: "", start_at: "", end_at: "" });
      setOpenCreate(false);
      await loadAll({ silent: true });
    } catch (e2) {
      const message = e2?.response?.data?.message || "Erreur création";
      showToast(message, "err", 3000);
    }
  };

  const cancel = async (id) => {
    try {
      await api.delete(`/reservations/${id}`);
      showToast("✅ Réservation annulée", "ok", 2200);
      await loadAll({ silent: true });
    } catch (e) {
      showToast(
        e?.response?.data?.message || "Erreur annulation",
        "err",
        3000
      );
    }
  };

  return (
    <UserLayout
      title="Mes Réservations"
      subtitle="Gérez vos réservations, votre présence et votre historique"
    >
      <style>
        {`
          @keyframes fadeUp {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes scaleIn {
            from {
              opacity: 0;
              transform: translateY(6px) scale(0.98);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          @keyframes spinSoft {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @media (max-width: 1100px) {
            .resa-stats {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .resa-modal-grid {
              grid-template-columns: 1fr !important;
            }
          }

          @media (max-width: 700px) {
            .resa-stats {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div style={styles.pageWrap}>
        <div style={styles.headerHero}>
          <div style={styles.heroGlow} />

          <div style={styles.headerTop}>
            <div style={styles.titleWrap}>
              <div style={styles.titleRow}>
                <Sparkles size={22} color="#eab308" />
                <h1 style={styles.title}>Mes Réservations</h1>
              </div>
              <p style={styles.subtitle}>
                Interface simple, moderne et fluide pour réserver et suivre vos créneaux.
              </p>
            </div>

            <div style={styles.syncBadge}>
              <RefreshCcw
                size={15}
                style={{
                  animation: syncSpin ? "spinSoft .8s linear" : "none",
                }}
              />
              Dernière synchronisation : {formatLastSync(lastSync)}
            </div>
          </div>

          <div style={styles.actionRow}>
            

            <button
              style={styles.btnPrimary}
              onClick={() => setOpenCreate(true)}
              disabled={loading}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow =
                  "0 14px 26px rgba(250,204,21,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 10px 22px rgba(250,204,21,0.16)";
              }}
            >
              <Plus size={16} /> Nouvelle réservation
            </button>
          </div>
        </div>

        {toast.open ? (
          <div style={styles.banner(toast.type === "ok" ? "ok" : "err")}>
            <div>{toast.text}</div>
            <button
              onClick={() => {
                clearToastTimer();
                setToast({ open: false, type: "ok", text: "" });
              }}
              style={styles.bannerX}
            >
              <X size={16} />
            </button>
          </div>
        ) : null}

        {attMsg ? (
          <div style={styles.banner("ok")}>
            <div>{attMsg}</div>
            <button
              onClick={() => {
                clearAttToastTimer();
                setAttMsg("");
              }}
              style={styles.bannerX}
            >
              <X size={16} />
            </button>
          </div>
        ) : null}

        {attErr ? (
          <div style={styles.banner("err")}>
            <div>{attErr}</div>
            <button
              onClick={() => {
                clearAttToastTimer();
                setAttErr("");
              }}
              style={styles.bannerX}
            >
              <X size={16} />
            </button>
          </div>
        ) : null}

        <div className="resa-stats" style={styles.stats}>
          {[
            {
              label: "Total",
              value: stats.total,
              icon: CalendarDays,
              bg: "#eff6ff",
              fg: "#2563eb",
            },
            {
              label: "Confirmées",
              value: stats.confirmed,
              icon: CheckCircle2,
              bg: "#ecfdf5",
              fg: "#16a34a",
            },
            {
              label: "En attente",
              value: stats.pending,
              icon: AlertCircle,
              bg: "#fff7ed",
              fg: "#d97706",
            },
            {
              label: "À venir",
              value: stats.upcoming,
              icon: Clock,
              bg: "#fff8db",
              fg: "#8a5a00",
            },
          ].map((s) => {
            const Icon = s.icon;

            return (
              <div
                key={s.label}
                style={styles.stat}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 16px 28px rgba(15,23,42,0.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 10px 22px rgba(15,23,42,0.04)";
                }}
              >
                <div>
                  <div style={styles.statLabel}>{s.label}</div>
                  <div style={styles.statValue}>{s.value}</div>
                </div>

                <div style={styles.iconBadge(s.bg, s.fg)}>
                  <Icon size={18} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={styles.panel}>
          <div style={styles.panelHead}>
            <div style={styles.panelTitleRow}>
              <div style={styles.iconBadge("#f1f5f9", "#0f172a")}>
                <History size={16} />
              </div>
              <div>
                <div style={styles.panelTitle}>Historique des réservations</div>
                <div style={styles.panelSub}>
                  Consultez vos statuts, marquez votre présence et lisez les notes admin
                </div>
              </div>
            </div>

            <div style={styles.toolbar}>
              <div style={styles.filterWrap}>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={styles.select}
                >
                  <option value="">Tous statuts</option>
                  <option value="confirmée">Confirmées</option>
                  <option value="refusée">Refusées</option>
                  <option value="annulée">Annulées</option>
                  <option value="en_attente">En attente</option>
                </select>

                <Filter
                  size={14}
                  color="#64748b"
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                />
              </div>
            </div>
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Machine</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Créneau</th>
                  <th style={styles.th}>Statut</th>
                  <th style={styles.th}>Présence</th>
                  <th style={styles.th}>Note admin</th>
                  <th style={{ ...styles.th, textAlign: "right" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((r, idx) => {
                  const isCancelled = norm(r.status) === "annulée";
                  const isRefused = norm(r.status) === "refusée";
                  const machineName =
                    r.machine?.name || `Machine #${r.machine_id || "—"}`;
                  const initials = (machineName || "M")
                    .trim()
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <tr
                      key={r.id}
                      style={{
                        ...styles.tr,
                        background: idx % 2 === 0 ? "#ffffff" : "#fcfdff",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#fefefe";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          idx % 2 === 0 ? "#ffffff" : "#fcfdff";
                      }}
                    >
                      <td style={styles.td}>
                        <div style={styles.machineCell}>
                          <div style={styles.machineAvatar}>{initials}</div>
                          <div>
                            <div style={{ fontWeight: 950 }}>{machineName}</div>
                          </div>
                        </div>
                      </td>

                      <td style={styles.td}>{formatDate(r.start_at)}</td>

                      <td style={styles.td}>
                        {formatTime(r.start_at)} – {formatTime(r.end_at)}
                      </td>

                      <td style={styles.td}>
                        <StatusBadge status={r.status} />
                      </td>

                      <td style={styles.td}>
                        {r.attendance?.status ? (
                          <span style={attendancePillStyle(r.attendance.status)}>
                            {norm(r.attendance.status) === "present"
                              ? "Présent"
                              : "Absent"}
                          </span>
                        ) : norm(r.status) === "confirmée" ? (
                          <div
                            style={{
                              display: "flex",
                              gap: 10,
                              alignItems: "center",
                              flexWrap: "wrap",
                            }}
                          >
                            <SegmentedPresence
                              value={attDraft[r.id] || "present"}
                              onChange={(v) =>
                                setAttDraft((p) => ({ ...p, [r.id]: v }))
                              }
                            />
                            <button
                              onClick={() => markAttendance(r.id)}
                              disabled={attLoadingId === r.id}
                              style={styles.miniBtn(attLoadingId === r.id)}
                              onMouseEnter={(e) => {
                                if (attLoadingId !== r.id) {
                                  e.currentTarget.style.transform =
                                    "translateY(-1px)";
                                }
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                              }}
                            >
                              {attLoadingId === r.id ? "..." : "Valider"}
                            </button>
                          </div>
                        ) : (
                          <span style={styles.muted}>—</span>
                        )}
                      </td>

                      <td style={styles.td}>
                        {r.review_note ? (
                          <button
                            type="button"
                            onClick={() =>
                              setNoteModal({
                                open: true,
                                title: `Note admin — ${machineName}`,
                                text: r.review_note,
                              })
                            }
                            style={{
                              border: "none",
                              background: "transparent",
                              padding: 0,
                              cursor: "pointer",
                              textAlign: "left",
                              width: "100%",
                            }}
                            title="Voir la note complète"
                          >
                            <div style={styles.note}>{r.review_note}</div>
                          </button>
                        ) : (
                          <span style={styles.muted}>—</span>
                        )}
                      </td>

                      <td style={{ ...styles.td, textAlign: "right" }}>
                        {!isCancelled && !isRefused ? (
                          <button
                            onClick={() => cancel(r.id)}
                            style={styles.dangerLink}
                          >
                            Annuler
                          </button>
                        ) : (
                          <span style={styles.muted}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={styles.emptyRow}>
                      Aucune réservation.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {openCreate && (
          <div
            style={styles.modalBackdrop}
            onMouseDown={() => setOpenCreate(false)}
          >
            <div
              style={styles.modal}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHead}>
                <div>
                  <div style={styles.modalTitle}>Nouvelle réservation</div>
                  <div style={styles.modalSub}>
                    Horaires autorisés : 10:00 → 15:00
                  </div>
                </div>

                <button
                  onClick={() => setOpenCreate(false)}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    lineHeight: 0,
                    color: "#64748b",
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={create}>
                <div style={styles.modalBody}>
                  <div style={{ display: "grid", gap: 8 }}>
                    <div style={styles.label}>Machine</div>
                    <select
                      style={styles.input}
                      value={form.machine_id}
                      onChange={(e) =>
                        setForm({ ...form, machine_id: e.target.value })
                      }
                      required
                    >
                      <option value="">Choisir une machine...</option>
                      {machines.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    className="resa-modal-grid"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "grid", gap: 8 }}>
                      <div style={styles.label}>Début</div>
                      <input
                        type="datetime-local"
                        style={styles.input}
                        value={form.start_at}
                        onChange={(e) =>
                          setForm({ ...form, start_at: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div style={{ display: "grid", gap: 8 }}>
                      <div style={styles.label}>Fin</div>
                      <input
                        type="datetime-local"
                        style={styles.input}
                        value={form.end_at}
                        onChange={(e) =>
                          setForm({ ...form, end_at: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div style={styles.hint}>
                    <span>⚠️</span>
                    <span>
                      Respectez <strong>10:00 → 15:00</strong>. La fin doit être
                      après le début.
                    </span>
                  </div>
                </div>

                <div style={styles.modalFoot}>
                  <button
                    type="button"
                    onClick={() => setOpenCreate(false)}
                    style={styles.btn}
                  >
                    Annuler
                  </button>

                  <button type="submit" style={styles.btnPrimary} disabled={loading}>
                    <Plus size={16} /> Créer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {noteModal.open && (
          <div
            style={styles.modalBackdrop}
            onMouseDown={() =>
              setNoteModal({ open: false, title: "", text: "" })
            }
          >
            <div
              style={styles.modal}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHead}>
                <div>
                  <div style={styles.modalTitle}>
                    {noteModal.title || "Note admin"}
                  </div>
                  <div style={styles.modalSub}>Détails complets</div>
                </div>

                <button
                  onClick={() =>
                    setNoteModal({ open: false, title: "", text: "" })
                  }
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    lineHeight: 0,
                    color: "#64748b",
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ padding: 20 }}>
                <div
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 16,
                    padding: 16,
                    fontWeight: 750,
                    color: "#0f172a",
                    background: "#f8fafc",
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.65,
                  }}
                >
                  {noteModal.text || "—"}
                </div>
              </div>

              <div style={styles.modalFoot}>
                <button
                  onClick={() =>
                    setNoteModal({ open: false, title: "", text: "" })
                  }
                  style={styles.btn}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}