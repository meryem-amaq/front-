// src/pages/user/UserDashboard.jsx
import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  Search,
  Bell,
  Sun,
  Moon,
  CalendarDays,
  ClipboardList,
  Ticket,
  Clock3,
  RefreshCcw,
  BarChart3,
  Activity,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  LayoutDashboard,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function UserDashboard() {
  const navigate = useNavigate();

  const [counts, setCounts] = useState({
    planning: 0,
    reservations: 0,
    tickets: 0,
    attendances: 0,
  });

  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [syncSpin, setSyncSpin] = useState(false);

  const [tickets, setTickets] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [planningData, setPlanningData] = useState([]);

  const [isDark, setIsDark] = useState(false);

  const theme = useMemo(
    () => ({
      page: isDark ? "#0b1220" : "#f3f5f9",
      topbar: isDark ? "#111827" : "#ffffff",
      card: isDark ? "#151e2d" : "#ffffff",
      cardSoft: isDark ? "#1b2638" : "#f8fafc",
      cardHover: isDark ? "#202c40" : "#f1f5f9",
      border: isDark ? "#253248" : "#e5e7eb",
      title: isDark ? "#f8fafc" : "#111827",
      text: isDark ? "#94a3b8" : "#6b7280",
      muted: isDark ? "#64748b" : "#9ca3af",
      shadow: isDark
        ? "0 12px 28px rgba(0,0,0,.32)"
        : "0 12px 28px rgba(15,23,42,.06)",
      blue: "#3b82f6",
      indigo: "#6366f1",
      yellow: "#fbbf24",
      green: "#22c55e",
      red: "#ef4444",
      purple: "#8b5cf6",
      orange: "#f59e0b",
      cyan: "#06b6d4",
    }),
    [isDark]
  );

  const safeArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.machines)) return data.machines;
    return [];
  };

  const normalize = (s) => String(s || "").toLowerCase().trim();

  const formatLastSync = (d) => {
    if (!d) return "—";
    return d.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatTime = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return "";
    return dt.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setErr("");
      setMsg("");
    }

    try {
      const [planningRes, reservationsRes, ticketsRes, attendancesRes, invitationsRes, historyRes] =
        await Promise.all([
          api.get("/planning").catch(() => ({ data: [] })),
          api.get("/reservations").catch(() => ({ data: [] })),
          api.get("/tickets").catch(() => ({ data: [] })),
          api.get("/attendance").catch(() => ({ data: [] })),
          api.get("/formations/my-invitations").catch(() => ({ data: [] })),
          api.get("/formations/my-history").catch(() => ({ data: [] })),
        ]);

      const planning = safeArray(planningRes.data);
      const reservationsList = safeArray(reservationsRes.data);
      const ticketsList = safeArray(ticketsRes.data);
      const attendancesList = safeArray(attendancesRes.data);
      const invitationsList = safeArray(invitationsRes.data);
      const historyList = safeArray(historyRes.data);

      setPlanningData(planning);
      setReservations(reservationsList);
      setTickets(ticketsList);
      setAttendances(attendancesList);

      // Calculate upcoming/pending formations count (planifications)
      const now = new Date();
      const pendingInvitationsCount = invitationsList.length;
      const upcomingFormationsCount = historyList.filter(h => 
        h.invitation_status === "accepted" && 
        (h.formation?.status === "postponed" || (h.formation?.status === "active" && new Date(h.formation?.scheduled_at) >= now))
      ).length;

      const totalFormationsPlanning = pendingInvitationsCount + upcomingFormationsCount;

      setCounts({
        planning: totalFormationsPlanning,
        reservations: reservationsList.length,
        tickets: ticketsList.length,
        attendances: attendancesList.length,
      });

      setLastSync(new Date());
      if (!silent) setMsg("Dashboard mis à jour");
    } catch (e) {
      if (!silent) {
        setErr(e?.response?.data?.message || "Erreur chargement dashboard");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        setSyncSpin(true);
        loadDashboard({ silent: true }).finally(() => {
          setTimeout(() => setSyncSpin(false), 500);
        });
      }
    }, 15000);

    const onFocus = () => {
      setSyncSpin(true);
      loadDashboard({ silent: true }).finally(() => {
        setTimeout(() => setSyncSpin(false), 500);
      });
    };

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadDashboard]);

  const ticketStats = useMemo(() => {
    const open = tickets.filter((t) => {
      const s = normalize(t.status);
      return s === "open" || s === "ouvert";
    }).length;

    const pending = tickets.filter((t) => {
      const s = normalize(t.status);
      return (
        s === "pending" ||
        s === "en_cours" ||
        s === "en cours" ||
        s === "in_progress"
      );
    }).length;

    const closed = tickets.filter((t) => {
      const s = normalize(t.status);
      return s === "closed" || s === "fermé" || s === "ferme";
    }).length;

    return { open, pending, closed };
  }, [tickets]);

  const attendanceStats = useMemo(() => {
    const present = attendances.filter(
      (a) => normalize(a.status) === "present"
    ).length;
    const absent = attendances.filter(
      (a) => normalize(a.status) === "absent"
    ).length;
    const total = attendances.length;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;

    return { present, absent, total, rate };
  }, [attendances]);

  const upcomingReservations = useMemo(() => {
    return reservations.filter((r) => {
      const d = new Date(r.start_at || r.date);
      return !Number.isNaN(d.getTime()) && d > new Date();
    }).length;
  }, [reservations]);

  const reservationsWeek = useMemo(() => {
    const labels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
    const data = labels.map((name) => ({
      name,
      reservations: 0,
    }));

    reservations.forEach((r) => {
      const d = new Date(r.created_at || r.start_at || r.date);
      if (Number.isNaN(d.getTime())) return;
      const day = d.getDay();
      const index = day === 0 ? 6 : day - 1;
      if (data[index]) data[index].reservations += 1;
    });

    return data;
  }, [reservations]);

  const ticketsDonut = useMemo(() => {
    return [
      { name: "Ouverts", value: ticketStats.open, color: theme.yellow },
      { name: "En cours", value: ticketStats.pending, color: theme.indigo },
      { name: "Fermés", value: ticketStats.closed, color: theme.blue },
    ];
  }, [ticketStats, theme]);

  const attendanceDonut = useMemo(() => {
    return [
      { name: "Présent", value: attendanceStats.present, color: theme.green },
      { name: "Absent", value: attendanceStats.absent, color: theme.red },
    ];
  }, [attendanceStats, theme]);

  const recentReservations = useMemo(() => {
    return [...reservations]
      .sort((a, b) => {
        const da = new Date(a.created_at || a.start_at || a.date || 0).getTime();
        const db = new Date(b.created_at || b.start_at || b.date || 0).getTime();
        return db - da;
      })
      .slice(0, 5);
  }, [reservations]);

  const topKpis = useMemo(
    () => [
      {
        title: "Formations",
        value: counts.planning,
        delta: "Ateliers planifiés",
        icon: CalendarDays,
        color: theme.blue,
        path: "/user/formations",
      },
      {
        title: "Réservations",
        value: counts.reservations,
        delta: "Total global",
        icon: ClipboardList,
        color: theme.indigo,
        path: "/user/reservations",
      },
      {
        title: "Tickets",
        value: counts.tickets,
        delta: "Support",
        icon: Ticket,
        color: theme.yellow,
        path: "/user/tickets",
      },
      {
        title: "Présences",
        value: counts.attendances,
        delta: "Historique",
        icon: Clock3,
        color: theme.green,
        path: "/user/attendances",
      },
    ],
    [counts, theme]
  );

  const miniKpis = useMemo(
    () => [
      {
        label: "Réservations à venir",
        value: upcomingReservations,
        icon: BarChart3,
        color: theme.blue,
      },
      {
        label: "Tickets actifs",
        value: ticketStats.open + ticketStats.pending,
        icon: AlertTriangle,
        color: theme.orange,
      },
      {
        label: "Taux de présence",
        value: `${attendanceStats.rate}%`,
        icon: ShieldCheck,
        color: theme.green,
      },
      {
        label: "Tickets fermés",
        value: ticketStats.closed,
        icon: CheckCircle2,
        color: theme.purple,
      },
    ],
    [upcomingReservations, ticketStats, attendanceStats, theme]
  );

  const styles = {
    page: {
      background: theme.page,
      minHeight: "100%",
      padding: 6,
    },

    wrapper: {
      display: "grid",
      gap: 16,
    },

    topbar: {
      background: theme.topbar,
      border: `1px solid ${theme.border}`,
      borderRadius: 24,
      boxShadow: theme.shadow,
      padding: "14px 18px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 16,
      flexWrap: "wrap",
    },

    topbarLeft: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      minWidth: 0,
      flexWrap: "wrap",
    },

    brandBox: {
      width: 44,
      height: 44,
      borderRadius: 14,
      background: isDark ? "#1b2638" : "#eef2ff",
      border: `1px solid ${theme.border}`,
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
    },

    topbarTitleWrap: {
      minWidth: 0,
    },

    topbarTitle: {
      margin: 0,
      color: theme.title,
      fontSize: 20,
      fontWeight: 800,
      letterSpacing: "-0.03em",
    },

    topbarSub: {
      margin: "2px 0 0 0",
      color: theme.text,
      fontSize: 13,
      fontWeight: 500,
    },

    topbarRight: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      flexWrap: "wrap",
    },

    searchBox: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: theme.cardSoft,
      border: `1px solid ${theme.border}`,
      borderRadius: 14,
      padding: "10px 12px",
      minWidth: 250,
    },

    searchInput: {
      border: "none",
      outline: "none",
      background: "transparent",
      color: theme.title,
      width: "100%",
      fontSize: 13,
    },

    iconBtn: {
      width: 42,
      height: 42,
      borderRadius: 14,
      border: `1px solid ${theme.border}`,
      background: theme.cardSoft,
      color: theme.title,
      display: "grid",
      placeItems: "center",
      cursor: "pointer",
      transition: "all .18s ease",
    },

    syncBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 14px",
      borderRadius: 14,
      background: theme.cardSoft,
      border: `1px solid ${theme.border}`,
      color: theme.text,
      fontSize: 13,
      fontWeight: 700,
    },

    hero: {
      background: theme.card,
      border: `1px solid ${theme.border}`,
      borderRadius: 24,
      boxShadow: theme.shadow,
      padding: 18,
    },

    heroTitle: {
      margin: 0,
      color: theme.title,
      fontSize: 24,
      fontWeight: 800,
      letterSpacing: "-0.03em",
    },

    heroSub: {
      margin: "6px 0 0 0",
      color: theme.text,
      fontSize: 14,
      fontWeight: 500,
    },

    topGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      gap: 14,
    },

    topCard: {
      background: theme.card,
      border: `1px solid ${theme.border}`,
      borderRadius: 22,
      boxShadow: theme.shadow,
      padding: 18,
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 14,
      cursor: "pointer",
      transition: "all .18s ease",
      minHeight: 112,
    },

    topCardLeft: {
      display: "grid",
      gap: 8,
    },

    kpiTitle: {
      color: theme.text,
      fontSize: 13,
      fontWeight: 700,
    },

    kpiValue: {
      color: theme.title,
      fontSize: 30,
      lineHeight: 1,
      fontWeight: 900,
      letterSpacing: "-0.03em",
    },

    kpiDelta: {
      color: theme.muted,
      fontSize: 12,
      fontWeight: 700,
    },

    iconWrap: (color) => ({
      width: 48,
      height: 48,
      borderRadius: 16,
      background: `${color}18`,
      border: `1px solid ${color}22`,
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
    }),

    mainGrid: {
      display: "grid",
      gridTemplateColumns: "1.35fr 1fr",
      gap: 16,
    },

    panel: {
      background: theme.card,
      border: `1px solid ${theme.border}`,
      borderRadius: 24,
      boxShadow: theme.shadow,
      padding: 18,
    },

    panelHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 14,
      flexWrap: "wrap",
    },

    panelTitle: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      color: theme.title,
      fontSize: 17,
      fontWeight: 800,
    },

    panelSub: {
      marginTop: 4,
      color: theme.text,
      fontSize: 13,
      fontWeight: 500,
    },

    chartBox: {
      height: 280,
      background: theme.cardSoft,
      border: `1px solid ${theme.border}`,
      borderRadius: 20,
      padding: 12,
    },

    miniGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      gap: 12,
      marginTop: 14,
    },

    miniCard: {
      background: theme.cardSoft,
      border: `1px solid ${theme.border}`,
      borderRadius: 18,
      padding: 14,
      display: "grid",
      gap: 10,
    },

    miniTop: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },

    miniLabel: {
      color: theme.text,
      fontSize: 12,
      fontWeight: 700,
    },

    miniValue: {
      color: theme.title,
      fontSize: 24,
      fontWeight: 800,
      lineHeight: 1,
    },

    rightCol: {
      display: "grid",
      gap: 16,
    },

    donutGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 16,
    },

    donutCard: {
      background: theme.cardSoft,
      border: `1px solid ${theme.border}`,
      borderRadius: 20,
      padding: 14,
    },

    donutTitle: {
      color: theme.title,
      fontSize: 14,
      fontWeight: 800,
      marginBottom: 10,
    },

    donutWrap: {
      height: 180,
    },

    legend: {
      display: "grid",
      gap: 8,
      marginTop: 8,
    },

    legendRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      color: theme.text,
      fontSize: 12,
      fontWeight: 700,
    },

    legendLeft: {
      display: "flex",
      alignItems: "center",
      gap: 8,
    },

    dot: (color) => ({
      width: 10,
      height: 10,
      borderRadius: 999,
      background: color,
      flexShrink: 0,
    }),

    tableCard: {
      background: theme.card,
      border: `1px solid ${theme.border}`,
      borderRadius: 24,
      boxShadow: theme.shadow,
      padding: 18,
    },

    tableHead: {
      display: "grid",
      gridTemplateColumns: "1.4fr 1fr 0.9fr",
      gap: 10,
      paddingBottom: 12,
      borderBottom: `1px solid ${theme.border}`,
      color: theme.muted,
      fontSize: 12,
      fontWeight: 800,
      textTransform: "uppercase",
      letterSpacing: ".04em",
    },

    tableRow: {
      display: "grid",
      gridTemplateColumns: "1.4fr 1fr 0.9fr",
      gap: 10,
      alignItems: "center",
      padding: "14px 0",
      borderBottom: `1px solid ${theme.border}`,
    },

    machine: {
      color: theme.title,
      fontSize: 14,
      fontWeight: 800,
    },

    smallText: {
      color: theme.text,
      fontSize: 12,
      fontWeight: 600,
    },

    badge: (bg, color) => ({
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "7px 10px",
      borderRadius: 999,
      background: bg,
      color,
      fontSize: 11,
      fontWeight: 800,
      width: "fit-content",
    }),

    alertCard: {
      background: theme.card,
      border: `1px solid ${theme.border}`,
      borderRadius: 24,
      boxShadow: theme.shadow,
      padding: 18,
    },

    alertsList: {
      display: "grid",
      gap: 12,
      marginTop: 14,
    },

    alertBox: (bg, border) => ({
      background: bg,
      border: `1px solid ${border}`,
      borderRadius: 18,
      padding: 14,
    }),

    actionRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: 10,
      marginTop: 14,
    },

    btn: {
      border: `1px solid ${theme.border}`,
      background: theme.cardSoft,
      color: theme.title,
      borderRadius: 14,
      padding: "11px 14px",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 13,
      transition: "all .18s ease",
    },

    linkAction: {
      marginTop: 16,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      color: theme.blue,
      fontSize: 13,
      fontWeight: 800,
      cursor: "pointer",
    },

    success: {
      background: isDark ? "#052e1a" : "#ecfdf5",
      border: `1px solid ${isDark ? "#14532d" : "#bbf7d0"}`,
      color: isDark ? "#86efac" : "#166534",
      padding: 13,
      borderRadius: 16,
      fontWeight: 700,
    },

    error: {
      background: isDark ? "#3b0a1a" : "#fff1f2",
      border: `1px solid ${isDark ? "#6e112d" : "#fecdd3"}`,
      color: isDark ? "#fda4af" : "#be123c",
      padding: 13,
      borderRadius: 16,
      fontWeight: 700,
    },
  };

  return (
    <UserLayout>
      <style>
        {`
          @keyframes spinSoft {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @media (max-width: 1280px) {
            .dash-top-grid,
            .dash-mini-grid,
            .dash-donut-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .dash-main-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 900px) {
            .dash-top-grid,
            .dash-mini-grid,
            .dash-donut-grid {
              grid-template-columns: 1fr;
            }

            .dash-table-head,
            .dash-table-row {
              grid-template-columns: 1fr;
            }

            .dash-search {
              min-width: 100% !important;
            }
          }
        `}
      </style>

      <div style={styles.page}>
        <div style={styles.wrapper}>
          <div style={styles.topbar}>
            <div style={styles.topbarLeft}>
              <div style={styles.brandBox}>
                <LayoutDashboard size={20} color={theme.indigo} />
              </div>

              <div style={styles.topbarTitleWrap}>
                <h1 style={styles.topbarTitle}>Tableau de bord</h1>
                <p style={styles.topbarSub}>
                  Vue d’ensemble de votre activité FabLab
                </p>
              </div>
            </div>

            <div style={styles.topbarRight}>
              <div className="dash-search" style={styles.searchBox}>
                <Search size={16} color={theme.text} />
                <input
                  style={styles.searchInput}
                  placeholder="Rechercher..."
                  readOnly
                />
              </div>

              <button
                style={styles.iconBtn}
                onClick={() => setIsDark((v) => !v)}
                title="Changer le thème"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <button style={styles.iconBtn} title="Notifications">
                <Bell size={18} />
              </button>

              <div style={styles.syncBadge}>
                <RefreshCcw
                  size={15}
                  style={{ animation: syncSpin ? "spinSoft .8s linear" : "none" }}
                />
                Sync : {formatLastSync(lastSync)}
              </div>
            </div>
          </div>

          <div style={styles.hero}>
            <h2 style={styles.heroTitle}>Bonjour </h2>
            <p style={styles.heroSub}>
              Retrouvez vos indicateurs, vos réservations, vos tickets et vos
              présences dans une interface moderne en français.
            </p>
          </div>

          {err ? <div style={styles.error}>{err}</div> : null}
          {msg && !loading ? <div style={styles.success}>{msg}</div> : null}

          <div className="dash-top-grid" style={styles.topGrid}>
            {topKpis.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  style={styles.topCard}
                  onClick={() => navigate(item.path)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.background = theme.cardHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.background = theme.card;
                  }}
                >
                  <div style={styles.topCardLeft}>
                    <div style={styles.kpiTitle}>{item.title}</div>
                    <div style={styles.kpiValue}>{item.value}</div>
                    <div style={styles.kpiDelta}>{item.delta}</div>
                  </div>

                  <div style={styles.iconWrap(item.color)}>
                    <Icon size={22} color={item.color} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dash-main-grid" style={styles.mainGrid}>
            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <div style={styles.panelTitle}>
                    <BarChart3 size={18} />
                    Réservations de la semaine
                  </div>
                  <div style={styles.panelSub}>
                    Répartition hebdomadaire de vos réservations
                  </div>
                </div>
              </div>

              <div style={styles.chartBox}>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={reservationsWeek} barCategoryGap={24}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={theme.border}
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: theme.text, fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: theme.text, fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(59,130,246,0.08)" }}
                      contentStyle={{
                        borderRadius: 12,
                        border: `1px solid ${theme.border}`,
                        background: theme.card,
                      }}
                    />
                    <Bar
                      dataKey="reservations"
                      radius={[10, 10, 4, 4]}
                      fill={theme.blue}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="dash-mini-grid" style={styles.miniGrid}>
                {miniKpis.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} style={styles.miniCard}>
                      <div style={styles.miniTop}>
                        <div style={styles.miniLabel}>{item.label}</div>
                        <Icon size={16} color={item.color} />
                      </div>
                      <div style={styles.miniValue}>{item.value}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="dash-donut-grid" style={styles.donutGrid}>
              <div style={styles.donutCard}>
                <div style={styles.donutTitle}>État des tickets</div>

                <div style={styles.donutWrap}>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie
                        data={ticketsDonut}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {ticketsDonut.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={styles.legend}>
                  {ticketsDonut.map((item) => (
                    <div key={item.name} style={styles.legendRow}>
                      <div style={styles.legendLeft}>
                        <span style={styles.dot(item.color)} />
                        <span>{item.name}</span>
                      </div>
                      <span>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.donutCard}>
                <div style={styles.donutTitle}>État des présences</div>

                <div style={styles.donutWrap}>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie
                        data={attendanceDonut}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {attendanceDonut.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={styles.legend}>
                  {attendanceDonut.map((item) => (
                    <div key={item.name} style={styles.legendRow}>
                      <div style={styles.legendLeft}>
                        <span style={styles.dot(item.color)} />
                        <span>{item.name}</span>
                      </div>
                      <span>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="dash-main-grid" style={styles.mainGrid}>
            <div style={styles.tableCard}>
              <div style={styles.panelHeader}>
                <div>
                  <div style={styles.panelTitle}>
                    <Activity size={18} />
                    Dernières réservations
                  </div>
                  <div style={styles.panelSub}>
                    Liste compacte des réservations récentes
                  </div>
                </div>
              </div>

              <div className="dash-table-head" style={styles.tableHead}>
                <div>Machine</div>
                <div>Date</div>
                <div>Statut</div>
              </div>

              {recentReservations.length === 0 ? (
                <div style={{ paddingTop: 16, color: theme.text, fontWeight: 600 }}>
                  Aucune réservation récente
                </div>
              ) : (
                recentReservations.map((item, index) => {
                  const machineName =
                    item.machine?.name || item.machine || "Machine";
                  const dateValue = item.start_at || item.date || item.created_at;

                  return (
                    <div
                      key={item.id || index}
                      className="dash-table-row"
                      style={{
                        ...styles.tableRow,
                        borderBottom:
                          index === recentReservations.length - 1
                            ? "none"
                            : styles.tableRow.borderBottom,
                      }}
                    >
                      <div>
                        <div style={styles.machine}>{machineName}</div>
                        <div style={styles.smallText}>
                          {item.user?.email || "Moi"}
                        </div>
                      </div>

                      <div style={styles.smallText}>{formatTime(dateValue)}</div>

                      <div>
                        <span
                          style={styles.badge(
                            isDark ? "#0f1d36" : "#eff6ff",
                            isDark ? "#93c5fd" : "#2563eb"
                          )}
                        >
                          Réservation
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div style={styles.rightCol}>
              <div style={styles.alertCard}>
                <div style={styles.panelTitle}>
                  <AlertTriangle size={18} />
                  Alertes & raccourcis
                </div>
                <div style={styles.panelSub}>
                  Vos priorités et accès rapides
                </div>

                <div style={styles.alertsList}>
                  <div
                    style={styles.alertBox(
                      isDark ? "#2a1e0a" : "#fff7ed",
                      isDark ? "#5b3b08" : "#fed7aa"
                    )}
                  >
                    <div style={{ color: theme.title, fontWeight: 800 }}>
                      Tickets actifs
                    </div>
                    <div style={{ color: theme.text, fontSize: 13, marginTop: 6 }}>
                      {ticketStats.open + ticketStats.pending} ticket(s) ouverts
                      ou en cours
                    </div>
                  </div>

                  <div
                    style={styles.alertBox(
                      isDark ? "#052e1a" : "#ecfdf5",
                      isDark ? "#14532d" : "#bbf7d0"
                    )}
                  >
                    <div style={{ color: theme.title, fontWeight: 800 }}>
                      Taux de présence
                    </div>
                    <div style={{ color: theme.text, fontSize: 13, marginTop: 6 }}>
                      {attendanceStats.rate}% de présence enregistrée
                    </div>
                  </div>

                  <div
                    style={styles.alertBox(
                      isDark ? "#0f1d36" : "#eff6ff",
                      isDark ? "#1d3b6d" : "#bfdbfe"
                    )}
                  >
                    <div style={{ color: theme.title, fontWeight: 800 }}>
                      Réservations à venir
                    </div>
                    <div style={{ color: theme.text, fontSize: 13, marginTop: 6 }}>
                      {upcomingReservations} réservation(s) programmée(s)
                    </div>
                  </div>
                </div>

                <div style={styles.actionRow}>
                  <button
                    style={styles.btn}
                    onClick={() => navigate("/user/reservations")}
                  >
                    Réservations
                  </button>
                  <button
                    style={styles.btn}
                    onClick={() => navigate("/user/tickets")}
                  >
                    Tickets
                  </button>
                  <button
                    style={styles.btn}
                    onClick={() => navigate("/user/planning")}
                  >
                    Disponibilité
                  </button>
                  <button
                    style={styles.btn}
                    onClick={() => navigate("/user/formations")}
                  >
                    Formations
                  </button>
                  <button
                    style={styles.btn}
                    onClick={() => navigate("/user/attendances")}
                  >
                    Présences
                  </button>
                </div>

                <div
                  style={styles.linkAction}
                  onClick={() => navigate("/user/tickets")}
                >
                  Ouvrir le support
                  <ArrowUpRight size={15} />
                </div>
              </div>

              <div style={styles.alertCard}>
                <div style={styles.panelTitle}>
                  <ShieldCheck size={18} />
                  Résumé présence
                </div>
                <div style={styles.panelSub}>
                  Vue rapide sur les statuts de présence
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
                  <div
                    style={styles.badge(
                      isDark ? "#052e1a" : "#ecfdf5",
                      isDark ? "#86efac" : "#166534"
                    )}
                  >
                    <CheckCircle2 size={14} style={{ marginRight: 6 }} />
                    Présent : {attendanceStats.present}
                  </div>

                  <div
                    style={styles.badge(
                      isDark ? "#3b0a1a" : "#fff1f2",
                      isDark ? "#fda4af" : "#be123c"
                    )}
                  >
                    <XCircle size={14} style={{ marginRight: 6 }} />
                    Absent : {attendanceStats.absent}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}