import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import { CalendarDays, LayoutGrid, Search, Clock, Wrench, CheckCircle2, XCircle } from "lucide-react";

export default function UserPlanning() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [view, setView] = useState("day");
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setMsg("");
    setErr("");
    setLoading(true);
    try {
      const res = await api.get("/planning", { params: { date, view } });
      setData(res.data);
      setMsg("✅ Planning chargé");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur planning");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, view]);

  // ✅ Grouper les réservations par machine_id (structure réelle du backend)
  const resaByMachine = useMemo(() => {
    const map = {};
    (data?.reservations || []).forEach((r) => {
      const mid = r.machine_id;
      if (!map[mid]) map[mid] = [];
      map[mid].push(r);
    });
    return map;
  }, [data]);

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
      gridTemplateColumns: "1fr 180px 1fr 160px",
      gap: 12,
      alignItems: "center",
      marginBottom: 14,
    },
    inputWrap: {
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
      opacity: loading ? 0.7 : 1,
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 16,
      marginTop: 12,
    },
    machineCard: {
      border: "1px solid #e8eef8",
      borderRadius: 14,
      padding: 14,
      background: "white",
    },
    machineTop: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 10,
    },
    machineNameRow: { display: "flex", alignItems: "center", gap: 10 },
    machineName: { fontWeight: 900, color: "#0f172a", fontSize: 16 },
    machineMeta: { color: "#64748b", fontWeight: 700, fontSize: 12, marginTop: 4 },
    pill: (active) => ({
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 10px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 900,
      whiteSpace: "nowrap",
      border: active ? "1px solid #bbf7d0" : "1px solid #fecaca",
      background: active ? "#ecfdf5" : "#fff1f2",
      color: active ? "#16a34a" : "#be123c",
    }),
    slots: { display: "grid", gap: 8, marginTop: 10 },
    slot: {
      border: "1px solid #eef2ff",
      borderRadius: 12,
      padding: "10px 12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      background: "#fbfdff",
    },
    slotLeft: { display: "flex", alignItems: "center", gap: 10 },
    slotTime: { fontWeight: 900, color: "#0f172a" },
    slotSub: { color: "#64748b", fontWeight: 700, fontSize: 12 },
    empty: {
      color: "#64748b",
      fontWeight: 700,
      padding: 12,
      border: "1px dashed #cbd5e1",
      borderRadius: 12,
      background: "#ffffff",
    },
  };

  const periodText = useMemo(() => {
    if (!data) return "";
    return `${date} 10:00 → 15:00`;
  }, [data, date]);

  const machines = data?.machines || [];

  const isMachineAvailable = (machineId) => {
    return !resaByMachine[machineId] || resaByMachine[machineId].length === 0;
  };

  const fmtTime = (str) => {
    if (!str) return "—";
    const d = new Date(str);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  return (
    <UserLayout title="Planning" subtitle="Consultez les créneaux disponibles par machine">
      {msg ? <div style={styles.alert("ok")}>{msg}</div> : null}
      {err ? <div style={styles.alert("err")}>{err}</div> : null}

      <div style={styles.card}>
        <div style={styles.cardTitle}>Filtres</div>
        <div style={styles.cardSub}>Modifiez la période d'affichage</div>

        <div style={styles.toolbar}>
          <div style={styles.inputWrap}>
            <CalendarDays size={16} color="#64748b" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={styles.input}
            />
          </div>

          <select value={view} onChange={(e) => setView(e.target.value)} style={styles.select}>
            <option value="day">Jour</option>
            <option value="week">Semaine</option>
          </select>

          <div style={styles.inputWrap}>
            <Search size={16} color="#64748b" />
            <input style={styles.input} value={periodText} readOnly placeholder="Période" />
          </div>

          <button style={styles.btn} onClick={load} disabled={loading}>
            <LayoutGrid size={16} /> {loading ? "..." : "Charger"}
          </button>
        </div>

        {!data ? (
          <div style={styles.empty}>Chargement…</div>
        ) : machines.length === 0 ? (
          <div style={styles.empty}>Aucune machine trouvée pour cette période.</div>
        ) : (
          <div style={styles.grid}>
            {machines.map((m) => {
              // ✅ Réservations groupées depuis data.reservations
              const reservations = resaByMachine[m.id] || [];
              const available = reservations.length === 0;

              return (
                <div key={m.id} style={styles.machineCard}>
                  <div style={styles.machineTop}>
                    <div>
                      <div style={styles.machineNameRow}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 12,
                            background: "#eef2ff",
                            display: "grid",
                            placeItems: "center",
                            border: "1px solid #e8eef8",
                          }}
                        >
                          <Wrench size={18} color="#2563eb" />
                        </div>
                        <div>
                          <div style={styles.machineName}>{m.name}</div>
                          <div style={styles.machineMeta}>ID machine: {m.id}</div>
                        </div>
                      </div>
                    </div>

                    <span style={styles.pill(available)}>
                      {available ? (
                        <><CheckCircle2 size={14} /> disponible</>
                      ) : (
                        <><XCircle size={14} /> indisponible</>
                      )}
                    </span>
                  </div>

                  {reservations.length === 0 ? (
                    <div style={styles.empty}>Aucune réservation sur cette période.</div>
                  ) : (
                    <div style={styles.slots}>
                      {reservations.map((r) => (
                        // ✅ key stable = r.id (vient du backend Laravel)
                        <div key={r.id} style={styles.slot}>
                          <div style={styles.slotLeft}>
                            <Clock size={16} color="#64748b" />
                            <div>
                              <div style={styles.slotTime}>
                                {fmtTime(r.start_at)} → {fmtTime(r.end_at)}
                              </div>
                              <div style={styles.slotSub}>
                                {r.user?.name || r.user?.email || `Utilisateur #${r.user_id}`}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  );
}