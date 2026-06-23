// src/pages/user/UserAttendances.jsx
import { useEffect, useMemo, useState, useCallback } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  CalendarDays,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCcw,
  Sparkles,
  Activity,
  Award,
} from "lucide-react";

export default function UserAttendances() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [lastSync, setLastSync] = useState(null);
  const [syncSpin, setSyncSpin] = useState(false);

  const normalize = (s) => String(s || "").toLowerCase().trim();

  const formatDT = (v) => {
    if (!v) return "—";
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return String(v);
    return d.toLocaleString("fr-FR");
  };

  const formatShort = (v) => {
    if (!v) return "—";
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return String(v);
    return d.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatLastSync = (d) => {
    if (!d) return "—";
    return d.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const load = useCallback(async () => {
    const res = await api.get("/attendance");
    setItems(res.data || []);
    setLastSync(new Date());
  }, []);

  const loadAll = useCallback(async () => {
    setMsg("");
    setErr("");
    setLoading(true);
    try {
      await load();
      setMsg("Présences mises à jour");
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        setSyncSpin(true);
        load()
          .catch(() => {})
          .finally(() => {
            setTimeout(() => setSyncSpin(false), 500);
          });
      }
    }, 15000);

    const onFocus = () => {
      setSyncSpin(true);
      load()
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
  }, [load]);

  const statusPill = (statusRaw) => {
    const s = normalize(statusRaw);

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

    if (s === "present") {
      return {
        ...base,
        border: "1px solid #bbf7d0",
        background: "#ecfdf5",
        color: "#16a34a",
      };
    }

    if (s === "absent") {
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

    const today = new Date().toDateString();
    const todayCount = items.filter((a) => {
      if (!a.marked_at) return false;
      const d = new Date(a.marked_at);
      return !Number.isNaN(d.getTime()) && d.toDateString() === today;
    }).length;

    const rate = total > 0 ? Math.round((present / total) * 100) : 0;

    let regularityLabel = "À améliorer";
    let regularityColor = "#be123c";
    let regularityBg = "#fff1f2";
    let regularityBorder = "#fecaca";

    if (rate >= 90) {
      regularityLabel = "Excellent";
      regularityColor = "#166534";
      regularityBg = "#ecfdf5";
      regularityBorder = "#bbf7d0";
    } else if (rate >= 75) {
      regularityLabel = "Très bon";
      regularityColor = "#1d4ed8";
      regularityBg = "#eff6ff";
      regularityBorder = "#bfdbfe";
    } else if (rate >= 60) {
      regularityLabel = "Bon";
      regularityColor = "#8a5a00";
      regularityBg = "#fff8db";
      regularityBorder = "#fde68a";
    }

    return {
      total,
      present,
      absent,
      todayCount,
      rate,
      regularityLabel,
      regularityColor,
      regularityBg,
      regularityBorder,
    };
  }, [items]);

  const regularityPillStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 900,
    color: stats.regularityColor,
    background: stats.regularityBg,
    border: `1px solid ${stats.regularityBorder}`,
    whiteSpace: "nowrap",
  };

  const styles = {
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
      flexWrap: "wrap",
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

    statCard: {
      background: "white",
      border: "1px solid #e3edf4",
      borderRadius: 18,
      padding: 16,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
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
      fontWeight: 950,
      color: "#0f172a",
      lineHeight: 1,
      letterSpacing: -0.3,
    },

    statSub: {
      fontSize: 12,
      color: "#64748b",
      marginTop: 6,
      fontWeight: 700,
    },

    iconBox: (bg, fg) => ({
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
      fontSize: 22,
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
      gridTemplateColumns: "1fr 220px 160px",
      gap: 12,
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

    select: {
      border: "1px solid #dbe5ec",
      borderRadius: 14,
      padding: "11px 12px",
      outline: "none",
      fontWeight: 800,
      background: "#fbfdff",
      color: "#0f172a",
      width: "100%",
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
      justifyContent: "center",
      gap: 8,
      whiteSpace: "nowrap",
      transition: "all .16s ease",
      color: "#0f172a",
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
      minWidth: 980,
    },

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

    machineCell: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      minWidth: 280,
    },

    chip: {
      width: 40,
      height: 40,
      borderRadius: 14,
      background: "linear-gradient(135deg, #fff8db 0%, #eef8fd 100%)",
      border: "1px solid #e8eef8",
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
    },

    timeCell: {
      display: "grid",
      gap: 4,
    },

    timeTop: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      fontWeight: 900,
    },

    timeSub: {
      color: "#64748b",
      fontWeight: 700,
      fontSize: 12,
    },

    emptyRow: {
      padding: 28,
      textAlign: "center",
      color: "#64748b",
      fontWeight: 850,
    },
  };

  return (
    <UserLayout title="Mes présences" subtitle="Consultez l’historique de vos pointages">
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

          @media (max-width: 1200px) {
            .attendance-stats {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .attendance-toolbar {
              grid-template-columns: 1fr 1fr;
            }
          }

          @media (max-width: 700px) {
            .attendance-stats,
            .attendance-toolbar {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div style={styles.pageWrap}>
        <div style={styles.hero}>
          <div style={styles.heroGlow} />

          <div style={styles.heroTop}>
            <div style={styles.titleWrap}>
              <div style={styles.titleRow}>
                <Sparkles size={22} color="#eab308" />
                <h1 style={styles.title}>Mes présences</h1>
                <span style={regularityPillStyle}>
                  <Award size={15} />
                  Régularité : {stats.regularityLabel} ({stats.rate}%)
                </span>
              </div>
              <p style={styles.subtitle}>
                Consultez vos pointages, votre régularité et l’historique de présence.
              </p>
            </div>

            <div style={styles.syncBadge}>
              <RefreshCcw
                size={15}
                style={{
                  animation: syncSpin ? "spinSoft .8s linear" : "none",
                }}
              />
              Dernière synchronisation : {formatLastSync(lastSync)}
            </div>
          </div>
        </div>

        {msg ? <div style={styles.alert("ok")}>{msg}</div> : null}
        {err ? <div style={styles.alert("err")}>{err}</div> : null}

        <div className="attendance-stats" style={styles.stats}>
          <div
            style={styles.statCard}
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
              <div style={styles.statLabel}>Total</div>
              <div style={styles.statValue}>{stats.total}</div>
              <div style={styles.statSub}>pointages</div>
            </div>
            <div style={styles.iconBox("#eef2ff", "#64748b")}>
              <CalendarDays size={20} />
            </div>
          </div>

          <div
            style={styles.statCard}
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
              <div style={styles.statLabel}>Présent</div>
              <div style={styles.statValue}>{stats.present}</div>
              <div style={styles.statSub}>présences validées</div>
            </div>
            <div style={styles.iconBox("#ecfdf5", "#16a34a")}>
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div
            style={styles.statCard}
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
              <div style={styles.statLabel}>Absent</div>
              <div style={styles.statValue}>{stats.absent}</div>
              <div style={styles.statSub}>absences</div>
            </div>
            <div style={styles.iconBox("#fff1f2", "#be123c")}>
              <XCircle size={20} />
            </div>
          </div>

          <div
            style={styles.statCard}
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
              <div style={styles.statLabel}>Aujourd’hui</div>
              <div style={styles.statValue}>{stats.todayCount}</div>
              <div style={styles.statSub}>pointages du jour</div>
            </div>
            <div style={styles.iconBox("#fff8db", "#8a5a00")}>
              <Activity size={20} />
            </div>
          </div>

          <div
            style={styles.statCard}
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
              <div style={styles.statLabel}>Régularité</div>
              <div style={styles.statValue}>{stats.rate}%</div>
              <div style={styles.statSub}>{stats.regularityLabel}</div>
            </div>
            <div style={styles.iconBox(stats.regularityBg, stats.regularityColor)}>
              <Award size={20} />
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>Historique</div>
          <div style={styles.cardSub}>Recherchez et filtrez vos présences</div>

          <div className="attendance-toolbar" style={styles.toolbar}>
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

           
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Machine</th>
                  <th style={styles.th}>Pointage</th>
                  <th style={styles.th}>Statut</th>
                  <th style={styles.th}>Début</th>
                  <th style={styles.th}>Fin</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((a, index) => (
                  <tr
                    key={a.id}
                    style={{
                      ...styles.tr,
                      background: index % 2 === 0 ? "#ffffff" : "#fcfdff",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#fefefe";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = index % 2 === 0 ? "#ffffff" : "#fcfdff";
                    }}
                  >
                    <td style={styles.td}>
                      <div style={styles.machineCell}>
                        <div style={styles.chip}>
                          <AlertCircle size={18} color="#d4a106" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 900, color: "#0f172a" }}>
                            {a.reservation?.machine?.name || "—"}
                          </div>
                          <div style={{ color: "#64748b", fontWeight: 700, fontSize: 12, marginTop: 4 }}>
                            Réservation 
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.timeCell}>
                        <div style={styles.timeTop}>
                          <Clock size={16} color="#64748b" />
                          {formatDT(a.marked_at)}
                        </div>
                        <div style={styles.timeSub}>Pointage enregistré</div>
                      </div>
                    </td>

                    <td style={styles.td}>
                      <span style={statusPill(a.status)}>
                        {String(a.status || "—")}
                      </span>
                    </td>

                    <td style={styles.td}>{formatShort(a.reservation?.start_at)}</td>
                    <td style={styles.td}>{formatShort(a.reservation?.end_at)}</td>
                  </tr>
                ))}

                {filtered.length === 0 ? (
                  <tr>
                    <td style={styles.emptyRow} colSpan={5}>
                      Aucun pointage.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}