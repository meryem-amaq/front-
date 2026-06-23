// src/pages/admin/AdminTickets.jsx
import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Inbox,
  Search,
  Plus,
  Ticket as TicketIcon,
  User as UserIcon,
  MessageSquare,
  Send,
  RefreshCcw,
  Filter,
  Circle,
} from "lucide-react";

/* ───────────────── Helpers ───────────────── */
const norm = (s) => String(s || "").toLowerCase().trim();
const safeArr = (data) =>
  Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];

function fullName(u) {
  const fn = u?.first_name || "";
  const ln = u?.last_name || "";
  const name = `${fn} ${ln}`.trim();
  return name || u?.name || u?.email || "—";
}

function formatDT(v) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("fr-FR");
}

function clampText(s, n = 90) {
  const str = String(s || "");
  return str.length > n ? str.slice(0, n) + "…" : str;
}

function ticketTypeOf(t) {
  if (!t?.created_by || !t?.user_id) return "received";
  return String(t.created_by) === String(t.user_id) ? "received" : "created";
}

function StatusBadge({ status }) {
  const s = norm(status);
  const styles = {
    open: { bg: "#fff7e8", bd: "#f7d7a4", fg: "#9a5b00", label: "Ouvert" },
    pending: { bg: "#eaf3ff", bd: "#c7dbf3", fg: "#0054a6", label: "En cours" },
    closed: { bg: "#ecfdf5", bd: "#bbf7d0", fg: "#166534", label: "Fermé" },
  };
  const t = styles[s] || {
    bg: "#f8fafc",
    bd: "#e2e8f0",
    fg: "#334155",
    label: s || "—",
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 900,
        background: t.bg,
        border: `1px solid ${t.bd}`,
        color: t.fg,
        whiteSpace: "nowrap",
      }}
    >
      {t.label}
    </span>
  );
}

function TypeBadge({ type }) {
  const isCreated = type === "created";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 900,
        background: isCreated ? "#fff3e0" : "#e8f1fb",
        border: `1px solid ${isCreated ? "#f7d7a4" : "#c7dbf3"}`,
        color: isCreated ? "#9a5b00" : "#0054a6",
        whiteSpace: "nowrap",
      }}
    >
      {isCreated ? "Envoyé" : "Reçu"}
    </span>
  );
}

/* ───────────────── Component ───────────────── */
export default function AdminTickets() {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [readFilter, setReadFilter] = useState("");

  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("open");
  const [replyMsg, setReplyMsg] = useState("");

  // ✅ très important
  const [hasSelectedManually, setHasSelectedManually] = useState(false);

  const [openCreate, setOpenCreate] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [userQuery, setUserQuery] = useState("");
  const [createForm, setCreateForm] = useState({
    user_id: "",
    subject: "",
    message: "",
  });

  const C = {
    bg: "#ffffff",
    bgSoft: "#fbfdff",
    border: "#e6edf5",
    text: "#0f172a",
    textSoft: "#64748b",
    primary: "#0054A6",
    primarySoft: "#e8f1fb",
    accent: "#F39200",
    accentSoft: "#fff3e0",
    accentText: "#9a5b00",
    success: "#166534",
    successSoft: "#ecfdf5",
    danger: "#be123c",
    dangerSoft: "#fff1f2",
  };

  const S = {
    pageMsgOk: {
      marginBottom: 14,
      padding: 12,
      borderRadius: 14,
      border: "1px solid #bbf7d0",
      background: "#ecfdf5",
      color: "#166534",
      fontWeight: 850,
    },

    pageMsgErr: {
      marginBottom: 14,
      padding: 12,
      borderRadius: 14,
      border: "1px solid #fecaca",
      background: "#fff1f2",
      color: "#be123c",
      fontWeight: 850,
    },

    shell: {
      display: "grid",
      gridTemplateColumns: "380px 1fr",
      gap: 18,
      minHeight: "calc(100vh - 220px)",
    },

    card: {
      background: C.bg,
      border: `1px solid ${C.border}`,
      borderRadius: 22,
      boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
      overflow: "hidden",
      minWidth: 0,
    },

    leftHeader: {
      padding: 16,
      borderBottom: `1px solid ${C.border}`,
      background: C.bgSoft,
      display: "grid",
      gap: 12,
    },

    headTitleRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },

    headTitle: {
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      fontWeight: 950,
      color: C.text,
      fontSize: 15,
    },

    btnPrimary: {
      border: "1px solid #0054A6",
      background: "linear-gradient(135deg, #0054A6 0%, #0b6ac7 100%)",
      color: "white",
      padding: "10px 12px",
      borderRadius: 12,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
    },

    btnGhost: {
      border: `1px solid ${C.border}`,
      background: "white",
      color: C.text,
      padding: "10px 12px",
      borderRadius: 12,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
    },

    inputWrap: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 12px",
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      background: "white",
    },

    input: {
      border: "none",
      outline: "none",
      width: "100%",
      fontWeight: 650,
      color: C.text,
      background: "transparent",
    },

    filtersGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
    },

    select: {
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 800,
      background: "white",
      color: C.text,
    },

    leftList: {
      padding: 10,
      display: "grid",
      gap: 10,
      maxHeight: "calc(100vh - 320px)",
      overflow: "auto",
    },

    ticketCard: (active, unread) => ({
      border: active
        ? `1px solid ${C.primary}`
        : unread
        ? "1px solid #f7d7a4"
        : `1px solid ${C.border}`,
      background: active
        ? "linear-gradient(135deg, #eef5ff 0%, #fffaf2 100%)"
        : unread
        ? "#fffdfa"
        : "white",
      borderRadius: 18,
      padding: 14,
      cursor: "pointer",
      display: "grid",
      gap: 9,
      boxShadow: active ? "0 12px 22px rgba(0,84,166,0.08)" : "none",
      transition: "all .16s ease",
    }),

    ticketTop: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 10,
    },

    ticketTitle: {
      fontWeight: 950,
      color: C.text,
      fontSize: 13,
      lineHeight: 1.25,
    },

    unreadDot: {
      width: 10,
      height: 10,
      borderRadius: 999,
      background: C.accent,
      flexShrink: 0,
      marginTop: 4,
      boxShadow: "0 0 0 4px rgba(243,146,0,0.14)",
    },

    ticketMeta: {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      alignItems: "center",
    },

    ticketUser: {
      display: "inline-flex",
      alignItems: "center",
      gap: 7,
      fontSize: 12,
      fontWeight: 800,
      color: C.textSoft,
    },

    snippet: {
      color: C.textSoft,
      fontWeight: 700,
      fontSize: 12,
      lineHeight: 1.45,
    },

    rightPanel: {
      display: "grid",
      gridTemplateRows: "auto auto 1fr auto",
      minHeight: "calc(100vh - 220px)",
    },

    rightHead: {
      padding: 18,
      borderBottom: `1px solid ${C.border}`,
      background: "linear-gradient(135deg, #fbfdff 0%, #f8fbff 100%)",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 14,
      flexWrap: "wrap",
    },

    rightTitleWrap: {
      display: "grid",
      gap: 8,
      minWidth: 0,
    },

    rightTitle: {
      fontSize: 18,
      fontWeight: 950,
      color: C.text,
      lineHeight: 1.2,
    },

    rightMeta: {
      display: "flex",
      flexWrap: "wrap",
      gap: 10,
      alignItems: "center",
    },

    infoRow: {
      padding: "14px 18px",
      borderBottom: `1px solid ${C.border}`,
      display: "flex",
      alignItems: "center",
      gap: 14,
      flexWrap: "wrap",
      background: "white",
    },

    infoBox: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      color: C.textSoft,
      fontSize: 13,
      fontWeight: 800,
    },

    conversation: {
      padding: 18,
      display: "grid",
      gap: 14,
      overflowY: "auto",
      background: "#fcfdff",
    },

    bubbleWrap: (isAdmin) => ({
      display: "flex",
      justifyContent: isAdmin ? "flex-end" : "flex-start",
    }),

    bubble: (isAdmin) => ({
      maxWidth: "75%",
      borderRadius: 18,
      padding: 14,
      background: isAdmin
        ? "linear-gradient(135deg, #0054A6 0%, #0b6ac7 100%)"
        : "#ffffff",
      color: isAdmin ? "white" : C.text,
      border: isAdmin ? "none" : `1px solid ${C.border}`,
      boxShadow: "0 8px 18px rgba(15,23,42,0.05)",
    }),

    bubbleTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 8,
    },

    bubbleUser: {
      display: "inline-flex",
      alignItems: "center",
      gap: 7,
      fontWeight: 900,
      fontSize: 13,
    },

    bubbleTime: {
      fontSize: 11,
      opacity: 0.8,
      fontWeight: 700,
      whiteSpace: "nowrap",
    },

    bubbleMsg: {
      whiteSpace: "pre-wrap",
      lineHeight: 1.55,
      fontWeight: 650,
      fontSize: 14,
    },

    composeBox: {
      padding: 16,
      borderTop: `1px solid ${C.border}`,
      background: "white",
      display: "grid",
      gap: 12,
    },

    textarea: {
      width: "100%",
      border: `1px solid ${C.border}`,
      borderRadius: 16,
      padding: 14,
      outline: "none",
      fontWeight: 650,
      minHeight: 110,
      resize: "vertical",
      color: C.text,
      background: "#fbfdff",
    },

    composeActions: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      flexWrap: "wrap",
    },

    inlineActions: {
      display: "flex",
      gap: 10,
      flexWrap: "wrap",
    },

    emptyState: {
      display: "grid",
      placeItems: "center",
      minHeight: "420px",
      textAlign: "center",
      padding: 20,
      color: C.textSoft,
    },

    emptyIconWrap: {
      width: 68,
      height: 68,
      borderRadius: 999,
      background: "#eef5ff",
      display: "grid",
      placeItems: "center",
      margin: "0 auto 14px auto",
      color: C.primary,
    },

    modalBackdrop: {
      position: "fixed",
      inset: 0,
      background: "rgba(15,23,42,0.55)",
      display: "grid",
      placeItems: "center",
      zIndex: 200,
      padding: 16,
    },

    modal: {
      width: "min(720px, 100%)",
      background: "white",
      borderRadius: 20,
      boxShadow: "0 24px 64px rgba(15,23,42,0.22)",
      overflow: "hidden",
      maxHeight: "90vh",
      display: "flex",
      flexDirection: "column",
    },

    modalHead: {
      padding: 16,
      borderBottom: `1px solid ${C.border}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: "#fbfdff",
    },

    modalTitle: {
      fontWeight: 950,
      color: C.text,
      display: "flex",
      alignItems: "center",
      gap: 10,
    },

    closeBtn: {
      border: "none",
      background: "transparent",
      cursor: "pointer",
      color: C.textSoft,
      lineHeight: 0,
      fontSize: 20,
    },

    modalBody: {
      padding: 16,
      overflowY: "auto",
      display: "grid",
      gap: 14,
    },

    formGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12,
    },

    field: {
      border: `1px solid ${C.border}`,
      borderRadius: 12,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 700,
      width: "100%",
      background: "white",
      color: C.text,
    },

    label: {
      fontSize: 11,
      fontWeight: 950,
      color: C.textSoft,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 6,
    },
  };

  /* ───────────── API ───────────── */
  const loadTickets = async () => {
    const res = await api.get("/admin/tickets");
    const arr = safeArr(res.data);
    setTickets(arr);

    // ✅ ne jamais ouvrir automatiquement
    if (hasSelectedManually && selected) {
      const stillExists = arr.find((t) => String(t.id) === String(selected.id));
      if (!stillExists) {
        setSelected(null);
        setReplyMsg("");
        setHasSelectedManually(false);
      }
    }
  };

  const loadUsers = async () => {
    const res = await api.get("/admin/users");
    setUsers(safeArr(res.data));
  };

  const isUnreadAdmin = (t) => !!t?.is_unread_admin;

  const openTicket = async (id, showMsg = true, manual = true) => {
    const res = await api.get(`/admin/tickets/${id}`);
    setSelected(res.data);
    setStatus(res.data?.status || "open");
    setReplyMsg("");

    if (manual) {
      setHasSelectedManually(true);
    }

    setTickets((prev) =>
      prev.map((x) =>
        String(x.id) === String(id) ? { ...x, is_unread_admin: false } : x
      )
    );

    if (showMsg) {
      setMsg("");
      setErr("");
    }
  };

  const refreshAll = async () => {
    setMsg("");
    setErr("");
    try {
      await Promise.all([loadTickets(), loadUsers()]);
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur");
    }
  };

  useEffect(() => {
    // ✅ reset complet à l’entrée dans la page
    setSelected(null);
    setReplyMsg("");
    setHasSelectedManually(false);
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const run = () => loadTickets().catch(() => {});
    const interval = setInterval(() => {
      if (!document.hidden) run();
    }, 10000);

    const onFocus = () => run();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ───────────── Filtering ───────────── */
  const filteredTickets = useMemo(() => {
    const query = q.trim().toLowerCase();

    return (tickets || []).filter((t) => {
      const subject = (t.subject || "").toLowerCase();
      const email = (t.user?.email || "").toLowerCase();
      const message = (t.message || "").toLowerCase();

      const matchesQuery =
        !query ||
        subject.includes(query) ||
        email.includes(query) ||
        message.includes(query);

      const matchesStatus = !statusFilter || t.status === statusFilter;

      const tt = ticketTypeOf(t);
      const matchesType =
        !typeFilter ||
        (typeFilter === "received" ? tt === "received" : tt === "created");

      const unread = isUnreadAdmin(t);
      const matchesRead =
        !readFilter || (readFilter === "unread" ? unread : !unread);

      return matchesQuery && matchesStatus && matchesType && matchesRead;
    });
  }, [tickets, q, statusFilter, typeFilter, readFilter]);

  const userOptions = useMemo(() => {
    const uq = userQuery.trim().toLowerCase();
    if (!uq) return users;
    return users.filter((u) => {
      const name = fullName(u).toLowerCase();
      const email = String(u?.email || "").toLowerCase();
      return name.includes(uq) || email.includes(uq);
    });
  }, [users, userQuery]);

  /* ───────────── Actions ───────────── */
  const sendReply = async () => {
    if (!selected) return;
    const text = replyMsg.trim();
    if (!text) return;

    setMsg("");
    setErr("");

    try {
      await api.post(`/admin/tickets/${selected.id}/reply`, { message: text });
      const ticketId = selected.id;

      await loadTickets();
      await openTicket(ticketId, false, true);

      setReplyMsg("");
      setMsg("Réponse envoyée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur envoi réponse");
    }
  };

  const updateStatus = async () => {
    if (!selected) return;

    setMsg("");
    setErr("");

    try {
      await api.patch(`/admin/tickets/${selected.id}/status`, { status });
      const ticketId = selected.id;

      await loadTickets();
      await openTicket(ticketId, false, true);

      setMsg("Statut mis à jour");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur update status");
    }
  };

  const createTicket = async (e) => {
    e.preventDefault();

    setMsg("");
    setErr("");

    const u = String(createForm.user_id || "").trim();
    const subject = createForm.subject.trim();
    const message = createForm.message.trim();

    if (!u) return setErr("Choisis un utilisateur.");
    if (!subject) return setErr("Sujet obligatoire.");
    if (!message) return setErr("Message obligatoire.");

    setCreateLoading(true);
    try {
      const res = await api.post("/admin/tickets", { user_id: u, subject, message });
      const newId = res.data?.ticket?.id;

      setOpenCreate(false);
      setCreateForm({ user_id: "", subject: "", message: "" });
      setUserQuery("");

      await loadTickets();

      // ✅ après création on peut l’ouvrir volontairement
      if (newId) {
        await openTicket(newId, false, true);
      }

      setMsg(res.data?.message || "Ticket créé");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur création ticket");
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Centre de tickets"
      subtitle="Gestion conversationnelle des messages reçus et envoyés"
    >
      {msg ? <div style={S.pageMsgOk}>{msg}</div> : null}
      {err ? <div style={S.pageMsgErr}>{err}</div> : null}

      <div style={S.shell}>
        <div style={S.card}>
          <div style={S.leftHeader}>
            <div style={S.headTitleRow}>
              <div style={S.headTitle}>
                <Inbox size={18} />
                Conversations
              </div>

              <button style={S.btnPrimary} onClick={() => setOpenCreate(true)}>
                <Plus size={16} />
                Nouveau
              </button>
            </div>

            <div style={S.inputWrap}>
              <Search size={16} color="#64748b" />
              <input
                style={S.input}
                placeholder="Rechercher un ticket..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div style={S.filtersGrid}>
              <select
                style={S.select}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Tous statuts</option>
                <option value="open">Ouvert</option>
                <option value="pending">En cours</option>
                <option value="closed">Fermé</option>
              </select>

              <select
                style={S.select}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="">Tous types</option>
                <option value="received">Reçus</option>
                <option value="created">Envoyés</option>
              </select>

              <select
                style={S.select}
                value={readFilter}
                onChange={(e) => setReadFilter(e.target.value)}
              >
                <option value="">Lu + Non lu</option>
                <option value="unread">Non lus</option>
                <option value="read">Lus</option>
              </select>

            
            </div>
          </div>

          <div style={S.leftList}>
            {filteredTickets.map((t) => {
              const type = ticketTypeOf(t);
              const unread = isUnreadAdmin(t);
              const active = String(selected?.id) === String(t.id);

              return (
                <div
                  key={t.id}
                  style={S.ticketCard(active, unread)}
                  onClick={() => openTicket(t.id, true, true)}
                >
                  <div style={S.ticketTop}>
                    <div style={S.ticketTitle}>
                      #— {t.subject || "Sans sujet"}
                    </div>
                    {unread ? <span style={S.unreadDot} /> : null}
                  </div>

                  <div style={S.ticketMeta}>
                    <TypeBadge type={type} />
                    <StatusBadge status={t.status} />
                  </div>

                  <div style={S.ticketUser}>
                    <UserIcon size={14} />
                    {fullName(t.user)}
                  </div>

                  <div style={S.snippet}>
                    {clampText(t.message, 95) || "Aucun message"}
                  </div>
                </div>
              );
            })}

            {filteredTickets.length === 0 ? (
              <div style={{ padding: 12, color: C.textSoft, fontWeight: 800 }}>
                Aucun ticket trouvé.
              </div>
            ) : null}
          </div>
        </div>

        <div style={S.card}>
          {!selected ? (
            <div style={S.emptyState}>
              <div>
                <div style={S.emptyIconWrap}>
                  <MessageSquare size={28} />
                </div>
                <div style={{ fontWeight: 950, color: C.text, fontSize: 18 }}>
                  Aucune conversation sélectionnée
                </div>
                <div style={{ marginTop: 8, fontWeight: 700 }}>
                  Choisis un ticket à gauche pour afficher les échanges.
                </div>
              </div>
            </div>
          ) : (
            <div style={S.rightPanel}>
              <div style={S.rightHead}>
                <div style={S.rightTitleWrap}>
                  <div style={S.rightTitle}>
                    # — {selected.subject || "Sans sujet"}
                  </div>

                  <div style={S.rightMeta}>
                    <StatusBadge status={selected.status} />
                    <TypeBadge type={ticketTypeOf(selected)} />
                  </div>
                </div>

                <div style={S.inlineActions}>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={S.select}
                  >
                    <option value="open">Ouvert</option>
                    <option value="pending">En cours</option>
                    <option value="closed">Fermé</option>
                  </select>

                  <button style={S.btnGhost} onClick={updateStatus}>
                    <Filter size={16} />
                    Mettre à jour
                  </button>
                </div>
              </div>

              <div style={S.infoRow}>
                <div style={S.infoBox}>
                  <UserIcon size={15} />
                  {fullName(selected.user)} — {selected.user?.email || "—"}
                </div>
                <div style={S.infoBox}>
                  <TicketIcon size={15} />
                  Créé le : {formatDT(selected.created_at)}
                </div>
              </div>

              <div style={S.conversation}>
                <div style={S.bubbleWrap(ticketTypeOf(selected) === "created")}>
                  <div style={S.bubble(ticketTypeOf(selected) === "created")}>
                    <div style={S.bubbleTop}>
                      <div style={S.bubbleUser}>
                        <Circle size={10} fill="currentColor" />
                        {ticketTypeOf(selected) === "created"
                          ? "Admin"
                          : fullName(selected.user)}
                      </div>
                      <div style={S.bubbleTime}>{formatDT(selected.created_at)}</div>
                    </div>
                    <div style={S.bubbleMsg}>{selected.message || "—"}</div>
                  </div>
                </div>

                {(selected.replies || []).map((r) => {
                  const isAdmin = norm(r.user?.role) === "admin";
                  return (
                    <div key={r.id} style={S.bubbleWrap(isAdmin)}>
                      <div style={S.bubble(isAdmin)}>
                        <div style={S.bubbleTop}>
                          <div style={S.bubbleUser}>
                            <Circle size={10} fill="currentColor" />
                            {isAdmin ? "Admin" : fullName(r.user)}
                          </div>
                          <div style={S.bubbleTime}>{formatDT(r.created_at)}</div>
                        </div>
                        <div style={S.bubbleMsg}>{r.message}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={S.composeBox}>
                <textarea
                  style={S.textarea}
                  value={replyMsg}
                  onChange={(e) => setReplyMsg(e.target.value)}
                  placeholder="Écrire une réponse..."
                />

                <div style={S.composeActions}>
                  <div style={{ color: C.textSoft, fontWeight: 700, fontSize: 12 }}>
                    Réponse envoyée en tant qu’administrateur IDS
                  </div>

                  <div style={S.inlineActions}>
                    

                    <button
                      style={{
                        ...S.btnPrimary,
                        opacity: replyMsg.trim() ? 1 : 0.6,
                        cursor: replyMsg.trim() ? "pointer" : "not-allowed",
                      }}
                      onClick={sendReply}
                      disabled={!replyMsg.trim()}
                    >
                      <Send size={16} />
                      Envoyer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {openCreate && (
        <div
          style={S.modalBackdrop}
          onMouseDown={() => !createLoading && setOpenCreate(false)}
        >
          <div style={S.modal} onMouseDown={(e) => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div style={S.modalTitle}>
                <Plus size={18} />
                Créer un ticket
              </div>
              <button
                style={S.closeBtn}
                onClick={() => !createLoading && setOpenCreate(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={createTicket}>
              <div style={S.modalBody}>
                <div style={S.formGrid}>
                  <div>
                    <div style={S.label}>Recherche utilisateur</div>
                    <input
                      style={S.field}
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      placeholder="Nom / prénom / email..."
                    />
                  </div>

                  <div>
                    <div style={S.label}>Utilisateur</div>
                    <select
                      style={S.field}
                      value={createForm.user_id}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, user_id: e.target.value }))
                      }
                      required
                    >
                      <option value="">Choisir...</option>
                      {userOptions.map((u) => (
                        <option key={u.id} value={u.id}>
                          {fullName(u)} — {u.email}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div style={S.label}>Sujet</div>
                  <input
                    style={S.field}
                    value={createForm.subject}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, subject: e.target.value }))
                    }
                    placeholder="Sujet..."
                    required
                  />
                </div>

                <div>
                  <div style={S.label}>Message</div>
                  <textarea
                    style={{ ...S.field, minHeight: 140, resize: "vertical" }}
                    value={createForm.message}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, message: e.target.value }))
                    }
                    placeholder="Message..."
                    required
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                  <button
                    type="button"
                    style={S.btnGhost}
                    disabled={createLoading}
                    onClick={() => setOpenCreate(false)}
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    style={{
                      ...S.btnPrimary,
                      opacity: createLoading ? 0.7 : 1,
                      cursor: createLoading ? "not-allowed" : "pointer",
                    }}
                    disabled={createLoading}
                  >
                    <Plus size={16} />
                    {createLoading ? "Création..." : "Créer"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}