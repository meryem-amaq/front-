import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";

export default function AdminFablabPresence() {
  const [rows, setRows] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState("");

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    setErr("");

    try {
      const res = await api.get(`/admin/fablab-presences?date=${date}`);
      const data = Array.isArray(res.data) ? res.data : [];
      setRows(data);
      setLastRefresh(new Date().toLocaleTimeString("fr-FR"));
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur chargement");
      if (!silent) setRows([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [date]);

  useEffect(() => {
    const interval = setInterval(() => {
      load(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [date]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return rows;

    return rows.filter((r) => {
      const fullName = `${r.first_name || ""} ${r.last_name || ""}`.toLowerCase();
      const email = (r.email || "").toLowerCase();

      return fullName.includes(q) || email.includes(q);
    });
  }, [rows, search]);

  const total = filteredRows.length;
  const present = filteredRows.filter((r) => r.status === "P").length;
  const absent = total - present;

  return (
    <AdminLayout
      title="Présence Grand Fablab"
      subtitle="Suivi des présences via QR Code"
    >
      <div style={{ display: "grid", gap: 20 }}>
        <div style={statsGrid}>
          <div style={statCard}>
            <div style={statLabel}>Total</div>
            <div style={statValue}>{total}</div>
          </div>

          <div style={statCard}>
            <div style={statLabel}>Présents</div>
            <div style={{ ...statValue, color: "#166534" }}>{present}</div>
          </div>

          <div style={statCard}>
            <div style={statLabel}>Absents</div>
            <div style={{ ...statValue, color: "#991b1b" }}>{absent}</div>
          </div>
        </div>

        <div style={toolbarCard}>
          <div style={toolbarLeft}>
            <div style={fieldBlock}>
              <label style={fieldLabel}>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={dateInput}
              />
            </div>

            <div style={fieldBlockSearch}>
              <label style={fieldLabel}>Recherche utilisateur</label>
              <input
                type="text"
                placeholder="Nom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={searchInput}
              />
            </div>
          </div>

          <div style={toolbarRight}>
            <div style={refreshText}>
              Dernière actualisation : {lastRefresh || "--:--:--"}
            </div>

            <button
              type="button"
              onClick={() => load()}
              style={refreshBtn}
            >
              Actualiser
            </button>
          </div>
        </div>

        {err && <div style={errorBox}>{err}</div>}

        <div style={tableCard}>
          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Nom</th>
                <th style={th}>Email</th>
                <th style={th}>Date</th>
                <th style={th}>Heure entrée</th>
                <th style={th}>Statut</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={loadingRow}>
                    Chargement...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={emptyRow}>
                    Aucun résultat
                  </td>
                </tr>
              ) : (
                filteredRows.map((r) => (
                  <tr key={r.user_id}>
                    <td style={td}>
                      {r.first_name} {r.last_name}
                    </td>

                    <td style={td}>{r.email}</td>

                    <td style={td}>{r.date}</td>

                    <td style={td}>
                      {r.entered_at ? r.entered_at.slice(11, 19) : "-"}
                    </td>

                    <td style={td}>
                      <span
                        style={{
                          ...statusBadge,
                          background: r.status === "P" ? "#dcfce7" : "#fee2e2",
                          color: r.status === "P" ? "#166534" : "#991b1b",
                        }}
                      >
                        {r.status === "P" ? "Présent" : "Absent"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

/* ================= STYLES ================= */

const statsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(3,1fr)",
  gap: 16,
};

const statCard = {
  background: "white",
  borderRadius: 14,
  padding: 18,
  border: "1px solid #e5e7eb",
  display: "flex",
  flexDirection: "column",
  gap: 6,
};

const statLabel = {
  fontSize: 12,
  color: "#64748b",
  fontWeight: 800,
};

const statValue = {
  fontSize: 24,
  fontWeight: 900,
  color: "#0f172a",
};

const toolbarCard = {
  background: "white",
  border: "1px solid #e5e7eb",
  borderRadius: 14,
  padding: 16,
  display: "flex",
  justifyContent: "space-between",
  gap: 16,
  flexWrap: "wrap",
  alignItems: "end",
};

const toolbarLeft = {
  display: "flex",
  gap: 16,
  flexWrap: "wrap",
  alignItems: "end",
};

const toolbarRight = {
  display: "flex",
  gap: 12,
  flexWrap: "wrap",
  alignItems: "center",
};

const fieldBlock = {
  display: "grid",
  gap: 6,
};

const fieldBlockSearch = {
  display: "grid",
  gap: 6,
  minWidth: 280,
};

const fieldLabel = {
  fontSize: 12,
  fontWeight: 800,
  color: "#475569",
  textTransform: "uppercase",
  letterSpacing: 0.3,
};

const dateInput = {
  border: "1px solid #dbe3ee",
  borderRadius: 10,
  padding: "10px 12px",
  fontWeight: 700,
};

const searchInput = {
  border: "1px solid #dbe3ee",
  borderRadius: 10,
  padding: "10px 12px",
  fontWeight: 700,
  minWidth: 280,
};

const refreshText = {
  fontSize: 13,
  color: "#64748b",
  fontWeight: 700,
};

const refreshBtn = {
  border: "none",
  background: "#0054A6",
  color: "white",
  padding: "10px 16px",
  borderRadius: 10,
  fontWeight: 800,
  cursor: "pointer",
};

const errorBox = {
  padding: 12,
  borderRadius: 12,
  background: "#fff1f2",
  color: "#be123c",
  border: "1px solid #fecaca",
  fontWeight: 800,
};

const tableCard = {
  overflow: "auto",
  background: "white",
  borderRadius: 16,
  border: "1px solid #e5e7eb",
};

const table = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: 720,
};

const th = {
  textAlign: "left",
  padding: 12,
  background: "#f8fafc",
  color: "#64748b",
  fontWeight: 900,
  fontSize: 12,
  borderBottom: "1px solid #e5e7eb",
};

const td = {
  padding: 12,
  borderBottom: "1px solid #f1f5f9",
  fontWeight: 700,
  color: "#0f172a",
};

const loadingRow = {
  padding: 20,
  textAlign: "center",
  color: "#64748b",
  fontWeight: 800,
};

const emptyRow = {
  padding: 20,
  textAlign: "center",
  color: "#94a3b8",
  fontWeight: 700,
};

const statusBadge = {
  padding: "5px 12px",
  borderRadius: 999,
  fontWeight: 900,
  fontSize: 12,
};