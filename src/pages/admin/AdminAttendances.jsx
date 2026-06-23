import { useEffect, useMemo, useState, useCallback } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  XCircle,
  X,
  User,
  Check,
  CalendarClock,
  ShieldCheck,
  CircleSlash,
  Clock3,
  FileText,
  Pencil,
  BellDot,
  Eye,
  EyeOff,
  Sparkles,
  RotateCcw,
  Ban,
  LayoutList,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Cpu,
  MoreHorizontal,
} from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtDayLabel(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

function fmtShortDay(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function fmtTime(d) {
  if (!d) return "";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isSameDay(a, b) {
  const da = new Date(a);
  const db = new Date(b);

  if (Number.isNaN(da.getTime()) || Number.isNaN(db.getTime())) return false;

  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function toISODate(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// ── Status config ──────────────────────────────────────────────────────────
const STATUS = {
  en_attente: {
    label: "En attente",
    bg: "linear-gradient(135deg,#fff7ed 0%,#ffedd5 100%)",
    color: "#c2410c",
    border: "#fdba74",
    dot: "#f97316",
    icon: Clock3,
    shadow: "rgba(249,115,22,0.10)",
  },
  confirmée: {
    label: "Confirmée",
    bg: "linear-gradient(135deg,#ecfdf5 0%,#dcfce7 100%)",
    color: "#15803d",
    border: "#86efac",
    dot: "#22c55e",
    icon: ShieldCheck,
    shadow: "rgba(34,197,94,0.10)",
  },
  refusée: {
    label: "Refusée",
    bg: "linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)",
    color: "#be123c",
    border: "#fda4af",
    dot: "#ef4444",
    icon: XCircle,
    shadow: "rgba(239,68,68,0.10)",
  },
  annulée: {
    label: "Annulée",
    bg: "linear-gradient(135deg,#f8fafc 0%,#f1f5f9 100%)",
    color: "#64748b",
    border: "#cbd5e1",
    dot: "#94a3b8",
    icon: CircleSlash,
    shadow: "rgba(148,163,184,0.10)",
  },
};

function StatusBadge({ status, compact = false }) {
  const s = STATUS[status] || STATUS.annulée;
  const Icon = s.icon;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 5 : 8,
        padding: compact ? "4px 8px" : "6px 12px",
        borderRadius: 999,
        fontSize: compact ? 10 : 12,
        fontWeight: 900,
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        boxShadow: compact
          ? "none"
          : `0 8px 22px ${s.shadow}, inset 0 1px 0 rgba(255,255,255,0.72)`,
      }}
    >
      <span
        style={{
          width: compact ? 6 : 8,
          height: compact ? 6 : 8,
          borderRadius: 999,
          background: s.dot,
          display: "inline-block",
          boxShadow: compact ? "none" : `0 0 0 4px ${s.dot}18`,
        }}
      />
      <Icon size={compact ? 11 : 14} />
      {s.label}
    </span>
  );
}

function ReadBadge({ unread, transient, compact = false }) {
  if (unread) {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: compact ? "4px 7px" : "6px 11px",
          borderRadius: 999,
          fontSize: compact ? 10 : 12,
          fontWeight: 900,
          color: "#1d4ed8",
          background: "linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%)",
          border: "1px solid #93c5fd",
          boxShadow: compact ? "none" : "0 8px 22px rgba(37,99,235,0.12)",
        }}
      >
        <BellDot size={compact ? 11 : 13} />
        Nouveau
      </span>
    );
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: compact ? "4px 7px" : "6px 11px",
        borderRadius: 999,
        fontSize: compact ? 10 : 12,
        fontWeight: 800,
        color: transient ? "#0f766e" : "#64748b",
        background: transient
          ? "linear-gradient(135deg,#ecfeff 0%,#ccfbf1 100%)"
          : "linear-gradient(135deg,#f8fafc 0%,#f1f5f9 100%)",
        border: transient ? "1px solid #99f6e4" : "1px solid #e2e8f0",
        transition: "all 320ms ease",
      }}
    >
      {transient ? <Eye size={compact ? 11 : 13} /> : <EyeOff size={compact ? 11 : 13} />}
      {transient ? "Consulté" : "Lu"}
    </span>
  );
}

function StatCard({ title, value, icon, tone = "blue", delay = 0 }) {
  const tones = {
    blue: {
      bg: "linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%)",
      color: "#1d4ed8",
      border: "#bfdbfe",
      iconBg: "rgba(37,99,235,0.12)",
    },
    orange: {
      bg: "linear-gradient(135deg,#fff7ed 0%,#ffedd5 100%)",
      color: "#c2410c",
      border: "#fdba74",
      iconBg: "rgba(249,115,22,0.12)",
    },
    green: {
      bg: "linear-gradient(135deg,#ecfdf5 0%,#dcfce7 100%)",
      color: "#15803d",
      border: "#86efac",
      iconBg: "rgba(34,197,94,0.12)",
    },
    red: {
      bg: "linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)",
      color: "#be123c",
      border: "#fda4af",
      iconBg: "rgba(239,68,68,0.12)",
    },
    indigo: {
      bg: "linear-gradient(135deg,#eef2ff 0%,#e0e7ff 100%)",
      color: "#4338ca",
      border: "#c7d2fe",
      iconBg: "rgba(99,102,241,0.12)",
    },
  };

  const t = tones[tone];
  const Icon = icon;

  return (
    <div
      style={{
        background: "white",
        borderRadius: 18,
        border: "1px solid #e2e8f0",
        padding: 14,
        boxShadow: "0 8px 24px rgba(15,23,42,0.05)",
        position: "relative",
        overflow: "hidden",
        animation: `cardIn 650ms cubic-bezier(.22,1,.36,1) ${delay}ms both`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: t.bg,
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 900,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginBottom: 6,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 900,
              color: "#0f172a",
              lineHeight: 1,
            }}
          >
            {value}
          </div>
        </div>

        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: t.iconBg,
            display: "grid",
            placeItems: "center",
            border: `1px solid ${t.border}`,
            color: t.color,
          }}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

// ── Modals ─────────────────────────────────────────────────────────────────
function NoteModal({ open, title, text, onClose }) {
  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2,6,23,0.58)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        zIndex: 350,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{
          width: "min(620px,100%)",
          background: "white",
          borderRadius: 22,
          boxShadow: "0 30px 80px rgba(15,23,42,0.30)",
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.7)",
          animation: "modalIn 280ms ease both",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "18px 22px",
            borderBottom: "1px solid #eef2f7",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background:
              "linear-gradient(135deg,#ffffff 0%,#f8fafc 55%,#eff6ff 100%)",
          }}
        >
          <div>
            <div
              style={{
                fontWeight: 900,
                fontSize: 17,
                color: "#0f172a",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <FileText size={17} color="#2563eb" />
              {title || "Note admin"}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#64748b",
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              Détails complets de la note
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              border: "1px solid #e2e8f0",
              background: "white",
              borderRadius: 10,
              padding: 7,
              cursor: "pointer",
              lineHeight: 0,
            }}
          >
            <X size={15} />
          </button>
        </div>

        <div style={{ padding: 20 }}>
          <div
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: 14,
              padding: 16,
              background: "#f8fafc",
              color: "#0f172a",
              fontWeight: 700,
              fontSize: 13,
              lineHeight: 1.7,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {text || "—"}
          </div>
        </div>

        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid #eef2f7",
            display: "flex",
            justifyContent: "flex-end",
            background: "#fcfdff",
          }}
        >
          <button
            onClick={onClose}
            style={{
              border: "1px solid #dbe3ee",
              background: "white",
              padding: "9px 14px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 12,
              color: "#0f172a",
            }}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

function RefusModal({ res, onClose, onConfirm }) {
  const [note, setNote] = useState("");

  useEffect(() => {
    setNote("");
  }, [res?.id]);

  if (!res) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2,6,23,0.58)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        zIndex: 300,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{
          width: "min(520px,100%)",
          background: "white",
          borderRadius: 22,
          boxShadow: "0 30px 80px rgba(15,23,42,0.30)",
          overflow: "hidden",
          animation: "modalIn 280ms ease both",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "18px 22px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background:
              "linear-gradient(135deg,#fff 0%,#fff1f2 45%,#ffe4e6 100%)",
          }}
        >
          <div>
            <div style={{ fontWeight: 900, fontSize: 17, color: "#0f172a" }}>
              Refuser la réservation
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#64748b",
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              Cette action peut être modifiée plus tard
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              border: "1px solid #e5e7eb",
              background: "white",
              borderRadius: 10,
              padding: 7,
              cursor: "pointer",
              lineHeight: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>

        <div style={{ padding: "20px 22px" }}>
          <div
            style={{
              background: "linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)",
              border: "1px solid #fecdd3",
              borderRadius: 14,
              padding: "11px 13px",
              marginBottom: 14,
              fontSize: 12,
              fontWeight: 700,
              color: "#9f1239",
              lineHeight: 1.5,
            }}
          >
            {res.user?.email} — {res.machine?.name} —{" "}
            {res.start_at ? fmtDate(res.start_at) : ""}
          </div>

          <label
            style={{
              fontSize: 11,
              fontWeight: 900,
              color: "#64748b",
              display: "block",
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Note de refus
          </label>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Explique la raison du refus..."
            rows={4}
            style={{
              width: "100%",
              border: "1.5px solid #e2e8f0",
              borderRadius: 14,
              padding: "12px 13px",
              outline: "none",
              fontFamily: "inherit",
              fontSize: 13,
              resize: "none",
              boxSizing: "border-box",
              background: "#fbfdff",
              color: "#0f172a",
            }}
          />
        </div>

        <div
          style={{
            padding: "14px 22px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            background: "#fcfdff",
          }}
        >
          <button
            onClick={onClose}
            style={{
              border: "1px solid #e2e8f0",
              background: "white",
              padding: "9px 14px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            Annuler
          </button>

          <button
            onClick={() => onConfirm(note)}
            style={{
              border: "none",
              background: "linear-gradient(135deg,#ef4444 0%,#e11d48 100%)",
              color: "white",
              padding: "9px 16px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 7,
              boxShadow: "0 10px 24px rgba(225,29,72,0.25)",
            }}
          >
            <XCircle size={14} />
            Confirmer le refus
          </button>
        </div>
      </div>
    </div>
  );
}

function EditReviewModal({ res, onClose, onConfirm }) {
  const [status, setStatus] = useState("refusée");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (res) {
      setStatus(res.status === "confirmée" ? "confirmée" : "refusée");
      setNote(res.review_note || "");
    }
  }, [res]);

  if (!res) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2,6,23,0.58)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        zIndex: 400,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        style={{
          width: "min(560px,100%)",
          background: "white",
          borderRadius: 22,
          boxShadow: "0 30px 80px rgba(15,23,42,0.30)",
          overflow: "hidden",
          animation: "modalIn 280ms ease both",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "18px 22px",
            borderBottom: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background:
              "linear-gradient(135deg,#ffffff 0%,#eff6ff 55%,#dbeafe 100%)",
          }}
        >
          <div>
            <div style={{ fontWeight: 900, fontSize: 17, color: "#0f172a" }}>
              Modifier l’avis admin
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#64748b",
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              Mise à jour du statut et de la note
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              border: "1px solid #e2e8f0",
              background: "white",
              borderRadius: 10,
              padding: 7,
              cursor: "pointer",
              lineHeight: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>

        <div style={{ padding: "20px 22px" }}>
          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 14,
              padding: "11px 13px",
              marginBottom: 16,
              fontSize: 12,
              fontWeight: 700,
              color: "#334155",
              lineHeight: 1.5,
            }}
          >
            {res.user?.email} — {res.machine?.name} —{" "}
            {res.start_at ? fmtDate(res.start_at) : ""}
          </div>

          <div style={{ display: "grid", gap: 14 }}>
            <div>
              <label
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: "#64748b",
                  display: "block",
                  marginBottom: 8,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Statut
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={{
                  width: "100%",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: 14,
                  padding: "11px 13px",
                  fontWeight: 800,
                  background: "#fbfdff",
                  outline: "none",
                  color: "#0f172a",
                }}
              >
                <option value="confirmée">Confirmée</option>
                <option value="refusée">Refusée</option>
              </select>
            </div>

            <div>
              <label
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: "#64748b",
                  display: "block",
                  marginBottom: 8,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Note admin
              </label>

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Modifier la note admin..."
                rows={4}
                style={{
                  width: "100%",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: 14,
                  padding: "12px 13px",
                  outline: "none",
                  fontFamily: "inherit",
                  fontSize: 13,
                  resize: "none",
                  boxSizing: "border-box",
                  background: "#fbfdff",
                  color: "#0f172a",
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "14px 22px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            background: "#fcfdff",
          }}
        >
          <button
            onClick={onClose}
            style={{
              border: "1px solid #e2e8f0",
              background: "white",
              padding: "9px 14px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 12,
            }}
          >
            Annuler
          </button>

          <button
            onClick={() => onConfirm({ status, note })}
            style={{
              border: "none",
              background: "linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%)",
              color: "white",
              padding: "9px 16px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 7,
              boxShadow: "0 10px 24px rgba(37,99,235,0.22)",
            }}
          >
            <Pencil size={14} />
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Action pill ────────────────────────────────────────────────────────────
function ActionPill({
  reservation,
  onConfirm,
  onRefuse,
  onEdit,
  onReopen,
  compact = false,
}) {
  const isPending = reservation.status === "en_attente";
  const isCancelled = reservation.status === "annulée";
  const isReviewed =
    reservation.status === "confirmée" || reservation.status === "refusée";

  const commonButton = {
    cursor: "pointer",
    fontWeight: 900,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    whiteSpace: "nowrap",
  };

  if (compact) {
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 6,
        }}
      >
        {isPending && (
          <>
            <button
              onClick={onConfirm}
              style={{
                ...commonButton,
                border: "1px solid #86efac",
                background: "linear-gradient(135deg,#16a34a 0%,#22c55e 100%)",
                color: "white",
                padding: "7px 8px",
                borderRadius: 10,
                fontSize: 11,
                boxShadow: "0 8px 18px rgba(34,197,94,0.14)",
              }}
            >
              <Check size={12} />
              Confirmer
            </button>

            <button
              onClick={onRefuse}
              style={{
                ...commonButton,
                border: "1px solid #fda4af",
                background: "linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)",
                color: "#be123c",
                padding: "7px 8px",
                borderRadius: 10,
                fontSize: 11,
              }}
            >
              <Ban size={12} />
              Refuser
            </button>
          </>
        )}

        {isReviewed && (
          <>
            

            <button
              onClick={onReopen}
              style={{
                ...commonButton,
                border: "1px solid #e2e8f0",
                background: "white",
                color: "#475569",
                padding: "7px 8px",
                borderRadius: 10,
                fontSize: 11,
              }}
            >
              <RotateCcw size={12} />
              Réouvrir
            </button>
          </>
        )}

        {isCancelled && (
          <div
            style={{
              gridColumn: "1 / -1",
              padding: "8px 10px",
              borderRadius: 10,
              fontWeight: 800,
              fontSize: 11,
              color: "#94a3b8",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <CircleSlash size={12} />
            Verrouillé
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: 5,
        borderRadius: 14,
        background: "linear-gradient(135deg,#ffffff 0%,#f8fafc 100%)",
        border: "1px solid #e2e8f0",
        boxShadow: "0 6px 16px rgba(15,23,42,0.05)",
        flexWrap: "wrap",
      }}
    >
      {isPending && (
        <>
          <button
            onClick={onConfirm}
            style={{
              ...commonButton,
              border: "1px solid #86efac",
              background: "linear-gradient(135deg,#16a34a 0%,#22c55e 100%)",
              color: "white",
              padding: "7px 10px",
              borderRadius: 10,
              fontSize: 11,
              boxShadow: "0 8px 18px rgba(34,197,94,0.15)",
            }}
          >
            <Check size={12} />
            Confirmer
          </button>

          <button
            onClick={onRefuse}
            style={{
              ...commonButton,
              border: "1px solid #fda4af",
              background: "linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)",
              color: "#be123c",
              padding: "7px 10px",
              borderRadius: 10,
              fontSize: 11,
            }}
          >
            <Ban size={12} />
            Refuser
          </button>
        </>
      )}

      {isReviewed && (
        <>
          

          <button
            onClick={onReopen}
            style={{
              ...commonButton,
              border: "1px solid #e2e8f0",
              background: "white",
              color: "#475569",
              padding: "7px 10px",
              borderRadius: 10,
              fontSize: 11,
            }}
          >
            <RotateCcw size={12} />
            Réouvrir
          </button>
        </>
      )}

      {isCancelled && (
        <span
          style={{
            padding: "7px 10px",
            borderRadius: 10,
            fontWeight: 800,
            fontSize: 11,
            color: "#94a3b8",
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <CircleSlash size={12} />
          Verrouillé
        </span>
      )}

     
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function AdminReservations() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("");
  const [readF, setReadF] = useState("");
  const [view, setView] = useState("list");

  const [refusTarget, setRefusTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);

  const [noteTarget, setNoteTarget] = useState({
    open: false,
    title: "",
    text: "",
  });

  const [recentlySeenIds, setRecentlySeenIds] = useState([]);
  const [agendaWeekStart, setAgendaWeekStart] = useState(
    getStartOfWeek(new Date())
  );

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const r = await api.get("/admin/reservations");
      setItems(r.data || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur chargement");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();

    const interval = setInterval(() => {
      if (!document.hidden) load();
    }, 10000);

    const onFocus = () => load();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const confirmer = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`/admin/reservations/${id}/confirmer`);
      await load();
      setMsg("✅ Réservation confirmée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur");
    }
  };

  const refuser = async (id, note) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`/admin/reservations/${id}/refuser`, { note });
      setRefusTarget(null);
      await load();
      setMsg("❌ Réservation refusée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur");
    }
  };

  const modifierReview = async (id, payload) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`/admin/reservations/${id}/review`, payload);
      setEditTarget(null);
      await load();
      setMsg("✏️ Avis admin modifié");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur modification");
    }
  };

  const reopenReview = async (reservation) => {
    setEditTarget({
      ...reservation,
      status: reservation.status === "confirmée" ? "confirmée" : "refusée",
      review_note: reservation.review_note || "",
    });
    setMsg("↺ Modifie la décision depuis le panneau");
  };

  const openReservation = async (id) => {
    try {
      await api.get(`/admin/reservations/${id}`);

      setItems((prev) =>
        prev.map((x) =>
          String(x.id) === String(id)
            ? { ...x, is_unread_admin: false }
            : x
        )
      );

      setRecentlySeenIds((prev) => [...new Set([...prev, id])]);

      setTimeout(() => {
        setRecentlySeenIds((prev) =>
          prev.filter((x) => String(x) !== String(id))
        );
      }, 2200);
    } catch {
      // ignore
    }
  };

  const stats = useMemo(
    () => ({
      total: items.length,
      en_attente: items.filter((r) => r.status === "en_attente").length,
      confirmée: items.filter((r) => r.status === "confirmée").length,
      refusée: items.filter((r) => r.status === "refusée").length,
      unread: items.filter((r) => r.is_unread_admin).length,
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    const result = items.filter((r) => {
      const fullName =
        `${r.user?.first_name || ""} ${r.user?.last_name || ""}`.toLowerCase();
      const email = (r.user?.email || "").toLowerCase();
      const machine = (r.machine?.name || "").toLowerCase();

      const matchesQuery =
        !query ||
        email.includes(query) ||
        machine.includes(query) ||
        fullName.includes(query);

      const matchesStatus = !statusF || r.status === statusF;

      const unread = !!r.is_unread_admin;
      const matchesRead = !readF || (readF === "unread" ? unread : !unread);

      return matchesQuery && matchesStatus && matchesRead;
    });

    result.sort((a, b) => {
      const unreadA = a.is_unread_admin ? 1 : 0;
      const unreadB = b.is_unread_admin ? 1 : 0;

      if (unreadA !== unreadB) return unreadB - unreadA;

      const dateA = new Date(a.start_at || 0).getTime();
      const dateB = new Date(b.start_at || 0).getTime();
      return dateA - dateB;
    });

    return result;
  }, [items, q, statusF, readF]);

  const unreadItems = filtered.filter((r) => r.is_unread_admin);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(agendaWeekStart, i)),
    [agendaWeekStart]
  );

  const agendaItems = useMemo(() => {
    return weekDays.map((day) => ({
      day,
      reservations: filtered
        .filter((r) => r.start_at && isSameDay(r.start_at, day))
        .sort(
          (a, b) =>
            new Date(a.start_at).getTime() - new Date(b.start_at).getTime()
        ),
    }));
  }, [filtered, weekDays]);

  const legendItems = [
    { label: "Nouveau", color: "#2563eb", bg: "#eff6ff" },
    { label: "En attente", color: "#c2410c", bg: "#fff7ed" },
    { label: "Confirmée", color: "#15803d", bg: "#ecfdf5" },
    { label: "Refusée", color: "#be123c", bg: "#fff1f2" },
    { label: "Annulée", color: "#64748b", bg: "#f8fafc" },
  ];

  const weekLabel = `${fmtDate(weekDays[0])} — ${fmtDate(weekDays[6])}`;

  const S = {
    pageHeader: {
      background:
        "linear-gradient(135deg,#0f172a 0%,#1e293b 45%,#1d4ed8 100%)",
      borderRadius: 24,
      padding: 20,
      color: "white",
      boxShadow: "0 18px 50px rgba(15,23,42,0.16)",
      marginBottom: 16,
      position: "relative",
      overflow: "hidden",
      animation: "heroIn 700ms cubic-bezier(.22,1,.36,1) both",
    },

    glassOrb: {
      position: "absolute",
      borderRadius: 999,
      filter: "blur(4px)",
      opacity: 0.25,
    },

    inboxBanner: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap",
      padding: "14px 16px",
      borderRadius: 18,
      marginBottom: 14,
      background: "linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%)",
      border: "1px solid #bfdbfe",
      boxShadow: "0 12px 28px rgba(37,99,235,0.10)",
      animation: "cardIn 700ms cubic-bezier(.22,1,.36,1) 60ms both",
    },

    toolbar: {
      background: "white",
      borderRadius: 16,
      border: "1px solid #e2e8f0",
      padding: 12,
      boxShadow: "0 8px 24px rgba(15,23,42,0.05)",
      marginBottom: 14,
      animation: "cardIn 700ms cubic-bezier(.22,1,.36,1) 90ms both",
    },

    filtersGrid: {
      display: "grid",
      gridTemplateColumns: "1.2fr 0.8fr 0.8fr 0.9fr",
      gap: 10,
    },

    input: {
      width: "100%",
      border: "1.5px solid #e2e8f0",
      borderRadius: 12,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 700,
      color: "#0f172a",
      background: "#fbfdff",
      boxSizing: "border-box",
      fontSize: 13,
    },

    select: {
      width: "100%",
      border: "1.5px solid #e2e8f0",
      borderRadius: 12,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 700,
      color: "#0f172a",
      background: "#fbfdff",
      boxSizing: "border-box",
      cursor: "pointer",
      fontSize: 13,
    },

    viewSwitch: {
      display: "inline-flex",
      padding: 4,
      borderRadius: 14,
      border: "1px solid #e2e8f0",
      background: "#f8fafc",
      gap: 4,
    },

    viewBtn: (active) => ({
      border: "none",
      borderRadius: 10,
      padding: "8px 12px",
      background: active
        ? "linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%)"
        : "transparent",
      color: active ? "white" : "#475569",
      fontWeight: 900,
      fontSize: 11,
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      boxShadow: active ? "0 8px 16px rgba(37,99,235,0.18)" : "none",
    }),

    card: {
      background: "white",
      borderRadius: 20,
      border: "1px solid #e2e8f0",
      padding: 14,
      boxShadow: "0 10px 28px rgba(15,23,42,0.06)",
      animation: "cardIn 760ms cubic-bezier(.22,1,.36,1) 120ms both",
    },

    tableWrap: {
      overflow: "auto",
      border: "1px solid #e9eef5",
      borderRadius: 16,
      background: "#fff",
      marginBottom: 14,
    },

    table: {
      width: "100%",
      borderCollapse: "separate",
      borderSpacing: 0,
      minWidth: 980,
    },

    th: {
      textAlign: "left",
      padding: "11px 12px",
      fontSize: 11,
      fontWeight: 900,
      color: "#64748b",
      borderBottom: "1px solid #e9eef5",
      background: "#f8fafc",
      whiteSpace: "nowrap",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      position: "sticky",
      top: 0,
      zIndex: 1,
    },

    td: {
      padding: "11px 12px",
      borderBottom: "1px solid #f1f5f9",
      fontWeight: 700,
      color: "#0f172a",
      whiteSpace: "nowrap",
      verticalAlign: "middle",
      background: "white",
      transition: "all 220ms ease",
      fontSize: 12,
    },

    agendaTopbar: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      flexWrap: "wrap",
      marginBottom: 12,
    },

    agendaGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(7,minmax(170px,1fr))",
      gap: 10,
      overflowX: "auto",
      paddingBottom: 4,
      marginBottom: 14,
    },

    dayCard: {
      background: "white",
      borderRadius: 16,
      border: "1px solid #e2e8f0",
      height: 420,
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      boxShadow: "0 8px 22px rgba(15,23,42,0.05)",
      minWidth: 170,
    },

    dayHead: {
      padding: 10,
      borderBottom: "1px solid #eef2f7",
      background: "linear-gradient(135deg,#ffffff 0%,#f8fafc 100%)",
      position: "sticky",
      top: 0,
      zIndex: 1,
    },

    dayBody: {
      padding: 8,
      display: "grid",
      gap: 8,
      alignContent: "start",
      flex: 1,
      overflowY: "auto",
      background: "#fbfdff",
    },

    agendaItem: (status, unread) => ({
      borderRadius: 12,
      border: `1px solid ${(STATUS[status] || STATUS.annulée).border}`,
      background: unread
        ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
        : "white",
      padding: 9,
      boxShadow: unread
        ? "0 10px 18px rgba(37,99,235,0.08)"
        : "0 6px 14px rgba(15,23,42,0.04)",
      cursor: "pointer",
      transition: "transform 220ms ease, box-shadow 220ms ease",
      borderLeft: unread ? "4px solid #2563eb" : `4px solid ${(STATUS[status] || STATUS.annulée).border}`,
      display: "grid",
      gap: 8,
    }),

    timeChip: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "4px 8px",
      borderRadius: 999,
      background: "#0f172a",
      color: "white",
      fontSize: 10,
      fontWeight: 900,
      width: "fit-content",
      boxShadow: "0 6px 14px rgba(15,23,42,0.14)",
    },

    emptyDay: {
      border: "1px dashed #cbd5e1",
      borderRadius: 12,
      padding: 14,
      textAlign: "center",
      color: "#94a3b8",
      fontSize: 11,
      fontWeight: 700,
      background: "white",
    },

    legendWrap: {
      marginTop: 14,
      padding: 14,
      borderRadius: 16,
      border: "1px solid #e2e8f0",
      background: "linear-gradient(135deg,#ffffff 0%,#f8fafc 100%)",
    },

    legendGrid: {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 10,
    },

    legendItem: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "7px 10px",
      borderRadius: 999,
      fontSize: 11,
      fontWeight: 800,
      border: "1px solid #e2e8f0",
      background: "white",
    },

    alert: (v) => ({
      marginBottom: 12,
      padding: 12,
      borderRadius: 14,
      fontWeight: 800,
      fontSize: 13,
      border: v === "ok" ? "1px solid #86efac" : "1px solid #fda4af",
      background:
        v === "ok"
          ? "linear-gradient(135deg,#ecfdf5 0%,#dcfce7 100%)"
          : "linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)",
      color: v === "ok" ? "#166534" : "#be123c",
      boxShadow: "0 8px 24px rgba(15,23,42,0.04)",
    }),
  };

  const renderListRow = (r, idx) => {
    const unread = !!r.is_unread_admin;
    const transient = recentlySeenIds.some((x) => String(x) === String(r.id));

    return (
      <tr
        key={r.id}
        onClick={() => openReservation(r.id)}
        style={{
          cursor: "pointer",
          animation: `rowIn 420ms cubic-bezier(.22,1,.36,1) ${idx * 24}ms both`,
        }}
        onMouseEnter={(e) => {
          Array.from(e.currentTarget.children).forEach((td) => {
            td.style.background = unread ? "#f8fbff" : "#fbfdff";
          });
        }}
        onMouseLeave={(e) => {
          Array.from(e.currentTarget.children).forEach((td) => {
            td.style.background = unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white";
          });
        }}
      >
        <td
          style={{
            ...S.td,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
            borderLeft: unread ? "4px solid #2563eb" : "4px solid transparent",
          }}
        >
          <ReadBadge unread={unread} transient={transient} />
        </td>

        <td
          style={{
            ...S.td,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                background: "linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
                border: "1px solid #bfdbfe",
                boxShadow: "0 8px 16px rgba(37,99,235,0.08)",
              }}
            >
              <User size={14} color="#2563eb" />
            </div>

            <div>
              <div
                style={{
                  fontWeight: 900,
                  fontSize: 12,
                  color: "#0f172a",
                }}
              >
                {r.user?.first_name} {r.user?.last_name}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "#64748b",
                  fontWeight: 700,
                  marginTop: 2,
                }}
              >
                {r.user?.email}
              </div>
            </div>
          </div>
        </td>

        <td
          style={{
            ...S.td,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "linear-gradient(135deg,#f8fafc 0%,#f1f5f9 100%)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
                border: "1px solid #e2e8f0",
              }}
            >
              <Cpu size={12} color="#475569" />
            </div>
            <span
              style={{
                background: "linear-gradient(135deg,#f8fafc 0%,#f1f5f9 100%)",
                borderRadius: 10,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: 900,
                color: "#334155",
                border: "1px solid #e2e8f0",
              }}
            >
              {r.machine?.name || "—"}
            </span>
          </div>
        </td>

        <td
          style={{
            ...S.td,
            fontSize: 11,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
        >
          <div style={{ fontWeight: 900 }}>
            {r.start_at ? fmtDate(r.start_at) : "—"}
          </div>
          <div style={{ color: "#64748b", marginTop: 3 }}>
            {r.start_at ? fmtTime(r.start_at) : ""}
          </div>
        </td>

        <td
          style={{
            ...S.td,
            fontSize: 11,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
        >
          <div style={{ fontWeight: 900 }}>
            {r.end_at ? fmtDate(r.end_at) : "—"}
          </div>
          <div style={{ color: "#64748b", marginTop: 3 }}>
            {r.end_at ? fmtTime(r.end_at) : ""}
          </div>
        </td>

        <td
          style={{
            ...S.td,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
        >
          <StatusBadge status={r.status} />
        </td>

        <td
          style={{
            ...S.td,
            fontSize: 11,
            color: "#475569",
            maxWidth: 180,
            overflow: "hidden",
            textOverflow: "ellipsis",
            cursor: r.review_note ? "pointer" : "default",
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (!r.review_note) return;
            setNoteTarget({
              open: true,
              title: `Note admin — ${r.machine?.name || "Machine"}`,
              text: r.review_note,
            });
          }}
          title={r.review_note ? "Voir la note complète" : ""}
        >
          {r.review_note ? (
            <span
              style={{
                textDecoration: "underline",
                fontWeight: 800,
              }}
            >
              {r.review_note}
            </span>
          ) : (
            <span style={{ color: "#cbd5e1" }}>—</span>
          )}
        </td>

        <td
          style={{
            ...S.td,
            background: unread
              ? "linear-gradient(135deg,#eff6ff 0%,#ffffff 100%)"
              : "white",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <ActionPill
            reservation={r}
            onConfirm={() => confirmer(r.id)}
            onRefuse={() => setRefusTarget(r)}
            onEdit={() => setEditTarget(r)}
            onReopen={() => reopenReview(r)}
          />
        </td>
      </tr>
    );
  };

  return (
    <AdminLayout
     
    >
      <style>{`
        @keyframes heroIn {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes cardIn {
          0% { opacity: 0; transform: translateY(12px) scale(0.99); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rowIn {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes modalIn {
          0% { opacity: 0; transform: scale(0.96) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      {msg && <div style={S.alert("ok")}>{msg}</div>}
      {err && <div style={S.alert("err")}>{err}</div>}

      <div style={S.pageHeader}>
        <div
          style={{
            ...S.glassOrb,
            width: 150,
            height: 150,
            background: "#60a5fa",
            top: -35,
            right: -20,
          }}
        />
        <div
          style={{
            ...S.glassOrb,
            width: 100,
            height: 100,
            background: "#a78bfa",
            bottom: -20,
            left: "25%",
          }}
        />

       
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5,minmax(0,1fr))",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <StatCard title="Total" value={stats.total} icon={CalendarClock} tone="blue" />
        <StatCard title="Nouveaux" value={stats.unread} icon={BellDot} tone="indigo" delay={60} />
        <StatCard title="En attente" value={stats.en_attente} icon={Clock3} tone="orange" delay={120} />
        <StatCard title="Confirmées" value={stats.confirmée} icon={ShieldCheck} tone="green" delay={180} />
        <StatCard title="Refusées" value={stats.refusée} icon={XCircle} tone="red" delay={240} />
      </div>

      <div style={S.inboxBanner}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              display: "grid",
              placeItems: "center",
              background: "rgba(255,255,255,0.72)",
              border: "1px solid rgba(255,255,255,0.85)",
            }}
          >
            <Eye size={16} color="#2563eb" />
          </div>

          <div>
            <div style={{ fontWeight: 900, fontSize: 14, color: "#0f172a" }}>
              {stats.unread} nouvelle{stats.unread > 1 ? "s" : ""} réservation{stats.unread > 1 ? "s" : ""}
            </div>
            <div style={{ fontSize: 11, color: "#475569", fontWeight: 700 }}>
              Les non lus remontent automatiquement en premier.
            </div>
          </div>
        </div>

        <div style={S.viewSwitch}>
          <button
            style={S.viewBtn(view === "list")}
            onClick={() => setView("list")}
          >
            <LayoutList size={13} />
            Liste
          </button>
          <button
            style={S.viewBtn(view === "agenda")}
            onClick={() => setView("agenda")}
          >
            <CalendarDays size={13} />
            Agenda
          </button>
        </div>
      </div>

      <div style={S.toolbar}>
        <div
          style={{
            fontWeight: 900,
            fontSize: 14,
            color: "#0f172a",
            marginBottom: 10,
          }}
        >
          Filtres avancés
        </div>

        <div style={S.filtersGrid}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher par nom, email ou machine..."
            style={S.input}
          />

          <select
            value={statusF}
            onChange={(e) => setStatusF(e.target.value)}
            style={S.select}
          >
            <option value="">Tous les statuts</option>
            <option value="en_attente">En attente</option>
            <option value="confirmée">Confirmée</option>
            <option value="refusée">Refusée</option>
            <option value="annulée">Annulée</option>
          </select>

          <select
            value={readF}
            onChange={(e) => setReadF(e.target.value)}
            style={S.select}
          >
            <option value="">Tous</option>
            <option value="unread">Non lus</option>
            <option value="read">Déjà lus</option>
          </select>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            {view === "agenda" && (
              <>
                <button
                  onClick={() => setAgendaWeekStart(addDays(agendaWeekStart, -7))}
                  style={{
                    border: "1px solid #e2e8f0",
                    background: "white",
                    borderRadius: 10,
                    padding: "9px 10px",
                    cursor: "pointer",
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 900,
                    color: "#334155",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "9px 10px",
                    borderRadius: 10,
                    whiteSpace: "nowrap",
                  }}
                >
                  {weekLabel}
                </div>
                <button
                  onClick={() => setAgendaWeekStart(addDays(agendaWeekStart, 7))}
                  style={{
                    border: "1px solid #e2e8f0",
                    background: "white",
                    borderRadius: 10,
                    padding: "9px 10px",
                    cursor: "pointer",
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div style={S.card}>
        <div
          style={{
            fontWeight: 900,
            fontSize: 16,
            color: "#0f172a",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span>
            {view === "list" ? "Liste des réservations" : "Agenda des réservations"}
          </span>

          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: "#64748b",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              padding: "7px 10px",
              borderRadius: 999,
            }}
          >
            {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
            {loading ? " • Chargement..." : ""}
          </span>
        </div>

        {view === "list" ? (
          <>
            {unreadItems.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 13,
                    fontWeight: 900,
                    color: "#1d4ed8",
                    marginBottom: 8,
                  }}
                >
                  <BellDot size={15} />
                  Nouveaux éléments
                </div>
              </div>
            )}

            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Lecture</th>
                    <th style={S.th}>Utilisateur</th>
                    <th style={S.th}>Machine</th>
                    <th style={S.th}>Début</th>
                    <th style={S.th}>Fin</th>
                    <th style={S.th}>Statut</th>
                    <th style={S.th}>Note admin</th>
                    <th style={S.th}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((r, idx) => renderListRow(r, idx))}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        style={{
                          ...S.td,
                          textAlign: "center",
                          padding: 32,
                          color: "#94a3b8",
                          fontWeight: 800,
                        }}
                      >
                        Aucune réservation trouvée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div style={S.agendaTopbar}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 900,
                  color: "#0f172a",
                }}
              >
                Semaine du {fmtDate(weekDays[0])}
              </div>

              <div
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "#64748b",
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  padding: "7px 10px",
                  borderRadius: 999,
                }}
              >
                Vue compacte
              </div>
            </div>

            <div style={S.agendaGrid}>
              {agendaItems.map(({ day, reservations }, idx) => (
                <div
                  key={toISODate(day)}
                  style={{
                    ...S.dayCard,
                    animation: `cardIn 450ms cubic-bezier(.22,1,.36,1) ${idx * 40}ms both`,
                  }}
                >
                  <div style={S.dayHead}>
                    <div
                      style={{
                        fontWeight: 900,
                        fontSize: 12,
                        color: "#0f172a",
                        textTransform: "capitalize",
                      }}
                    >
                      {fmtShortDay(day)}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#64748b",
                        fontWeight: 700,
                        marginTop: 4,
                      }}
                    >
                      {reservations.length} réservation{reservations.length > 1 ? "s" : ""}
                    </div>
                  </div>

                  <div style={S.dayBody}>
                    {reservations.length === 0 ? (
                      <div style={S.emptyDay}>Aucun créneau</div>
                    ) : (
                      reservations.map((r) => {
                        const unread = !!r.is_unread_admin;
                        const transient = recentlySeenIds.some(
                          (x) => String(x) === String(r.id)
                        );

                        return (
                          <div
                            key={r.id}
                            style={S.agendaItem(r.status, unread)}
                            onClick={() => openReservation(r.id)}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "translateY(-2px)";
                              e.currentTarget.style.boxShadow = unread
                                ? "0 14px 22px rgba(37,99,235,0.12)"
                                : "0 10px 18px rgba(15,23,42,0.06)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "translateY(0)";
                              e.currentTarget.style.boxShadow = unread
                                ? "0 10px 18px rgba(37,99,235,0.08)"
                                : "0 6px 14px rgba(15,23,42,0.04)";
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "space-between",
                                gap: 6,
                              }}
                            >
                              <div style={S.timeChip}>
                                <Clock3 size={11} />
                                {fmtTime(r.start_at)} → {fmtTime(r.end_at)}
                              </div>

                              <ReadBadge unread={unread} transient={transient} compact />
                            </div>

                            <div>
                              <div
                                style={{
                                  fontWeight: 900,
                                  fontSize: 12,
                                  color: "#0f172a",
                                  lineHeight: 1.35,
                                }}
                              >
                                {r.machine?.name || "Machine"}
                              </div>
                              <div
                                style={{
                                  fontSize: 11,
                                  color: "#64748b",
                                  fontWeight: 700,
                                  marginTop: 3,
                                  lineHeight: 1.4,
                                }}
                              >
                                {r.user?.first_name} {r.user?.last_name}
                              </div>
                            </div>

                            <div>
                              <StatusBadge status={r.status} compact />
                            </div>

                            <div
                              onClick={(e) => e.stopPropagation()}
                              style={{ display: "grid", gap: 6 }}
                            >
                              <ActionPill
                                compact
                                reservation={r}
                                onConfirm={() => confirmer(r.id)}
                                onRefuse={() => setRefusTarget(r)}
                                onEdit={() => setEditTarget(r)}
                                onReopen={() => reopenReview(r)}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div style={S.legendWrap}>
          <div
            style={{
              fontWeight: 900,
              fontSize: 13,
              color: "#0f172a",
            }}
          >
            Légende
          </div>

          <div style={S.legendGrid}>
            {legendItems.map((item) => (
              <div key={item.label} style={S.legendItem}>
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 999,
                    background: item.color,
                    boxShadow: `0 0 0 4px ${item.bg}`,
                  }}
                />
                <span style={{ color: "#334155" }}>{item.label}</span>
              </div>
            ))}

            <div style={S.legendItem}>
              <BellDot size={12} color="#2563eb" />
              <span style={{ color: "#334155" }}>Non lu / prioritaire</span>
            </div>

            <div style={S.legendItem}>
              <LayoutList size={12} color="#64748b" />
              <span style={{ color: "#334155" }}>Vue liste détaillée</span>
            </div>

            <div style={S.legendItem}>
              <CalendarDays size={12} color="#64748b" />
              <span style={{ color: "#334155" }}>Vue agenda hebdomadaire</span>
            </div>
          </div>
        </div>
      </div>

      <NoteModal
        open={noteTarget.open}
        title={noteTarget.title}
        text={noteTarget.text}
        onClose={() => setNoteTarget({ open: false, title: "", text: "" })}
      />

      <RefusModal
        res={refusTarget}
        onClose={() => setRefusTarget(null)}
        onConfirm={(note) => refuser(refusTarget.id, note)}
      />

      <EditReviewModal
        res={editTarget}
        onClose={() => setEditTarget(null)}
        onConfirm={(payload) => modifierReview(editTarget.id, payload)}
      />
    </AdminLayout>
  );
}