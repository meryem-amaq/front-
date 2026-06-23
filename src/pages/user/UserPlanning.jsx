import { useEffect, useMemo, useState, useCallback } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import { getUser } from "../../auth/auth";
import {
  CalendarDays,
  LayoutGrid,
  Search,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCcw,
  Sparkles,
  Activity,
} from "lucide-react";

export default function UserPlanning() {
  const currentUser = getUser();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [view, setView] = useState("day");
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setMsg("");
      setErr("");
      setLoading(true);
    }

    try {
      const res = await api.get("/planning", { params: { date, view } });
      setData(res.data);
      setLastRefresh(new Date());
      setMsg("Planning mis à jour");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur planning");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [date, view]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        load(true);
        setRefreshTick((v) => v + 1);
      }
    }, 15000);

    const onFocus = () => {
      load(true);
      setRefreshTick((v) => v + 1);
    };

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const resaByMachine = useMemo(() => {
    const map = {};
    (data?.reservations || []).forEach((r) => {
      const mid = r.machine_id;
      if (!map[mid]) map[mid] = [];
      map[mid].push(r);
    });
    return map;
  }, [data]);

  const machines = data?.machines || [];

  const stats = useMemo(() => {
    let available = 0;
    let unavailable = 0;
    let maintenance = 0;

    machines.forEach((m) => {
      const reservations = resaByMachine[m.id] || [];
      const maintenanceInProgress = m.is_active === false && !m.is_maintenance_scheduled;

      if (maintenanceInProgress) {
        maintenance += 1;
      } else if (reservations.length === 0) {
        available += 1;
      } else {
        unavailable += 1;
      }
    });

    return {
      total: machines.length,
      available,
      unavailable,
      maintenance,
    };
  }, [machines, resaByMachine]);

  const periodText = useMemo(() => {
    const start = data?.meta?.start_at;
    const end = data?.meta?.end_at;
    if (!start || !end) return `${date} 10:00 → 15:00`;
    return `${start} → ${end}`;
  }, [data, date]);

  const fmtTime = (str) => {
    if (!str) return "—";
    const d = new Date(str);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const fmtDate = (str) => {
    if (!str) return "—";
    const d = new Date(str);
    return d.toLocaleString("fr-FR", { hour12: false });
  };

  const fmtLastRefresh = (d) => {
    if (!d) return "—";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const styles = {
    pageWrap: {
      display: "grid",
      gap: 18,
    },

    alert: (variant) => ({
      marginBottom: 0,
      padding: 14,
      borderRadius: 16,
      border: variant === "ok" ? "1px solid #fde68a" : "1px solid #fecaca",
      background: variant === "ok" ? "linear-gradient(135deg, #fffbeb 0%, #fff7d6 100%)" : "#fff1f2",
      color: variant === "ok" ? "#92400e" : "#be123c",
      fontWeight: 800,
      animation: "fadeUp .35s ease",
    }),

    hero: {
      position: "relative",
      overflow: "hidden",
      borderRadius: 24,
      padding: 22,
      background: "linear-gradient(135deg, #ffffff 0%, #f8fbfd 100%)",
      border: "1px solid #e3edf4",
      boxShadow: "0 14px 30px rgba(15, 23, 42, 0.05)",
      animation: "fadeUp .45s ease",
    },

    heroGlow: {
      position: "absolute",
      top: -40,
      right: -30,
      width: 140,
      height: 140,
      borderRadius: "50%",
      background: "radial-gradient(circle, rgba(250,204,21,0.18) 0%, rgba(56,189,248,0.08) 45%, transparent 72%)",
      pointerEvents: "none",
    },

    heroTop: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 16,
      flexWrap: "wrap",
    },

    heroTitleWrap: {
      minWidth: 0,
    },

    heroTitleRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 6,
    },

    heroTitle: {
      fontSize: 28,
      fontWeight: 900,
      color: "#0f172a",
      margin: 0,
      letterSpacing: -0.4,
    },

    heroSub: {
      color: "#64748b",
      fontWeight: 600,
      fontSize: 14,
    },

    refreshBadge: {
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

    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      gap: 14,
      marginTop: 18,
    },

    statCard: {
      background: "rgba(255,255,255,0.78)",
      border: "1px solid #e3edf4",
      borderRadius: 18,
      padding: 16,
      boxShadow: "0 8px 18px rgba(15,23,42,0.04)",
      animation: "fadeUp .5s ease",
    },

    statTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },

    statLabel: {
      color: "#64748b",
      fontWeight: 700,
      fontSize: 13,
    },

    statValue: {
      fontSize: 26,
      fontWeight: 900,
      color: "#0f172a",
      lineHeight: 1,
    },

    filtersCard: {
      background: "white",
      borderRadius: 22,
      border: "1px solid #e3edf4",
      padding: 20,
      boxShadow: "0 12px 24px rgba(15,23,42,0.04)",
      animation: "fadeUp .5s ease",
    },

    cardTitle: {
      fontSize: 22,
      fontWeight: 900,
      color: "#0f172a",
      marginBottom: 4,
    },

    cardSub: {
      color: "#64748b",
      fontWeight: 600,
      marginBottom: 16,
      fontSize: 14,
    },

    toolbar: {
      display: "grid",
      gridTemplateColumns: "1.1fr 180px 1fr 170px",
      gap: 12,
      alignItems: "center",
    },

    inputWrap: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      border: "1px solid #dbe5ec",
      borderRadius: 14,
      padding: "12px 14px",
      background: "#fbfdff",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
    },

    input: {
      border: "none",
      outline: "none",
      width: "100%",
      fontWeight: 700,
      color: "#0f172a",
      background: "transparent",
      fontSize: 14,
    },

    select: {
      border: "1px solid #dbe5ec",
      borderRadius: 14,
      padding: "12px 14px",
      outline: "none",
      fontWeight: 800,
      background: "#fbfdff",
      color: "#0f172a",
      fontSize: 14,
    },

    btn: {
      border: "1px solid #f8df84",
      background: "linear-gradient(135deg, #fff8db 0%, #fff1b8 100%)",
      padding: "12px 14px",
      borderRadius: 14,
      cursor: "pointer",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      whiteSpace: "nowrap",
      color: "#8a5a00",
      boxShadow: "0 8px 18px rgba(250,204,21,0.12)",
      opacity: loading ? 0.7 : 1,
      transition: "transform .16s ease, box-shadow .16s ease",
    },

    machinesCard: {
      background: "white",
      borderRadius: 22,
      border: "1px solid #e3edf4",
      padding: 20,
      boxShadow: "0 12px 24px rgba(15,23,42,0.04)",
      animation: "fadeUp .55s ease",
    },

    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: 16,
      marginTop: 14,
    },

    machineCard: {
      border: "1px solid #e6eef5",
      borderRadius: 18,
      padding: 16,
      background: "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
      boxShadow: "0 10px 22px rgba(15,23,42,0.03)",
      transition: "transform .18s ease, box-shadow .18s ease",
      animation: "fadeUp .45s ease",
    },

    machineTop: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 12,
    },

    machineNameRow: {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
    },

    machineIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      background: "linear-gradient(135deg, #fff8db 0%, #eef8fd 100%)",
      display: "grid",
      placeItems: "center",
      border: "1px solid #e8eef8",
      flexShrink: 0,
    },

    machineName: {
      fontWeight: 900,
      color: "#0f172a",
      fontSize: 16,
      marginBottom: 4,
    },

    machineMeta: {
      color: "#64748b",
      fontWeight: 700,
      fontSize: 12,
    },

    maintenanceText: {
      color: "#b45309",
      fontWeight: 700,
      fontSize: 12,
      marginTop: 6,
      lineHeight: 1.4,
    },

    pillBase: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "7px 11px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 900,
      whiteSpace: "nowrap",
      flexShrink: 0,
    },

    pillOk: {
      border: "1px solid #bbf7d0",
      background: "#ecfdf5",
      color: "#16a34a",
    },

    pillBad: {
      border: "1px solid #fecaca",
      background: "#fff1f2",
      color: "#be123c",
    },

    pillWarn: {
      border: "1px solid #fde68a",
      background: "#fffbeb",
      color: "#b45309",
    },

    slots: {
      display: "grid",
      gap: 10,
      marginTop: 10,
    },

    slot: {
      border: "1px solid #edf2f7",
      borderRadius: 14,
      padding: "12px 14px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      background: "#fbfdff",
      transition: "transform .15s ease, border-color .15s ease",
    },

    slotLeft: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      minWidth: 0,
    },

    slotTime: {
      fontWeight: 900,
      color: "#0f172a",
      marginBottom: 3,
    },

    slotSub: {
      color: "#64748b",
      fontWeight: 700,
      fontSize: 12,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      maxWidth: 240,
    },

    empty: {
      color: "#64748b",
      fontWeight: 700,
      padding: 14,
      border: "1px dashed #cbd5e1",
      borderRadius: 14,
      background: "#ffffff",
    },

    loaderBox: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      color: "#64748b",
      fontWeight: 700,
      padding: 12,
    },
  };

  return (
    <UserLayout
      title="Planning"
      subtitle="Consultez les créneaux disponibles et l’état des machines"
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

          @keyframes spinSoft {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @media (max-width: 1100px) {
            .planning-toolbar {
              grid-template-columns: 1fr 1fr;
            }

            .planning-stats {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .planning-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 700px) {
            .planning-toolbar,
            .planning-stats {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div style={styles.pageWrap}>
        {msg ? <div style={styles.alert("ok")}>{msg}</div> : null}
        {err ? <div style={styles.alert("err")}>{err}</div> : null}

        <div style={styles.hero}>
          <div style={styles.heroGlow} />

          <div style={styles.heroTop}>
            <div style={styles.heroTitleWrap}>
              <div style={styles.heroTitleRow}>
                <Sparkles size={22} color="#eab308" />
                <h2 style={styles.heroTitle}>Vue intelligente du planning</h2>
              </div>
              <div style={styles.heroSub}>
                Surveillez rapidement les machines disponibles, réservées ou en maintenance.
              </div>
            </div>

            <div style={styles.refreshBadge}>
              <RefreshCcw
                size={15}
                style={{
                  animation: refreshTick % 2 === 1 ? "spinSoft .8s linear" : "none",
                }}
              />
              Dernière mise à jour : {fmtLastRefresh(lastRefresh)}
            </div>
          </div>

          <div className="planning-stats" style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <span style={styles.statLabel}>Machines</span>
                <LayoutGrid size={18} color="#64748b" />
              </div>
              <div style={styles.statValue}>{stats.total}</div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <span style={styles.statLabel}>Disponibles</span>
                <CheckCircle2 size={18} color="#16a34a" />
              </div>
              <div style={styles.statValue}>{stats.available}</div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <span style={styles.statLabel}>Réservées</span>
                <XCircle size={18} color="#be123c" />
              </div>
              <div style={styles.statValue}>{stats.unavailable}</div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <span style={styles.statLabel}>Maintenance</span>
                <Activity size={18} color="#b45309" />
              </div>
              <div style={styles.statValue}>{stats.maintenance}</div>
            </div>
          </div>
        </div>

        <div style={styles.filtersCard}>
          <div style={styles.cardTitle}>Filtres</div>
          <div style={styles.cardSub}>Choisissez une date et une période d’affichage</div>

          <div className="planning-toolbar" style={styles.toolbar}>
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

            
          </div>
        </div>

        <div style={styles.machinesCard}>
          <div style={styles.cardTitle}>Machines</div>
          <div style={styles.cardSub}>
            Disponibilités et réservations pour la période sélectionnée
          </div>

          {!data && loading ? (
            <div style={styles.loaderBox}>
              <RefreshCcw size={16} style={{ animation: "spinSoft .8s linear infinite" }} />
              Chargement du planning...
            </div>
          ) : machines.length === 0 ? (
            <div style={styles.empty}>Aucune machine trouvée pour cette période.</div>
          ) : (
            <div className="planning-grid" style={styles.grid}>
              {machines.map((m) => {
                const reservations = resaByMachine[m.id] || [];
                const maintenanceInProgress = m.is_active === false && !m.is_maintenance_scheduled;
                const maintenanceScheduled = !!m.is_maintenance_scheduled;
                const available = !maintenanceInProgress && reservations.length === 0;

                let pill = null;
                if (maintenanceInProgress) {
                  pill = (
                    <span style={{ ...styles.pillBase, ...styles.pillWarn }}>
                      <AlertTriangle size={14} /> maintenance
                    </span>
                  );
                } else if (available) {
                  pill = (
                    <span style={{ ...styles.pillBase, ...styles.pillOk }}>
                      <CheckCircle2 size={14} /> disponible
                    </span>
                  );
                } else {
                  pill = (
                    <span style={{ ...styles.pillBase, ...styles.pillBad }}>
                      <XCircle size={14} /> indisponible
                    </span>
                  );
                }

                return (
                  <div
                    key={m.id}
                    style={styles.machineCard}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 16px 28px rgba(15,23,42,0.06)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 10px 22px rgba(15,23,42,0.03)";
                    }}
                  >
                    <div style={styles.machineTop}>
                      <div style={styles.machineNameRow}>
                        <div style={styles.machineIcon}>
                          <Wrench size={18} color="#d4a106" />
                        </div>

                        <div>
                          <div style={styles.machineName}>{m.name}</div>
                          <div style={styles.machineMeta}>ID machine : {m.id}</div>

                          {maintenanceScheduled && (
                            <div style={styles.maintenanceText}>
                              Maintenance programmée : {fmtDate(m.maintenance_from)}
                              {m.maintenance_until ? ` → ${fmtDate(m.maintenance_until)}` : ""}
                            </div>
                          )}

                          {maintenanceInProgress && (
                            <div style={styles.maintenanceText}>
                              Maintenance en cours depuis : {fmtDate(m.maintenance_from)}
                              {m.maintenance_until ? ` → ${fmtDate(m.maintenance_until)}` : ""}
                            </div>
                          )}
                        </div>
                      </div>

                      {pill}
                    </div>

                    {maintenanceInProgress ? (
                      <div style={styles.empty}>
                        Machine en maintenance — réservations indisponibles.
                      </div>
                    ) : reservations.length === 0 ? (
                      <div style={styles.empty}>Aucune réservation sur cette période.</div>
                    ) : (
                      <div style={styles.slots}>
                        {reservations.map((r) => {
                          const isMyReservation = Number(r.user_id) === Number(currentUser?.id);
                          const slotBg = isMyReservation ? "#ecfdf5" : "#f1f5f9";
                          const slotBorder = isMyReservation ? "#10b981" : "#e2e8f0";
                          const slotTextColor = isMyReservation ? "#047857" : "#475569";
                          const clockColor = isMyReservation ? "#059669" : "#64748b";
                          const displayLabel = isMyReservation 
                            ? "Ma réservation (Moi)" 
                            : "Occupé (Indisponible)";

                          return (
                            <div
                              key={r.id}
                              style={{
                                ...styles.slot,
                                background: slotBg,
                                borderColor: slotBorder,
                                color: slotTextColor,
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateX(2px)";
                                e.currentTarget.style.borderColor = isMyReservation ? "#059669" : "#cbd5e1";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateX(0)";
                                e.currentTarget.style.borderColor = slotBorder;
                              }}
                            >
                              <div style={styles.slotLeft}>
                                <Clock size={16} color={clockColor} />
                                <div>
                                  <div style={{ ...styles.slotTime, color: slotTextColor }}>
                                    {fmtTime(r.start_at)} → {fmtTime(r.end_at)}
                                  </div>
                                  <div style={{ ...styles.slotSub, color: isMyReservation ? "#065f46" : "#64748b", fontWeight: isMyReservation ? "800" : "600" }}>
                                    {displayLabel}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
}