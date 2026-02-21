import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  CalendarDays,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  RefreshCcw,
} from "lucide-react";

export default function UserAttendances() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // filters
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // "" | present | absent

  const [form, setForm] = useState({
    reservation_id: "",
    status: "present",
  });

  const normalize = (s) => String(s || "").toLowerCase().trim();

  const load = async () => {
  try {
    const res = await api.get("/attendance");
    setItems(res.data || []);
  } catch (error) {
    console.error(error);
  }
};

useEffect(() => {
  load();
}, []);

  const loadAll = async () => {
    setMsg("");
    setErr("");
    setLoading(true);
    try {
      await load();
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

  const mark = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    if (!String(form.reservation_id || "").trim()) {
      return setErr("Reservation ID obligatoire.");
    }

    try {
      await api.post("/attendance/mark", {
        reservation_id: form.reservation_id,
        status: form.status,
      });
      setMsg("✅ Présence enregistrée");
      setForm({ reservation_id: "", status: "present" });
      await load();
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur mark attendance");
    }
  };

  const statusPill = (statusRaw) => {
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

    if (s === "present") {
      return { ...base, border: "1px solid #bbf7d0", background: "#ecfdf5", color: "#16a34a" };
    }
    if (s === "absent") {
      return { ...base, border: "1px solid #fecaca", background: "#fff1f2", color: "#be123c" };
    }
    return { ...base, border: "1px solid #e5e7eb", background: "#f8fafc", color: "#0f172a" };
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const sf = normalize(statusFilter);

    return (items || []).filter((a) => {
      const st = normalize(a.status);
      const machineName = String(a.reservation?.machine?.name || "").toLowerCase();
      const resId = String(a.reservation?.id || a.reservation_id || "");
      const marked = String(a.marked_at || "").toLowerCase();

      const matchesQuery =
        !query ||
        machineName.includes(query) ||
        resId.includes(query) ||
        marked.includes(query);

      const matchesStatus = !sf || st === sf;

      return matchesQuery && matchesStatus;
    });
  }, [items, q, statusFilter]);

  const stats = useMemo(() => {
    const total = items.length;
    const present = items.filter((a) => normalize(a.status) === "present").length;
    const absent = items.filter((a) => normalize(a.status) === "absent").length;
    return { total, present, absent };
  }, [items]);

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

    grid3: {
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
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

    formGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 220px 160px",
      gap: 12,
      alignItems: "end",
      marginBottom: 16,
    },

    label: { fontSize: 12, fontWeight: 900, color: "#64748b", marginBottom: 6 },

    input2: {
      border: "1px solid #e5e7eb",
      borderRadius: 10,
      padding: "10px 12px",
      outline: "none",
      fontWeight: 800,
      background: "white",
      width: "100%",
    },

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

    table: { width: "100%", borderCollapse: "collapse", background: "white", minWidth: 980 },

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

    machineCell: { display: "flex", alignItems: "center", gap: 10, minWidth: 280 },
    chip: {
      width: 38,
      height: 38,
      borderRadius: 12,
      background: "#eef2ff",
      border: "1px solid #e8eef8",
      display: "grid",
      placeItems: "center",
    },

    timeCell: { display: "grid", gap: 4 },
    timeTop: { display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 900 },
    timeSub: { color: "#64748b", fontWeight: 700, fontSize: 12 },

    empty: {
      color: "#64748b",
      fontWeight: 700,
      padding: 12,
      border: "1px dashed #cbd5e1",
      borderRadius: 12,
      background: "#ffffff",
    },
  };

  return (
    <UserLayout title="Mes présences" subtitle="Marquez votre présence et consultez l’historique">
      {/* Header */}
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.title}>Mes présences</h1>
          <p style={styles.subtitle}>Enregistrez présent/absent et suivez vos pointages</p>
        </div>

        <div style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
          <button style={styles.btn} onClick={() => navigate("/user")}>
            <ArrowLeft size={16} /> Dashboard
          </button>
          <button style={styles.btn} onClick={loadAll} disabled={loading}>
            <RefreshCcw size={16} /> Charger
          </button>
        </div>
      </div>

      {msg ? <div style={styles.alert("ok")}>{msg}</div> : null}
      {err ? <div style={styles.alert("err")}>{err}</div> : null}

      {/* Stats */}
      <div style={styles.grid3}>
        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Total</div>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statSub}>pointages</div>
          </div>
          <div style={styles.iconBox("#eef2ff")}>
            <CalendarDays size={20} color="#64748b" />
          </div>
        </div>

        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Présent</div>
            <div style={styles.statValue}>{stats.present}</div>
            <div style={styles.statSub}>present</div>
          </div>
          <div style={styles.iconBox("#ecfdf5")}>
            <CheckCircle2 size={20} color="#16a34a" />
          </div>
        </div>

        <div style={styles.statCard}>
          <div>
            <div style={styles.statLabel}>Absent</div>
            <div style={styles.statValue}>{stats.absent}</div>
            <div style={styles.statSub}>absent</div>
          </div>
          <div style={styles.iconBox("#fff1f2")}>
            <XCircle size={20} color="#be123c" />
          </div>
        </div>
      </div>

      {/* Mark attendance */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Marquer présence</div>
        <div style={styles.cardSub}>Saisissez l’ID de réservation et le statut</div>

        <form onSubmit={mark} style={styles.formGrid}>
          <div>
            <div style={styles.label}>Reservation ID</div>
            <input
              style={styles.input2}
              placeholder="reservation_id (ex: 1)"
              value={form.reservation_id}
              onChange={(e) => setForm({ ...form, reservation_id: e.target.value })}
            />
          </div>

          <div>
            <div style={styles.label}>Statut</div>
            <select
              style={styles.select}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="present">present</option>
              <option value="absent">absent</option>
            </select>
          </div>

          <button type="submit" style={styles.btnPrimary} disabled={loading}>
            <Plus size={18} /> Envoyer
          </button>
        </form>
      </div>

      {/* List */}
      <div style={{ height: 14 }} />

      <div style={styles.card}>
        <div style={styles.cardTitle}>Historique</div>
        <div style={styles.cardSub}>Recherchez et filtrez vos présences</div>

        <div style={styles.toolbar}>
          <div style={styles.searchWrap}>
            <Search size={16} color="#64748b" />
            <input
              style={styles.input}
              placeholder="Rechercher par machine, reservation_id, date..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <select
            style={styles.select}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tous</option>
            <option value="present">present</option>
            <option value="absent">absent</option>
          </select>

          <button style={styles.btn} onClick={loadAll} disabled={loading}>
            <RefreshCcw size={16} /> Rafraîchir
          </button>
        </div>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Machine</th>
                <th style={styles.th}>Reservation</th>
                <th style={styles.th}>marked_at</th>
                <th style={styles.th}>Statut</th>
                <th style={styles.th}>Début</th>
                <th style={styles.th}>Fin</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.machineCell}>
                      <div style={styles.chip}>
                        <AlertCircle size={18} color="#2563eb" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 900, color: "#0f172a" }}>
                          {a.reservation?.machine?.name || "—"}
                        </div>
                        <div style={{ color: "#64748b", fontWeight: 700, fontSize: 12 }}>
                          attendance_id: #{a.id}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td style={styles.td}>#{a.reservation?.id || a.reservation_id || "—"}</td>

                  <td style={styles.td}>
                    <div style={styles.timeCell}>
                      <div style={styles.timeTop}>
                        <Clock size={16} color="#64748b" />
                        {String(a.marked_at || "—")}
                      </div>
                      <div style={styles.timeSub}>Pointage</div>
                    </div>
                  </td>

                  <td style={styles.td}>
                    <span style={statusPill(a.status)}>{String(a.status || "—")}</span>
                  </td>

                  <td style={styles.td}>{String(a.reservation?.start_at || "—")}</td>
                  <td style={styles.td}>{String(a.reservation?.end_at || "—")}</td>
                </tr>
              ))}

              {filtered.length === 0 ? (
                <tr>
                  <td style={{ ...styles.td, color: "#64748b" }} colSpan={6}>
                    Aucun pointage.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

       
      </div>
    </UserLayout>
  );
}
