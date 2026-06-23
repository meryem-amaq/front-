// src/pages/user/UserTickets.jsx
import { useEffect, useMemo, useState, useCallback } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  Plus,
  Search,
  Ticket as TicketIcon,
  MessageSquare,
  Send,
  RefreshCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Ban,
  X,
  Dot,
  Sparkles,
  Inbox,
  Filter,
  Star,
} from "lucide-react";

/* helpers */
const norm = (s) => String(s || "").toLowerCase().trim();
const safeArr = (d) => (Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);

function formatDT(v) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("fr-FR");
}

function formatLastSync(d) {
  if (!d) return "—";
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function statusChipStyle(statusRaw) {
  const s = norm(statusRaw);
  const base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "7px 11px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 900,
    whiteSpace: "nowrap",
  };

  if (s === "open" || s === "ouvert") {
    return {
      ...base,
      border: "1px solid #bbf7d0",
      background: "#ecfdf5",
      color: "#16a34a",
    };
  }

  if (s === "pending" || s === "en_cours" || s === "en cours" || s === "in_progress") {
    return {
      ...base,
      border: "1px solid #bfdbfe",
      background: "#eff6ff",
      color: "#1d4ed8",
    };
  }

  if (s === "closed" || s === "fermé" || s === "ferme") {
    return {
      ...base,
      border: "1px solid #fecaca",
      background: "#fff1f2",
      color: "#be123c",
    };
  }

  return {
    ...base,
    border: "1px solid #e5e7eb",
    background: "#f8fafc",
    color: "#0f172a",
  };
}

function statusIcon(statusRaw) {
  const s = norm(statusRaw);
  if (s === "open" || s === "ouvert") return <CheckCircle2 size={14} />;
  if (s === "pending" || s === "en_cours" || s === "en cours" || s === "in_progress") {
    return <Clock size={14} />;
  }
  if (s === "closed" || s === "fermé" || s === "ferme") return <Ban size={14} />;
  return <AlertCircle size={14} />;
}

function typePillStyle(type) {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "5px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 900,
    whiteSpace: "nowrap",
  };

  if (type === "sent") {
    return {
      ...base,
      border: "1px solid #bfdbfe",
      background: "#eff6ff",
      color: "#1d4ed8",
    };
  }

  return {
    ...base,
    border: "1px solid #fed7aa",
    background: "#fff7ed",
    color: "#c2410c",
  };
}

function unreadPillStyle() {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "5px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 950,
    background: "#fff1f2",
    border: "1px solid #fecaca",
    color: "#be123c",
    whiteSpace: "nowrap",
  };
}

export default function UserTickets() {
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [readFilter, setReadFilter] = useState("");
  const [favoriteFilter, setFavoriteFilter] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ subject: "", message: "" });

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [replyMsg, setReplyMsg] = useState("");

  const [lastSync, setLastSync] = useState(null);
  const [syncSpin, setSyncSpin] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user_ticket_favorites") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("user_ticket_favorites", JSON.stringify(favorites));
  }, [favorites]);

  const isUnread = (t) => !!t?.is_unread;
  const isFavorite = (ticketId) => !!favorites[String(ticketId)];

  const toggleFavorite = (ticketId) => {
    setFavorites((prev) => {
      const key = String(ticketId);
      const next = { ...prev };

      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }

      return next;
    });
  };

  const S = {
    pageWrap: {
      display: "grid",
      gap: 18,
    },

    hero: {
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

    heroTop: {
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
      fontSize: 32,
      fontWeight: 950,
      color: "#0f172a",
      margin: 0,
      letterSpacing: -0.4,
    },

    subtitle: {
      margin: 0,
      color: "#64748b",
      fontWeight: 650,
      fontSize: 14,
      display: "flex",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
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
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      whiteSpace: "nowrap",
      boxShadow: "0 10px 22px rgba(250,204,21,0.16)",
      transition: "all .16s ease",
      opacity: loading ? 0.75 : 1,
    },

    btn: {
      border: "1px solid #dbe5ec",
      background: "white",
      padding: "11px 13px",
      borderRadius: 14,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
      transition: "all .16s ease",
      color: "#0f172a",
    },

    alert: (variant) => ({
      padding: 13,
      borderRadius: 16,
      border: variant === "ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
      background: variant === "ok" ? "linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)" : "#fff1f2",
      color: variant === "ok" ? "#166534" : "#be123c",
      fontWeight: 800,
      animation: "fadeUp .3s ease",
    }),

    stats: {
      display: "grid",
      gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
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

    card: {
      background: "white",
      borderRadius: 22,
      border: "1px solid #e3edf4",
      padding: 18,
      boxShadow: "0 12px 24px rgba(15,23,42,0.04)",
      minWidth: 0,
      animation: "fadeUp .55s ease",
    },

    cardTitle: {
      fontSize: 18,
      fontWeight: 950,
      color: "#0f172a",
      marginBottom: 4,
    },

    cardSub: {
      color: "#64748b",
      fontWeight: 650,
      marginBottom: 14,
      fontSize: 13,
    },

    toolbar: {
      display: "grid",
      gridTemplateColumns: "1fr 180px 160px 160px 160px 150px",
      gap: 10,
      alignItems: "center",
      marginBottom: 14,
    },

    searchWrap: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      border: "1px solid #dbe5ec",
      borderRadius: 14,
      padding: "11px 13px",
      background: "#fbfdff",
    },

    input: {
      border: "none",
      outline: "none",
      width: "100%",
      fontWeight: 700,
      color: "#0f172a",
      background: "transparent",
    },

    selectWrap: {
      position: "relative",
    },

    select: {
      border: "1px solid #dbe5ec",
      borderRadius: 14,
      padding: "11px 38px 11px 12px",
      outline: "none",
      fontWeight: 800,
      background: "#fbfdff",
      color: "#0f172a",
      width: "100%",
      appearance: "none",
      cursor: "pointer",
    },

    tableWrap: {
      overflow: "auto",
      border: "1px solid #e8eef8",
      borderRadius: 18,
      background: "white",
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      background: "white",
      minWidth: 1120,
    },

    th: {
      textAlign: "left",
      fontSize: 12,
      color: "#64748b",
      fontWeight: 950,
      padding: "14px 14px",
      background: "#f8fafc",
      borderBottom: "1px solid #e8eef8",
      position: "sticky",
      top: 0,
      zIndex: 1,
      whiteSpace: "nowrap",
    },

    tr: {
      borderBottom: "1px solid #eef2ff",
      transition: "background .14s ease",
    },

    td: {
      padding: "14px 14px",
      color: "#0f172a",
      fontWeight: 800,
      verticalAlign: "middle",
      whiteSpace: "nowrap",
    },

    ticketCell: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      minWidth: 360,
    },

    chipIcon: {
      width: 40,
      height: 40,
      borderRadius: 14,
      background: "linear-gradient(135deg, #fff8db 0%, #eef8fd 100%)",
      border: "1px solid #e8eef8",
      display: "grid",
      placeItems: "center",
      flex: "0 0 auto",
    },

    ticketSubject: {
      fontWeight: 950,
      color: "#0f172a",
    },

    ticketMeta: {
      color: "#64748b",
      fontWeight: 750,
      fontSize: 12,
      marginTop: 4,
    },

    ticketSubjectRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },

    favoriteBtn: (active) => ({
      width: 36,
      height: 36,
      borderRadius: 12,
      border: active ? "1px solid #f8df84" : "1px solid #e5e7eb",
      background: active ? "#fff8db" : "#ffffff",
      color: active ? "#d4a106" : "#94a3b8",
      display: "grid",
      placeItems: "center",
      cursor: "pointer",
      transition: "all .16s ease",
    }),

    overlay: {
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
      width: "min(860px, 100%)",
      background: "white",
      borderRadius: 22,
      border: "1px solid #e8eef8",
      boxShadow: "0 24px 64px rgba(15,23,42,0.22)",
      overflow: "hidden",
      maxHeight: "90vh",
      display: "flex",
      flexDirection: "column",
      animation: "scaleIn .2s ease",
    },

    modalHead: {
      padding: 16,
      borderBottom: "1px solid #eef2ff",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },

    modalTitle: {
      fontSize: 16,
      fontWeight: 950,
      color: "#0f172a",
      margin: 0,
    },

    closeBtn: {
      border: "1px solid #e5e7eb",
      background: "white",
      padding: 8,
      borderRadius: 12,
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
      color: "#64748b",
    },

    modalBody: {
      padding: 16,
      overflowY: "auto",
      flex: 1,
    },

    modalFooter: {
      padding: 14,
      borderTop: "1px solid #eef2ff",
      display: "flex",
      justifyContent: "flex-end",
      gap: 10,
      flexWrap: "wrap",
    },

    row: {
      display: "grid",
      gap: 8,
    },

    label: {
      fontSize: 12,
      fontWeight: 950,
      color: "#64748b",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },

    input2: {
      border: "1px solid #e5e7eb",
      borderRadius: 14,
      padding: "11px 12px",
      outline: "none",
      fontWeight: 800,
      background: "white",
      width: "100%",
    },

    textarea: {
      width: "100%",
      border: "1px solid #e5e7eb",
      borderRadius: 16,
      padding: "12px 12px",
      outline: "none",
      fontWeight: 700,
      minHeight: 110,
      resize: "vertical",
    },

    sectionTitle: {
      fontWeight: 950,
      color: "#0f172a",
      fontSize: 14,
      marginBottom: 8,
    },

    bubbleList: {
      display: "grid",
      gap: 10,
      marginTop: 10,
    },

    bubble: {
      padding: 13,
      borderRadius: 16,
      border: "1px solid #e8eef8",
      background: "white",
    },

    bubbleTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 6,
    },

    bubbleUser: {
      fontWeight: 950,
      color: "#0f172a",
      fontSize: 12,
    },

    bubbleTime: {
      color: "#64748b",
      fontWeight: 800,
      fontSize: 12,
    },

    bubbleText: {
      color: "#0f172a",
      fontWeight: 750,
      whiteSpace: "pre-wrap",
      lineHeight: 1.45,
    },

    empty: {
      color: "#64748b",
      fontWeight: 750,
      padding: 14,
      border: "1px dashed #cbd5e1",
      borderRadius: 14,
      background: "#ffffff",
    },

    headerInline: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      flexWrap: "wrap",
    },

    emptyRow: {
      padding: 28,
      textAlign: "center",
      color: "#64748b",
      fontWeight: 850,
    },
  };

  const loadTickets = useCallback(async () => {
    const res = await api.get("/tickets");
    const arr = safeArr(res.data);
    setTickets(arr);
    setLastSync(new Date());
  }, []);

  const loadAll = useCallback(async () => {
    setMsg("");
    setErr("");
    setLoading(true);

    try {
      await loadTickets();
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  }, [loadTickets]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        setSyncSpin(true);
        loadTickets()
          .catch(() => {})
          .finally(() => {
            setTimeout(() => setSyncSpin(false), 500);
          });
      }
    }, 10000);

    const onFocus = () => {
      setSyncSpin(true);
      loadTickets()
        .catch(() => {})
        .finally(() => {
          setTimeout(() => setSyncSpin(false), 500);
        });
    };

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadTickets]);

  const ticketTypeOf = (t) => {
    if (!t?.created_by || !t?.user_id) return "received";
    return String(t.created_by) === String(t.user_id) ? "sent" : "received";
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const sf = norm(statusFilter);

    return (tickets || []).filter((t) => {
      const subject = String(t.subject || "").toLowerCase();
      const status = norm(t.status);
      const idStr = String(t.id || "");

      const matchesQuery = !query || subject.includes(query) || idStr.includes(query);
      const matchesStatus = !sf || status === sf;

      const tt = ticketTypeOf(t);
      const matchesType = !typeFilter || (typeFilter === "received" ? tt === "received" : tt === "sent");

      const unread = isUnread(t);
      const matchesRead = !readFilter || (readFilter === "unread" ? unread : !unread);

      const fav = isFavorite(t.id);
      const matchesFavorite =
        !favoriteFilter ||
        (favoriteFilter === "favorite" ? fav : !fav);

      return matchesQuery && matchesStatus && matchesType && matchesRead && matchesFavorite;
    });
  }, [tickets, q, statusFilter, typeFilter, readFilter, favoriteFilter, favorites]);

  const openTicket = async (id) => {
    setMsg("");
    setErr("");

    try {
      const res = await api.get(`/tickets/${id}`);
      setSelected(res.data || null);
      setReplyMsg("");
      setDetailsOpen(true);

      setTickets((prev) =>
        prev.map((t) => (String(t.id) === String(id) ? { ...t, is_unread: false } : t))
      );
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur ouverture ticket");
    }
  };

  const create = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    const subject = createForm.subject.trim();
    const message = createForm.message.trim();

    if (!subject) return setErr("Sujet obligatoire.");
    if (!message) return setErr("Message obligatoire.");

    setLoading(true);
    try {
      await api.post("/tickets", { subject, message });
      setCreateForm({ subject: "", message: "" });
      setCreateOpen(false);
      await loadTickets();
      setMsg("Ticket créé");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur création ticket");
    } finally {
      setLoading(false);
    }
  };

  const reply = async () => {
    if (!selected) return;
    setMsg("");
    setErr("");

    const text = replyMsg.trim();
    if (!text) return setErr("Écrivez un message avant d’envoyer.");

    setLoading(true);
    try {
      await api.post(`/tickets/${selected.id}/reply`, { message: text });

      setReplyMsg("");
      setDetailsOpen(false);
      setSelected(null);

      await loadTickets();
      setMsg("Réponse envoyée");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur reply");
    } finally {
      setLoading(false);
    }
  };

  const unreadCount = useMemo(() => (tickets || []).filter(isUnread).length, [tickets]);

  const openCount = useMemo(
    () =>
      (tickets || []).filter((t) => {
        const s = norm(t.status);
        return s === "open" || s === "ouvert";
      }).length,
    [tickets]
  );

  const pendingCount = useMemo(
    () =>
      (tickets || []).filter((t) => {
        const s = norm(t.status);
        return s === "pending" || s === "en_cours" || s === "en cours" || s === "in_progress";
      }).length,
    [tickets]
  );

  const closedCount = useMemo(
    () =>
      (tickets || []).filter((t) => {
        const s = norm(t.status);
        return s === "closed" || s === "fermé" || s === "ferme";
      }).length,
    [tickets]
  );

  const favoriteCount = useMemo(
    () => (tickets || []).filter((t) => isFavorite(t.id)).length,
    [tickets, favorites]
  );

  return (
    <UserLayout title="Mes tickets" subtitle="Suivez vos demandes et les réponses du support">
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

          @media (max-width: 1200px) {
            .tickets-toolbar {
              grid-template-columns: 1fr 1fr;
            }

            .tickets-stats {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 700px) {
            .tickets-toolbar,
            .tickets-stats {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div style={S.pageWrap}>
        <div style={S.hero}>
          <div style={S.heroGlow} />

          <div style={S.heroTop}>
            <div style={S.titleWrap}>
              <div style={S.titleRow}>
                <Sparkles size={22} color="#eab308" />
                <h1 style={S.title}>Mes tickets</h1>
              </div>

              <p style={S.subtitle}>
                Suivez vos échanges avec l’administration.
                {unreadCount > 0 ? (
                  <span style={unreadPillStyle()}>
                    <Dot size={18} /> {unreadCount} non lu{unreadCount > 1 ? "s" : ""}
                  </span>
                ) : null}
              </p>
            </div>

            <div style={S.syncBadge}>
              <RefreshCcw
                size={15}
                style={{
                  animation: syncSpin ? "spinSoft .8s linear" : "none",
                }}
              />
              Dernière synchronisation : {formatLastSync(lastSync)}
            </div>
          </div>

          <div style={S.actionRow}>
            
            <button
              style={S.btnPrimary}
              onClick={() => setCreateOpen(true)}
              disabled={loading}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 14px 26px rgba(250,204,21,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 10px 22px rgba(250,204,21,0.16)";
              }}
            >
              <Plus size={16} /> Nouveau ticket
            </button>
          </div>
        </div>

        {msg ? <div style={S.alert("ok")}>{msg}</div> : null}
        {err ? <div style={S.alert("err")}>{err}</div> : null}

        <div className="tickets-stats" style={S.stats}>
          {[
            {
              label: "Total",
              value: tickets.length,
              icon: Inbox,
              bg: "#eff6ff",
              fg: "#2563eb",
            },
            {
              label: "Ouverts",
              value: openCount,
              icon: CheckCircle2,
              bg: "#ecfdf5",
              fg: "#16a34a",
            },
            {
              label: "En cours",
              value: pendingCount,
              icon: Clock,
              bg: "#eff6ff",
              fg: "#1d4ed8",
            },
            {
              label: "Fermés",
              value: closedCount,
              icon: Ban,
              bg: "#fff1f2",
              fg: "#be123c",
            },
            {
              label: "Favoris",
              value: favoriteCount,
              icon: Star,
              bg: "#fff8db",
              fg: "#d4a106",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                style={S.stat}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 16px 28px rgba(15,23,42,0.06)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 10px 22px rgba(15,23,42,0.04)";
                }}
              >
                <div>
                  <div style={S.statLabel}>{s.label}</div>
                  <div style={S.statValue}>{s.value}</div>
                </div>

                <div style={S.iconBadge(s.bg, s.fg)}>
                  <Icon size={18} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>Boîte tickets</div>
          <div style={S.cardSub}>Recherchez, filtrez et consultez vos échanges</div>

          <div className="tickets-toolbar" style={S.toolbar}>
            <div style={S.searchWrap}>
              <Search size={16} color="#64748b" />
              <input
                style={S.input}
                placeholder="Sujet ou ID..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div style={S.selectWrap}>
              <select style={S.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">Tous statuts</option>
                <option value="open">open</option>
                <option value="pending">pending</option>
                <option value="closed">closed</option>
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

            <div style={S.selectWrap}>
              <select style={S.select} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="">Tous</option>
                <option value="received">Reçus</option>
                <option value="sent">Envoyés</option>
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

            <div style={S.selectWrap}>
              <select style={S.select} value={readFilter} onChange={(e) => setReadFilter(e.target.value)}>
                <option value="">Lu + Non lu</option>
                <option value="unread">Non lus</option>
                <option value="read">Lus</option>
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

            <div style={S.selectWrap}>
              <select style={S.select} value={favoriteFilter} onChange={(e) => setFavoriteFilter(e.target.value)}>
                <option value="">Tous</option>
                <option value="favorite">Favoris</option>
                <option value="normal">Non favoris</option>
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

            <button style={S.btn} onClick={loadAll} disabled={loading}>
              <RefreshCcw
                size={16}
                style={{ animation: loading ? "spinSoft .8s linear infinite" : "none" }}
              />
              Charger
            </button>
          </div>

          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>Ticket</th>
                  <th style={S.th}>Type</th>
                  <th style={S.th}>Statut</th>
                  <th style={S.th}>Dernière maj</th>
                  <th style={S.th}>Favori</th>
                  <th style={{ ...S.th, textAlign: "right" }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((t, index) => {
                  const type = ticketTypeOf(t);
                  const unread = isUnread(t);
                  const favorite = isFavorite(t.id);

                  return (
                    <tr
                      key={t.id}
                      style={{
                        ...S.tr,
                        background: index % 2 === 0 ? "#ffffff" : "#fcfdff",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "#fefefe";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = index % 2 === 0 ? "#ffffff" : "#fcfdff";
                      }}
                    >
                      <td style={S.td}>
                        <div style={S.ticketCell}>
                          <div style={S.chipIcon}>
                            <TicketIcon size={18} color="#d4a106" />
                          </div>

                          <div>
                            <div style={S.ticketSubjectRow}>
                              {favorite ? <Star size={15} color="#d4a106" fill="#d4a106" /> : null}
                              <div style={S.ticketSubject}>{t.subject || "Sans sujet"}</div>
                              {unread ? (
                                <span style={unreadPillStyle()}>
                                  <Dot size={18} /> Non lu
                                </span>
                              ) : null}
                            </div>
                            <div style={S.ticketMeta}>Créé : {formatDT(t.created_at)}</div>
                          </div>
                        </div>
                      </td>

                      <td style={S.td}>
                        <span style={typePillStyle(type)}>
                          {type === "sent" ? "envoyé" : "reçu"}
                        </span>
                      </td>

                      <td style={S.td}>
                        <span style={statusChipStyle(t.status)}>
                          {statusIcon(t.status)} {String(t.status || "—")}
                        </span>
                      </td>

                      <td style={S.td}>{formatDT(t.updated_at || t.created_at)}</td>

                      <td style={S.td}>
                        <button
                          type="button"
                          style={S.favoriteBtn(favorite)}
                          onClick={() => toggleFavorite(t.id)}
                          title={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-1px) scale(1.03)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0) scale(1)";
                          }}
                        >
                          <Star size={17} fill={favorite ? "currentColor" : "none"} />
                        </button>
                      </td>

                      <td style={{ ...S.td, textAlign: "right" }}>
                        <button style={S.btnPrimary} onClick={() => openTicket(t.id)} disabled={loading}>
                          <MessageSquare size={16} /> Détails
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 ? (
                  <tr>
                    <td style={S.emptyRow} colSpan={6}>
                      Aucun ticket.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {createOpen && (
        <div style={S.overlay} onMouseDown={() => !loading && setCreateOpen(false)}>
          <div style={S.modal} onMouseDown={(e) => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div>
                <div style={S.modalTitle}>Créer un ticket</div>
                <div style={{ color: "#64748b", fontWeight: 750, fontSize: 12 }}>
                  Écris le sujet et décris ton problème
                </div>
              </div>

              <button style={S.closeBtn} onClick={() => !loading && setCreateOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={create}>
              <div style={S.modalBody}>
                <div style={{ display: "grid", gap: 12 }}>
                  <div style={S.row}>
                    <div style={S.label}>Sujet</div>
                    <input
                      style={S.input2}
                      value={createForm.subject}
                      onChange={(e) => setCreateForm((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="Ex: Problème réservation..."
                      required
                    />
                  </div>

                  <div style={S.row}>
                    <div style={S.label}>Message</div>
                    <textarea
                      style={{ ...S.textarea, minHeight: 140 }}
                      value={createForm.message}
                      onChange={(e) => setCreateForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Explique le problème..."
                      required
                    />
                  </div>
                </div>
              </div>

              <div style={S.modalFooter}>
                <button
                  type="button"
                  style={S.btn}
                  onClick={() => !loading && setCreateOpen(false)}
                  disabled={loading}
                >
                  Annuler
                </button>

                <button type="submit" style={S.btnPrimary} disabled={loading}>
                  <Plus size={16} /> {loading ? "Création..." : "Créer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailsOpen && selected && (
        <div style={S.overlay} onMouseDown={() => !loading && setDetailsOpen(false)}>
          <div style={S.modal} onMouseDown={(e) => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div style={{ display: "grid", gap: 4 }}>
                <div style={S.modalTitle}>
                  Ticket #{selected.id} — {selected.subject}
                </div>

                <div style={S.headerInline}>
                  <span style={statusChipStyle(selected.status)}>
                    {statusIcon(selected.status)} {String(selected.status || "—")}
                  </span>
                  <span style={{ color: "#64748b", fontWeight: 750, fontSize: 12 }}>
                    Créé : {formatDT(selected.created_at)}
                  </span>
                </div>
              </div>

              <button style={S.closeBtn} onClick={() => !loading && setDetailsOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={S.modalBody}>
              <div style={{ display: "grid", gap: 14 }}>
                <div
                  style={{
                    border: "1px solid #e8eef8",
                    borderRadius: 16,
                    padding: 14,
                    background: "#fbfdff",
                  }}
                >
                  <div style={S.label}>Message initial</div>
                  <div
                    style={{
                      marginTop: 8,
                      color: "#0f172a",
                      fontWeight: 750,
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.5,
                    }}
                  >
                    {selected.message || "—"}
                  </div>
                </div>

                <div>
                  <div style={S.sectionTitle}>Réponses</div>

                  {(selected.replies || []).length === 0 ? (
                    <div style={S.empty}>Aucune réponse pour le moment.</div>
                  ) : (
                    <div style={S.bubbleList}>
                      {selected.replies.map((r) => (
                        <div key={r.id} style={S.bubble}>
                          <div style={S.bubbleTop}>
                            <div style={S.bubbleUser}>{r.user?.email || "Utilisateur"}</div>
                            <div style={S.bubbleTime}>{formatDT(r.created_at)}</div>
                          </div>
                          <div style={S.bubbleText}>{r.message}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div style={S.label}>Votre réponse</div>
                  <textarea
                    style={S.textarea}
                    value={replyMsg}
                    onChange={(e) => setReplyMsg(e.target.value)}
                    placeholder="Écrivez votre réponse..."
                  />
                </div>
              </div>
            </div>

            <div style={S.modalFooter}>
              <button
                type="button"
                style={S.btn}
                onClick={() => !loading && setDetailsOpen(false)}
                disabled={loading}
              >
                Fermer
              </button>

              <button type="button" style={S.btnPrimary} onClick={reply} disabled={loading}>
                <Send size={16} /> {loading ? "Envoi..." : "Envoyer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
}