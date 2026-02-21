import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  Plus,
  Search,
  Ticket,
  MessageSquare,
  Send,
  RefreshCcw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Ban,
  X,
} from "lucide-react";

export default function UserTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // "" | ouvert | en_cours | fermé | ...

  const [createForm, setCreateForm] = useState({ subject: "", message: "" });
  const [replyMsg, setReplyMsg] = useState("");

  const normalize = (s) => String(s || "").toLowerCase().trim();

  const statusChip = (statusRaw) => {
    const s = normalize(statusRaw);

    const base = {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 10px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 900,
      whiteSpace: "nowrap",
    };

    if (s === "ouvert" || s === "open") {
      return { ...base, border: "1px solid #bbf7d0", background: "#ecfdf5", color: "#16a34a" };
    }
    if (s === "en cours" || s === "en_cours" || s === "pending" || s === "in_progress") {
      return { ...base, border: "1px solid #bfdbfe", background: "#eff6ff", color: "#1d4ed8" };
    }
    if (s === "fermé" || s === "ferme" || s === "closed") {
      return { ...base, border: "1px solid #fecaca", background: "#fff1f2", color: "#be123c" };
    }
    return { ...base, border: "1px solid #e5e7eb", background: "#f8fafc", color: "#0f172a" };
  };

  const loadTickets = async () => {
    const res = await api.get("/tickets");
    setTickets(res.data || []);
  };

  const openTicket = async (id) => {
    const res = await api.get(`/tickets/${id}`);
    setSelected(res.data || null);
  };

  const loadAll = async () => {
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
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    if (!createForm.subject.trim()) return setErr("Subject obligatoire.");
    if (!createForm.message.trim()) return setErr("Message obligatoire.");

    try {
      await api.post("/tickets", createForm);
      setCreateForm({ subject: "", message: "" });
      setCreateOpen(false);
      await loadTickets();
      setMsg("✅ Ticket créé");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur création ticket");
    }
  };

  const reply = async () => {
    if (!selected) return;
    setMsg("");
    setErr("");

    if (!replyMsg.trim()) return setErr("Écris un message avant d’envoyer.");

    try {
      await api.post(`/tickets/${selected.id}/reply`, { message: replyMsg });
      setReplyMsg("");
      await openTicket(selected.id);
      await loadTickets();
      setMsg("✅ Réponse envoyée");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur reply");
    }
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const sf = normalize(statusFilter);

    return (tickets || []).filter((t) => {
      const subject = String(t.subject || "").toLowerCase();
      const status = normalize(t.status);
      const idStr = String(t.id || "");

      const matchesQuery = !query || subject.includes(query) || idStr.includes(query);
      const matchesStatus = !sf || status === sf;

      return matchesQuery && matchesStatus;
    });
  }, [tickets, q, statusFilter]);

  const selectedReplies = selected?.replies || [];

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

    headerRow: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 16,
    },
    title: { fontSize: 34, fontWeight: 900, color: "#0f172a", margin: 0 },
    subtitle: { margin: "6px 0 0 0", color: "#64748b", fontWeight: 600 },

    btnPrimary: {
      border: "1px solid #2563eb",
      background: "#2563eb",
      color: "white",
      padding: "10px 14px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 20px rgba(37, 99, 235, 0.18)",
      opacity: loading ? 0.75 : 1,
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

    btnDanger: {
      border: "1px solid #fecaca",
      background: "#fff1f2",
      color: "#be123c",
      padding: "10px 12px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
    },

    grid2: {
      display: "grid",
      gridTemplateColumns: "1.2fr 0.8fr",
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

    cardTitle: { fontSize: 26, fontWeight: 900, color: "#0f172a", marginBottom: 6 },
    cardSub: { color: "#64748b", fontWeight: 600, marginBottom: 16 },

    toolbar: {
      display: "grid",
      gridTemplateColumns: "1fr 220px 160px",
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
      fontWeight: 700,
      color: "#0f172a",
      background: "transparent",
    },

    select: {
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 800,
      background: "white",
      color: "#0f172a",
    },

    tableWrap: {
      overflow: "auto",
      border: "1px solid #e8eef8",
      borderRadius: 14,
    },

    table: { width: "100%", borderCollapse: "collapse", background: "white", minWidth: 840 },

    th: {
      textAlign: "left",
      fontSize: 12,
      color: "#64748b",
      fontWeight: 900,
      padding: "14px 14px",
      background: "#f8fafc",
      borderBottom: "1px solid #e8eef8",
      position: "sticky",
      top: 0,
      zIndex: 1,
      whiteSpace: "nowrap",
    },

    tr: { borderBottom: "1px solid #eef2ff" },

    td: {
      padding: "14px 14px",
      color: "#0f172a",
      fontWeight: 800,
      verticalAlign: "middle",
      whiteSpace: "nowrap",
    },

    ticketCell: { display: "flex", alignItems: "center", gap: 10, minWidth: 320 },
    chipIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      background: "#eef2ff",
      border: "1px solid #e8eef8",
      display: "grid",
      placeItems: "center",
      flex: "0 0 auto",
    },

    ticketSubject: { fontWeight: 900, color: "#0f172a" },
    ticketMeta: { color: "#64748b", fontWeight: 700, fontSize: 12, marginTop: 4 },

    detailsHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 10,
    },

    badge: { fontSize: 12, fontWeight: 900, color: "#64748b" },

    bubbleList: { display: "grid", gap: 10, marginTop: 12 },
    bubble: (mine) => ({
      padding: 12,
      borderRadius: 14,
      border: mine ? "1px solid #bfdbfe" : "1px solid #e5e7eb",
      background: mine ? "#eff6ff" : "#ffffff",
    }),
    bubbleTop: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 6 },
    bubbleUser: { fontWeight: 900, color: "#0f172a", fontSize: 12 },
    bubbleText: { color: "#0f172a", fontWeight: 700, lineHeight: 1.35 },
    bubbleTime: { color: "#64748b", fontWeight: 700, fontSize: 12 },

    textarea: {
      width: "100%",
      border: "1px solid #e5e7eb",
      borderRadius: 12,
      padding: 12,
      outline: "none",
      fontWeight: 800,
      resize: "vertical",
      minHeight: 110,
    },

    row: { display: "grid", gap: 8 },
    label: { fontSize: 12, fontWeight: 900, color: "#64748b" },

    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(15, 23, 42, 0.45)",
      display: "grid",
      placeItems: "center",
      zIndex: 50,
      padding: 16,
    },
    modal: {
      width: "min(760px, 100%)",
      background: "white",
      borderRadius: 16,
      border: "1px solid #e8eef8",
      boxShadow: "0 20px 60px rgba(15, 23, 42, 0.25)",
      overflow: "hidden",
    },
    modalHead: {
      padding: 16,
      borderBottom: "1px solid #eef2ff",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    modalTitle: { fontSize: 18, fontWeight: 900, color: "#0f172a", margin: 0 },
    closeBtn: {
      border: "1px solid #e5e7eb",
      background: "white",
      padding: 8,
      borderRadius: 10,
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
    },
    modalBody: { padding: 16 },
    modalGrid: { display: "grid", gap: 12 },
    input2: {
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 800,
      background: "white",
      width: "100%",
    },
    modalFooter: {
      padding: 16,
      borderTop: "1px solid #eef2ff",
      display: "flex",
      justifyContent: "flex-end",
      gap: 10,
    },
    btnGhost: {
      border: "1px solid #e5e7eb",
      background: "white",
      padding: "10px 12px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 900,
    },

    empty: {
      color: "#64748b",
      fontWeight: 700,
      padding: 12,
      border: "1px dashed #cbd5e1",
      borderRadius: 12,
      background: "#ffffff",
    },
  };

  const statusIcon = (statusRaw) => {
    const s = normalize(statusRaw);
    if (s === "ouvert" || s === "open") return <CheckCircle2 size={14} />;
    if (s === "en cours" || s === "en_cours" || s === "pending" || s === "in_progress") return <Clock size={14} />;
    if (s === "fermé" || s === "ferme" || s === "closed") return <Ban size={14} />;
    return <AlertCircle size={14} />;
  };

  return (
    <UserLayout title="" subtitle="">
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Mes tickets</h1>
          <p style={styles.subtitle}>Ouvrez un ticket et suivez les réponses</p>
        </div>

        <div style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
         
          <button style={styles.btnPrimary} onClick={() => setCreateOpen(true)} disabled={loading}>
            <Plus size={18} /> Nouveau ticket
          </button>
          
        </div>
      </div>

      {msg ? <div style={styles.alert("ok")}>{msg}</div> : null}
      {err ? <div style={styles.alert("err")}>{err}</div> : null}

      <div style={styles.grid2}>
        {/* LEFT: LIST */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Liste</div>
          <div style={styles.cardSub}>Recherchez et filtrez vos tickets</div>

          <div style={styles.toolbar}>
            <div style={styles.searchWrap}>
              <Search size={16} color="#64748b" />
              <input
                style={styles.input}
                placeholder="Rechercher par sujet ou ID..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <select style={styles.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="ouvert">ouvert</option>
              <option value="en_cours">en_cours</option>
              <option value="fermé">fermé</option>
            </select>

            <button style={styles.btn} onClick={loadAll} disabled={loading}>
              <RefreshCcw size={16} /> Charger
            </button>
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Ticket</th>
                  <th style={styles.th}>Statut</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.ticketCell}>
                        <div style={styles.chipIcon}>
                          <Ticket size={18} color="#2563eb" />
                        </div>
                        <div>
                          <div style={styles.ticketSubject}>{t.subject || `Ticket #${t.id}`}</div>
                          <div style={styles.ticketMeta}>ID ticket: #{t.id}</div>
                        </div>
                      </div>
                    </td>

                    <td style={styles.td}>
                      <span style={statusChip(t.status)}>
                        {statusIcon(t.status)} {String(t.status || "—")}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <button
                        style={styles.btnPrimary}
                        onClick={() => openTicket(t.id)}
                        disabled={loading}
                      >
                        <MessageSquare size={16} /> Ouvrir
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 ? (
                  <tr>
                    <td style={{ ...styles.td, color: "#64748b" }} colSpan={3}>
                      Aucun ticket.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: DETAILS */}
        <div style={styles.card}>
          <div style={styles.detailsHeader}>
            <div>
              <div style={styles.cardTitle}>Détails</div>
              <div style={styles.badge}>Sélectionnez un ticket pour voir la conversation</div>
            </div>

            {selected ? (
              <span style={statusChip(selected.status)}>
                {statusIcon(selected.status)} {String(selected.status || "—")}
              </span>
            ) : null}
          </div>

          {!selected ? (
            <div style={styles.empty}>Sélectionne un ticket dans la liste.</div>
          ) : (
            <>
              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ fontWeight: 900, color: "#0f172a", fontSize: 16 }}>
                  {selected.subject}
                </div>
                <div style={{ color: "#64748b", fontWeight: 800, fontSize: 12 }}>
                  Ticket #{selected.id}
                </div>
                <div style={{ marginTop: 8, padding: 12, borderRadius: 12, border: "1px solid #e5e7eb" }}>
                  <div style={{ fontSize: 12, fontWeight: 900, color: "#64748b", marginBottom: 6 }}>
                    Message initial
                  </div>
                  <div style={{ fontWeight: 800, color: "#0f172a", lineHeight: 1.35 }}>
                    {selected.message}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ fontWeight: 900, color: "#0f172a", fontSize: 14, marginBottom: 8 }}>
                  Réponses
                </div>

                {selectedReplies.length === 0 ? (
                  <div style={styles.empty}>Aucune réponse pour le moment.</div>
                ) : (
                  <div style={styles.bubbleList}>
                    {selectedReplies.map((r) => {
                      const who = r.user?.email || "Utilisateur";
                      return (
                        <div key={r.id} style={styles.bubble(false)}>
                          <div style={styles.bubbleTop}>
                            <div style={styles.bubbleUser}>{who}</div>
                            <div style={styles.bubbleTime}>{r.created_at ? String(r.created_at) : ""}</div>
                          </div>
                          <div style={styles.bubbleText}>{r.message}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={styles.row}>
                  <div style={styles.label}>Votre réponse</div>
                  <textarea
                    style={styles.textarea}
                    value={replyMsg}
                    onChange={(e) => setReplyMsg(e.target.value)}
                    placeholder="Écrivez votre réponse..."
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
                  <button style={styles.btnPrimary} onClick={reply} disabled={loading}>
                    <Send size={16} /> Envoyer
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL CREATE */}
      {createOpen && (
        <div style={styles.overlay} onMouseDown={() => setCreateOpen(false)}>
          <div style={styles.modal} onMouseDown={(e) => e.stopPropagation()}>
            <div style={styles.modalHead}>
              <h3 style={styles.modalTitle}>Nouveau ticket</h3>
              <button style={styles.closeBtn} onClick={() => setCreateOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={create}>
              <div style={styles.modalBody}>
                <div style={styles.modalGrid}>
                  <div style={styles.row}>
                    <div style={styles.label}>Sujet</div>
                    <input
                      style={styles.input2}
                      placeholder="Sujet du ticket..."
                      value={createForm.subject}
                      onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })}
                    />
                  </div>

                  <div style={styles.row}>
                    <div style={styles.label}>Message</div>
                    <textarea
                      style={styles.textarea}
                      placeholder="Décrivez votre problème..."
                      value={createForm.message}
                      onChange={(e) => setCreateForm({ ...createForm, message: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button type="button" style={styles.btnGhost} onClick={() => setCreateOpen(false)}>
                  Annuler
                </button>
                <button type="submit" style={styles.btnPrimary} disabled={loading}>
                  <Plus size={18} /> Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
