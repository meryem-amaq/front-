import { useEffect, useMemo, useState, useCallback } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Calendar, CheckCircle2, XCircle, Search,
  Clock, Cpu, RefreshCcw, Filter,
} from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────────────────
function fmtDateTime(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function fmtTime(d) {
  if (!d) return "";
  return new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// ── Status badge ───────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cfg =
    {
      present: { label: "Présent", bg: "#ecfdf5", color: "#16a34a", border: "#bbf7d0", Icon: CheckCircle2 },
      absent:  { label: "Absent",  bg: "#fff1f2", color: "#dc2626", border: "#fecaca", Icon: XCircle },
    }[status] || { label: status, bg: "#f8fafc", color: "#64748b", border: "#e2e8f0", Icon: Clock };

  const { label, bg, color, border, Icon } = cfg;

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "5px 11px", borderRadius: 999,
      fontSize: 12, fontWeight: 800,
      background: bg, color, border: `1px solid ${border}`,
    }}>
      <Icon size={12} />{label}
    </span>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function AdminAttendances() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  // ✅ 2 types de loading
  const [loadingHard, setLoadingHard] = useState(true);  // visible (first load / click refresh)
  const [loadingSoft, setLoadingSoft] = useState(false); // silencieux

  // Filtres backend
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");

  // Filtres locaux
  const [q, setQ] = useState("");
  const [readF, setReadF] = useState("");

  const load = useCallback(
    async ({ silent = false } = {}) => {
      // ✅ Loading mode
      if (silent) setLoadingSoft(true);
      else setLoadingHard(true);

      // 🔸 Pas besoin d’effacer err à chaque refresh silencieux (optionnel)
      if (!silent) setErr("");

      try {
        const params = {};
        if (date) params.date = date;
        if (status) params.status = status;

        const res = await api.get("/admin/attendances", { params });
        setItems(res.data || []);
      } catch (e) {
        // ✅ Si refresh silencieux → on peut garder l’erreur en toast/alert si tu veux
        setErr(e?.response?.data?.message || "Erreur chargement");
      } finally {
        if (silent) setLoadingSoft(false);
        else setLoadingHard(false);
      }
    },
    [date, status]
  );

  // ✅ Premier load (visible)
  useEffect(() => {
    load({ silent: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Quand filtres backend changent → recharge (visible) OU (silencieux) حسب رغبتك
  // أنا هنا خليتها visible باش المستخدم يفهم التغيير
  useEffect(() => {
    load({ silent: false });
  }, [date, status, load]);

  // ✅ auto refresh silencieux (10s + focus)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) load({ silent: true });
    }, 10000);

    const onFocus = () => load({ silent: true });
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  // ✅ mark as seen admin (silencieux)
  const openAttendance = async (id) => {
    try {
      await api.get(`/admin/attendances/${id}`);
      setItems((prev) => prev.map((x) => (String(x.id) === String(id) ? { ...x, is_unread_admin: false } : x)));
    } catch {
      // ignore
    }
  };

  const stats = useMemo(() => ({
    total: items.length,
    present: items.filter((a) => a.status === "present").length,
    absent: items.filter((a) => a.status === "absent").length,
  }), [items]);

  const tauxPresence = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((a) => {
      const email = (a.user?.email || "").toLowerCase();
      const name = `${a.user?.first_name || ""} ${a.user?.last_name || ""}`.toLowerCase();
      const machine = (a.reservation?.machine?.name || "").toLowerCase();

      const matchesQuery = !query || email.includes(query) || name.includes(query) || machine.includes(query);
      const unread = !!a.is_unread_admin;
      const matchesRead = !readF || (readF === "unread" ? unread : !unread);

      return matchesQuery && matchesRead;
    });
  }, [items, q, readF]);

  const setToday = () => setDate(todayISO());
  const setYesterday = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    setDate(d.toISOString().slice(0, 10));
  };
  const clearFilters = () => {
    setDate("");
    setStatus("");
    setQ("");
    setReadF("");
  };
  const hasFilter = date || status || q || readF;

  const S = {
    errAlert: {
      marginBottom: 14, padding: "11px 16px", borderRadius: 12,
      fontWeight: 800, fontSize: 13,
      border: "1px solid #fecaca", background: "#fff1f2", color: "#be123c",
      display: "flex", alignItems: "center", gap: 8,
    },

    grid3: { display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 14, marginBottom: 20 },
    statCard: { background: "white", borderRadius: 16, border: "1px solid #e8eef8", padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 1px 3px rgba(15,23,42,0.05)" },
    iconBox: (bg) => ({ width: 46, height: 46, borderRadius: 13, background: bg, display: "grid", placeItems: "center" }),

    card: { background: "white", borderRadius: 16, border: "1px solid #e8eef8", padding: 20, boxShadow: "0 1px 3px rgba(15,23,42,0.05)" },
    toolbar: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 16 },

    searchWrap: { display: "flex", alignItems: "center", gap: 9, border: "1px solid #e5e7eb", borderRadius: 10, padding: "9px 13px", background: "white", flex: 1, minWidth: 200 },
    inputRaw: { border: "none", outline: "none", width: "100%", fontWeight: 600, color: "#0f172a", background: "transparent", fontSize: 13 },

    select: { border: "1px solid #e5e7eb", borderRadius: 10, padding: "9px 12px", fontWeight: 700, background: "white", outline: "none", cursor: "pointer", color: "#0f172a", fontSize: 13 },
    dateInput: { border: "1px solid #e5e7eb", borderRadius: 10, padding: "9px 12px", fontWeight: 700, background: "white", outline: "none", color: "#0f172a", fontSize: 13 },

    shortcutBtn: { border: "1px solid #e5e7eb", background: "white", padding: "8px 14px", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 12, color: "#64748b" },
    clearBtn: { border: "1px solid #fecaca", background: "#fff1f2", padding: "8px 14px", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 12, color: "#dc2626", display: "flex", alignItems: "center", gap: 5 },

    tableWrap: { overflow: "auto", border: "1px solid #e8eef8", borderRadius: 13 },
    table: { width: "100%", borderCollapse: "collapse", minWidth: 840 },
    th: { textAlign: "left", padding: "12px 14px", fontSize: 12, fontWeight: 900, color: "#64748b", borderBottom: "1px solid #e8eef8", background: "#f8fafc", whiteSpace: "nowrap" },
    td: { padding: "13px 14px", borderBottom: "1px solid #f1f5f9", fontWeight: 700, color: "#0f172a", verticalAlign: "middle", whiteSpace: "nowrap" },

    unreadDot: { width: 8, height: 8, borderRadius: 999, background: "#ef4444", display: "inline-block" },
  };

  return (
    <AdminLayout title="Présences" subtitle="Suivi et analyse des présences aux sessions FabLab">
      {err && <div style={S.errAlert}><XCircle size={15} />{err}</div>}

      {/* Stats */}
      <div style={S.grid3}>
        <div style={S.statCard}>
          <div>
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>Total</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#2563eb", lineHeight: 1, marginTop: 4 }}>{stats.total}</div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3, fontWeight: 600 }}>
              {date ? `le ${new Date(date + "T00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "long" })}` : "enregistrements"}
            </div>
          </div>
          <div style={S.iconBox("#eff6ff")}><Calendar size={22} color="#2563eb" /></div>
        </div>

        <div style={S.statCard}>
          <div>
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>Présents</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#16a34a", lineHeight: 1, marginTop: 4 }}>{stats.present}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
              <div style={{ flex: 1, height: 6, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                <div style={{ width: `${tauxPresence}%`, height: "100%", background: "#16a34a", borderRadius: 999, transition: "width 500ms" }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#16a34a", whiteSpace: "nowrap" }}>{tauxPresence}%</span>
            </div>
          </div>
          <div style={S.iconBox("#ecfdf5")}><CheckCircle2 size={22} color="#16a34a" /></div>
        </div>

        <div style={S.statCard}>
          <div>
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>Absents</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#dc2626", lineHeight: 1, marginTop: 4 }}>{stats.absent}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
              <div style={{ flex: 1, height: 6, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                <div style={{ width: `${100 - tauxPresence}%`, height: "100%", background: "#ef4444", borderRadius: 999, transition: "width 500ms" }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#dc2626", whiteSpace: "nowrap" }}>{100 - tauxPresence}%</span>
            </div>
          </div>
          <div style={S.iconBox("#fff1f2")}><XCircle size={22} color="#dc2626" /></div>
        </div>
      </div>

      {/* Table + filters */}
      <div style={S.card}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 900, fontSize: 17, color: "#0f172a" }}>
              Liste des présences
              <span style={{ marginLeft: 10, fontSize: 13, fontWeight: 700, color: "#64748b" }}>
                ({filtered.length} résultat{filtered.length > 1 ? "s" : ""})
              </span>
            </div>
            {hasFilter && (
              <div style={{ fontSize: 12, color: "#f97316", fontWeight: 700, marginTop: 2, display: "flex", alignItems: "center", gap: 5 }}>
                <Filter size={11} /> Filtres actifs
              </div>
            )}
          </div>

          {/* ✅ Bouton refresh : visible loading (pas silencieux) */}
          <button
            onClick={() => load({ silent: false })}
            disabled={loadingHard}
            title="Rafraîchir"
            style={{ border: "1px solid #e5e7eb", background: "white", padding: "8px 14px", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", gap: 6, color: "#64748b" }}
          >
            <RefreshCcw size={13} style={{ animation: (loadingHard || loadingSoft) ? "spin 1s linear infinite" : "none" }} />
            Actualiser
            <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
          </button>
        </div>

        <div style={S.toolbar}>
          <div style={S.searchWrap}>
            <Search size={15} color="#94a3b8" />
            <input style={S.inputRaw} placeholder="Rechercher email, nom, machine…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>

          <input type="date" style={S.dateInput} value={date} onChange={(e) => setDate(e.target.value)} title="Filtrer par date" />

          <select style={S.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="present">Présent</option>
            <option value="absent">Absent</option>
          </select>

          <select style={S.select} value={readF} onChange={(e) => setReadF(e.target.value)}>
            <option value="">Lu + Non lu</option>
            <option value="unread">Non lus</option>
            <option value="read">Lus</option>
          </select>

          <button style={S.shortcutBtn} onClick={setToday}>Aujourd'hui</button>
          <button style={S.shortcutBtn} onClick={setYesterday}>Hier</button>

          {hasFilter && (
            <button style={S.clearBtn} onClick={clearFilters}>
              <XCircle size={13} /> Effacer
            </button>
          )}
        </div>

        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Lu</th>
                <th style={S.th}>Utilisateur</th>
                <th style={S.th}>Machine</th>
                <th style={S.th}>Réservation</th>
                <th style={S.th}>Statut</th>
                <th style={S.th}>Marqué le</th>
              </tr>
            </thead>

            <tbody>
              {/* ✅ Chargement visible فقط في hard loading (first load / click refresh) */}
              {loadingHard && (
                <tr>
                  <td colSpan={6} style={{ ...S.td, textAlign: "center", padding: 32, color: "#94a3b8" }}>
                    <RefreshCcw size={18} style={{ animation: "spin 1s linear infinite", display: "inline" }} /> Chargement…
                  </td>
                </tr>
              )}

              {!loadingHard &&
                filtered.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => openAttendance(a.id)}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#fafbff")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
                  >
                    <td style={S.td}>
                      {a.is_unread_admin ? <span style={S.unreadDot} title="Non lu" /> : <span style={{ color: "#cbd5e1" }}>—</span>}
                    </td>

                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 999, background: "#eff6ff", display: "grid", placeItems: "center", flexShrink: 0, fontWeight: 900, fontSize: 14, color: "#2563eb", border: "1px solid #bfdbfe" }}>
                          {(a.user?.first_name?.[0] || a.user?.email?.[0] || "U").toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 13, color: "#0f172a" }}>
                            {a.user?.first_name} {a.user?.last_name}
                          </div>
                          <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{a.user?.email}</div>
                        </div>
                      </div>
                    </td>

                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: "#f1f5f9", display: "grid", placeItems: "center", flexShrink: 0 }}>
                          <Cpu size={13} color="#475569" />
                        </div>
                        <span style={{ fontWeight: 800, fontSize: 13 }}>
                          {a.reservation?.machine?.name || <span style={{ color: "#94a3b8" }}>—</span>}
                        </span>
                      </div>
                    </td>

                    <td style={{ ...S.td, fontSize: 12 }}>
                      {a.reservation?.start_at ? (
                        <>
                          <div style={{ fontWeight: 800, color: "#0f172a" }}>
                            {new Date(a.reservation.start_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                          </div>
                          <div style={{ color: "#64748b", marginTop: 1 }}>
                            {fmtTime(a.reservation.start_at)} → {fmtTime(a.reservation.end_at)}
                          </div>
                        </>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>—</span>
                      )}
                    </td>

                    <td style={S.td}><StatusBadge status={a.status} /></td>
                    <td style={{ ...S.td, fontSize: 12, color: "#64748b" }}>{fmtDateTime(a.marked_at)}</td>
                  </tr>
                ))}

              {!loadingHard && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ ...S.td, textAlign: "center", padding: 36, color: "#94a3b8" }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>Aucune présence trouvée.</div>
                    {hasFilter && <div style={{ fontSize: 12, marginTop: 4 }}>Essayez de modifier ou effacer les filtres.</div>}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}