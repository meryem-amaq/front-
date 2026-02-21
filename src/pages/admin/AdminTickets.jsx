import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Ticket,
  Search,
  MessageSquare,
  User,
  Clock,
  Send,
  RefreshCcw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function AdminTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);

  const [replyMsg, setReplyMsg] = useState("");
  const [status, setStatus] = useState("open");

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // ✅ search + filter
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // "" | open | pending | closed

const load = async () => {
  const res = await api.get("/admin/tickets");

  const data = Array.isArray(res.data)
    ? res.data
    : Array.isArray(res.data?.data)
    ? res.data.data
    : [];

  setTickets(data);
};

  const openTicket = async (id) => {
    const res = await api.get(`/admin/tickets/${id}`);
    setSelected(res.data);
    setStatus(res.data?.status || "open");
  };

  useEffect(() => {
    load().catch((e) => setErr(e?.response?.data?.message || "Erreur"));
  }, []);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === "open").length;
    const pending = tickets.filter((t) => t.status === "pending").length;
    const closed = tickets.filter((t) => t.status === "closed").length;
    return { total, open, pending, closed };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const query = q.trim().toLowerCase();

    return tickets.filter((t) => {
      const subject = (t.subject || "").toLowerCase();
      const email = (t.user?.email || "").toLowerCase();
      const message = (t.message || "").toLowerCase();

      const matchesQuery =
        !query ||
        subject.includes(query) ||
        email.includes(query) ||
        message.includes(query);

      const matchesStatus = !statusFilter || t.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [tickets, q, statusFilter]);

  const sendReply = async () => {
    if (!selected) return;
    const text = replyMsg.trim();
    if (!text) return;

    setMsg("");
    setErr("");

    try {
      await api.post(`/admin/tickets/${selected.id}/reply`, { message: text });
      setReplyMsg("");
      await openTicket(selected.id);
      await load();
      setMsg(" Réponse envoyée");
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
      await openTicket(selected.id);
      await load();
      setMsg(" Statut mis à jour");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur update status");
    }
  };

  const statusPill = (s) => {
    const base = {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 10px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 900,
      whiteSpace: "nowrap",
      textTransform: "lowercase",
    };

    if (s === "open") {
      return {
        ...base,
        border: "1px solid #fed7aa",
        background: "#fff7ed",
        color: "#c2410c",
      };
    }
    if (s === "pending") {
      return {
        ...base,
        border: "1px solid #bfdbfe",
        background: "#eff6ff",
        color: "#1d4ed8",
      };
    }
    return {
      ...base,
      border: "1px solid #bbf7d0",
      background: "#ecfdf5",
      color: "#16a34a",
    };
  };

  const styles = {
    alert: (variant) => ({
      marginBottom: 14,
      padding: 12,
      borderRadius: 12,
      border: variant === "ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
      background: variant === "ok" ? "#ecfdf5" : "#fff1f2",
      color: variant === "ok" ? "#166534" : "#be123c",
      fontWeight: 800,
    }),

    grid4: {
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      gap: 16,
      marginBottom: 16,
    },

    statCard: {
      background: "white",
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: 18,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
      minHeight: 92,
    },

    statLabel: { fontSize: 14, color: "#0f172a", fontWeight: 900 },
    statValue: { fontSize: 30, fontWeight: 900, color: "#0f172a", marginTop: 6 },
    statSub: { fontSize: 13, color: "#64748b", marginTop: 6, fontWeight: 600 },

    iconBox: (bg) => ({
      width: 44,
      height: 44,
      borderRadius: 12,
      background: bg,
      display: "grid",
      placeItems: "center",
    }),

    twoCols: {
      display: "grid",
      gridTemplateColumns: "420px 1fr",
      gap: 16,
      alignItems: "start",
    },

    card: {
      background: "white",
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: 18,
      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
      minWidth: 0,
    },

    cardTitle: { fontSize: 22, fontWeight: 900, color: "#0f172a", marginBottom: 6 },
    cardSub: { color: "#64748b", fontWeight: 600, marginBottom: 16 },

    toolbar: {
      display: "grid",
      gridTemplateColumns: "1fr 180px",
      gap: 12,
      alignItems: "center",
      marginBottom: 14,
    },

    searchWrap: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: "10px 12px",
      background: "white",
    },

    input: {
      border: "none",
      outline: "none",
      width: "100%",
      fontWeight: 600,
      color: "#0f172a",
    },

    select: {
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 700,
      background: "white",
      color: "#0f172a",
    },

    list: {
      display: "grid",
      gap: 10,
    },

    ticketItem: (active) => ({
      border: active ? "1px solid #bfdbfe" : "1px solid #e8eef8",
      background: active ? "#eff6ff" : "white",
      borderRadius: 12,
      padding: 12,
      cursor: "pointer",
      display: "grid",
      gap: 8,
    }),

    ticketTop: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 },
    ticketSubject: { fontWeight: 900, color: "#0f172a", fontSize: 14, lineHeight: 1.2 },
    ticketMeta: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      color: "#64748b",
      fontWeight: 700,
      fontSize: 12,
    },

    ticketSnippet: { color: "#64748b", fontWeight: 700, fontSize: 12, lineHeight: 1.3 },

    detailRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap",
    },

    btn: {
      border: "1px solid #e5e7eb",
      background: "white",
      padding: "10px 12px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
    },

    btnPrimary: {
      border: "1px solid #2563eb",
      background: "#2563eb",
      color: "white",
      padding: "10px 12px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 20px rgba(37, 99, 235, 0.18)",
      opacity: 1,
    },

    btnPrimaryDisabled: {
      opacity: 0.55,
      cursor: "not-allowed",
    },

    messageBox: {
      marginTop: 12,
      border: "1px solid #e8eef8",
      borderRadius: 12,
      padding: 12,
      background: "#fbfdff",
    },
    messageLabel: { fontSize: 12, fontWeight: 900, color: "#64748b", marginBottom: 6 },
    messageText: { color: "#0f172a", fontWeight: 700, whiteSpace: "pre-wrap" },

    replies: {
      marginTop: 14,
      display: "grid",
      gap: 10,
    },

    replyCard: {
      border: "1px solid #e8eef8",
      borderRadius: 12,
      padding: 12,
      background: "white",
    },

    replyHead: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 8,
    },

    replyUser: { display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 900, color: "#0f172a" },
    replyTime: { color: "#64748b", fontWeight: 700, fontSize: 12 },

    textarea: {
      width: "100%",
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: "12px 12px",
      outline: "none",
      fontWeight: 600,
      minHeight: 110,
      resize: "vertical",
    },
  };

  return (
    <AdminLayout title="Tickets" subtitle="Gérez les tickets et répondez aux demandes">
      {msg ? <div style={styles.alert("ok")}>{msg}</div> : null}
      {err ? <div style={styles.alert("err")}>{err}</div> : null}

      {/* Stats */}
      <div style={styles.grid4}>
        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Total</div>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statSub}>tickets</div>
          </div>
          <div style={styles.iconBox("#eef2ff")}>
            <Ticket size={20} color="#64748b" />
          </div>
        </div>

        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Open</div>
            <div style={styles.statValue}>{stats.open}</div>
            <div style={styles.statSub}>à traiter</div>
          </div>
          <div style={styles.iconBox("#fff7ed")}>
            <AlertCircle size={20} color="#c2410c" />
          </div>
        </div>

        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Pending</div>
            <div style={styles.statValue}>{stats.pending}</div>
            <div style={styles.statSub}>en cours</div>
          </div>
          <div style={styles.iconBox("#eff6ff")}>
            <Clock size={20} color="#1d4ed8" />
          </div>
        </div>

        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Closed</div>
            <div style={styles.statValue}>{stats.closed}</div>
            <div style={styles.statSub}>résolus</div>
          </div>
          <div style={styles.iconBox("#ecfdf5")}>
            <CheckCircle2 size={20} color="#16a34a" />
          </div>
        </div>
      </div>

      {/* List + Details */}
      <div style={styles.twoCols}>
        {/* Left list */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Liste</div>
          <div style={styles.cardSub}>Recherchez et filtrez les tickets</div>

          <div style={styles.toolbar}>
            <div style={styles.searchWrap}>
              <Search size={16} color="#64748b" />
              <input
                style={styles.input}
                placeholder="Rechercher par sujet, email ou message..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <select
              style={styles.select}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="open">open</option>
              <option value="pending">pending</option>
              <option value="closed">closed</option>
            </select>
          </div>

          <div style={styles.list}>
            {filteredTickets.map((t) => {
              const active = selected?.id === t.id;
              const snippet =
                t.message && typeof t.message === "string"
                  ? t.message.length > 70
                    ? t.message.slice(0, 70) + "..."
                    : t.message
                  : "";

              return (
                <div key={t.id} style={styles.ticketItem(active)} onClick={() => openTicket(t.id)}>
                  <div style={styles.ticketTop}>
                    <div style={styles.ticketSubject}>
                      # {t.subject || "Sans sujet"}
                    </div>
                    <span style={statusPill(t.status)}>{t.status}</span>
                  </div>

                  <div style={styles.ticketMeta}>
                    <User size={14} />
                    {t.user?.email || "—"}
                  </div>

                  {snippet ? <div style={styles.ticketSnippet}>{snippet}</div> : null}
                </div>
              );
            })}

            {filteredTickets.length === 0 ? (
              <div style={{ color: "#64748b", fontWeight: 700, padding: 8 }}>
                Aucun ticket.
              </div>
            ) : null}
          </div>
        </div>

        {/* Right details */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Détails</div>
          <div style={styles.cardSub}>Voir et répondre au ticket</div>

          {!selected ? (
            <div style={{ color: "#64748b", fontWeight: 700 }}>
              Sélectionne un ticket dans la liste.
            </div>
          ) : (
            <>
              <div style={styles.detailRow}>
                <div style={{ display: "grid", gap: 6 }}>
                  <div style={{ fontWeight: 900, color: "#0f172a" }}>
                    # {selected.subject || "Sans sujet"}
                  </div>
                  <div style={{ color: "#64748b", fontWeight: 700, fontSize: 13 }}>
                    {selected.user?.email || "—"}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} style={styles.select}>
                    <option value="open">open</option>
                    <option value="pending">pending</option>
                    <option value="closed">closed</option>
                  </select>
                  <button style={styles.btn} onClick={updateStatus}>
                    <RefreshCcw size={16} /> Mettre à jour
                  </button>
                </div>
              </div>

              {/* ✅ MESSAGE PRINCIPAL (IMPORTANT) */}
              <div style={styles.messageBox}>
                <div style={styles.messageLabel}>Message du ticket</div>
                <div style={styles.messageText}>{selected.message || "—"}</div>
              </div>

              {/* Replies */}
              <div style={styles.replies}>
                {(selected.replies || []).length === 0 ? (
                  <div style={{ color: "#64748b", fontWeight: 700 }}>
                    Aucune réponse pour le moment.
                  </div>
                ) : (
                  selected.replies.map((r) => (
                    <div key={r.id} style={styles.replyCard}>
                      <div style={styles.replyHead}>
                        <div style={styles.replyUser}>
                          <MessageSquare size={16} />
                          {r.user?.email || "—"}
                        </div>
                        <div style={styles.replyTime}>
                          {r.created_at ? new Date(r.created_at).toLocaleString("fr-FR") : ""}
                        </div>
                      </div>
                      <div style={{ color: "#0f172a", fontWeight: 700, whiteSpace: "pre-wrap" }}>
                        {r.message}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Reply input */}
              <div style={{ marginTop: 14 }}>
                <textarea
                  style={styles.textarea}
                  value={replyMsg}
                  onChange={(e) => setReplyMsg(e.target.value)}
                  placeholder="Réponse admin..."
                />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                  <button
                    style={{
                      ...styles.btnPrimary,
                      ...(replyMsg.trim() ? {} : styles.btnPrimaryDisabled),
                    }}
                    onClick={sendReply}
                    disabled={!replyMsg.trim()}
                    title={!replyMsg.trim() ? "Écris un message" : "Envoyer"}
                  >
                    <Send size={16} /> Envoyer
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
