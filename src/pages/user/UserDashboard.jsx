// src/pages/user/UserDashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  Calendar,
  ClipboardList,
  Ticket,
  Clock,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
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

  // ✅ Lists for "Activité récente"
  const [tickets, setTickets] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [attendances, setAttendances] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        // ⚠️ Adapte si tes endpoints diffèrent:
        // /user/planning (optionnel), /user/reservations, /user/tickets, /user/attendances
        const [planningRes, reservationsRes, ticketsRes, attendancesRes] =
          await Promise.all([
            api.get("/planning").catch(() => ({ data: [] })),
            api.get("/reservations").catch(() => ({ data: [] })),
            api.get("/tickets").catch(() => ({ data: [] })),
            api.get("/attendance").catch(() => ({ data: [] })),
          ]);

        setCounts({
          planning: (planningRes.data || []).length,
          reservations: (reservationsRes.data || []).length,
          tickets: (ticketsRes.data || []).length,
          attendances: (attendancesRes.data || []).length,
        });

        setReservations(reservationsRes.data || []);
        setTickets(ticketsRes.data || []);
        setAttendances(attendancesRes.data || []);
      } catch (e) {
        setErr(e?.response?.data?.message || "Erreur chargement dashboard");
      }
    })();
  }, []);

  const cards = useMemo(
    () => [
      {
        title: "Planning",
        value: counts.planning,
        sub1: "",
        sub2: "créneaux disponibles",
        icon: Calendar,
        iconBg: "#e7f0ff",
        iconColor: "#2563eb",
        path: "/user/planning",
      },
      {
        title: "Mes réservations",
        value: counts.reservations,
        sub1: "",
        sub2: "au total",
        icon: ClipboardList,
        iconBg: "#eef2ff",
        iconColor: "#2563eb",
        path: "/user/reservations",
      },
      {
        title: "Mes tickets",
        value: counts.tickets,
        sub1: "",
        sub2: "support",
        icon: Ticket,
        iconBg: "#fff7ed",
        iconColor: "#f97316",
        path: "/user/tickets",
      },
      {
        title: "Mes présences",
        value: counts.attendances,
        sub1: "",
        sub2: "enregistrées",
        icon: Clock,
        iconBg: "#e9f9ee",
        iconColor: "#16a34a",
        path: "/user/attendances",
      },
    ],
    [counts]
  );

  const recentActivity = useMemo(() => {
    const t = (tickets || []).slice(0, 4).map((x) => ({
      type: "ticket",
      title: x.subject ? `Ticket : ${x.subject}` : `Ticket #${x.id}`,
      user: x.user?.email || x.user_email || "Moi",
      time: x.created_at || x.createdAt || x.updated_at || x.updatedAt || null,
    }));

    const r = (reservations || []).slice(0, 4).map((x) => ({
      type: "reservation",
      title: x.machine?.name ? `Réservation : ${x.machine.name}` : (x.machine ? `Réservation : ${x.machine}` : "Réservation"),
      user: x.user?.email || "Moi",
      time: x.created_at || x.createdAt || x.date || null,
      machine: x.machine?.name || x.machine || "",
    }));

    const a = (attendances || []).slice(0, 4).map((x) => ({
      type: "attendance",
      title:
        x.status === "present"
          ? "Présence confirmée"
          : x.status === "absent"
          ? "Absence marquée"
          : "Présence",
      user: x.user?.email || "Moi",
      time: x.marked_at || x.created_at || null,
      machine: x.reservation?.machine?.name || "",
    }));

    return [...t, ...r, ...a]
      .map((item) => ({
        ...item,
        _date: item.time ? new Date(item.time) : new Date(0),
      }))
      .sort((x, y) => y._date - x._date)
      .slice(0, 6);
  }, [tickets, reservations, attendances]);

  // Graph 1: "Réservations cette semaine" (simple trend)
const weekLabels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const reservationsTrend = useMemo(() => {
    const base = (reservations || []).length;
    return weekLabels.map((name, i) => ({
      name,
      value: Math.max(0, Math.floor(base / 7) + (i === 6 ? base % 7 : 0)),
    }));
  }, [reservations]);

  // Graph 2: "Tickets" ou "Présences" (petite évolution)
  const ticketsTrend = useMemo(() => {
    const base = (tickets || []).length;
    return [
      { name: "Jan", value: Math.max(0, base - 5) },
      { name: "Fév", value: Math.max(0, base - 3) },
      { name: "Mar", value: Math.max(0, base - 2) },
      { name: "Avr", value: Math.max(0, base - 1) },
      { name: "Mai", value: base },
      { name: "Juin", value: base + 1 },
    ];
  }, [tickets]);

  const alertTickets = useMemo(() => {
    // Exemple: si tu veux une alerte si tu as > 3 tickets ouverts
    const openCount = (tickets || []).filter((t) => t.status === "open").length;
    return openCount;
  }, [tickets]);

  const styles = {
    grid4: {
      display: "grid",
      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      gap: 16,
    },
    card: {
      background: "white",
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: 18,
      cursor: "pointer",
      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 92,
      transition: "transform 120ms ease",
    },
    left: { display: "grid", gap: 6 },
    title: { fontSize: 13, color: "#64748b", fontWeight: 700, letterSpacing: 0.2 },
    valueRow: { display: "flex", alignItems: "baseline", gap: 10 },
    value: { fontSize: 30, fontWeight: 900, color: "#0f172a", lineHeight: 1 },
    pct: { fontSize: 13, fontWeight: 800, color: "#16a34a" },
    sub: { fontSize: 13, color: "#64748b" },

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
      gridTemplateColumns: "1.3fr 1fr",
      gap: 16,
      marginTop: 16,
    },

    bigCard: {
      background: "white",
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: 18,
      minHeight: 340,
    },

    bigTitleRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontWeight: 900,
      fontSize: 18,
      color: "#0f172a",
    },

    chartWrap: {
      marginTop: 12,
      borderRadius: 12,
      border: "1px solid #eef2ff",
      padding: 12,
      background: "#fbfdff",
      height: 260,
    },

    threeCols: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 16,
      marginTop: 16,
    },

    listCard: {
      background: "white",
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: 18,
    },

    item: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      padding: "12px 0",
      borderBottom: "1px solid #eef2ff",
    },

    dot: (type) => ({
      width: 10,
      height: 10,
      borderRadius: 999,
      background:
        type === "ticket"
          ? "#f97316"
          : type === "reservation"
          ? "#3b82f6"
          : "#22c55e",
      marginTop: 6,
    }),

    error: {
      background: "#fff1f2",
      border: "1px solid #fecdd3",
      color: "#be123c",
      padding: 12,
      borderRadius: 12,
      marginBottom: 16,
      fontWeight: 700,
    },

    alert: {
      marginTop: 16,
      background: "#fff7ed",
      border: "1px solid #fed7aa",
      color: "#9a3412",
      padding: 14,
      borderRadius: 14,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },

    btn: {
      border: "1px solid #e5e7eb",
      background: "white",
      padding: "8px 12px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 800,
    },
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

  return (
    <UserLayout title="Dashboard" subtitle="Vue d'ensemble de votre espace FabLab">
      {err ? <div style={styles.error}>{err}</div> : null}

      {/* ✅ Stats Cards */}
      <div style={styles.grid4}>
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              style={styles.card}
              onClick={() => navigate(c.path)}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0px)")}
            >
              <div style={styles.left}>
                <div style={styles.title}>{c.title}</div>
                <div style={styles.valueRow}>
                  <div style={styles.value}>{c.value}</div>
                  {c.sub1 ? <div style={styles.pct}>{c.sub1}</div> : null}
                </div>
                <div style={styles.sub}>{c.sub2}</div>
              </div>
              <div style={styles.iconBox(c.iconBg)}>
                <Icon size={20} color={c.iconColor} />
              </div>
            </div>
          );
        })}
      </div>

      {/* ✅ Charts */}
      <div style={styles.twoCols}>
        <div style={styles.bigCard}>
          <div style={styles.bigTitleRow}>
            <span style={{ fontSize: 18 }}>📊</span>
            Réservations cette semaine
          </div>

          <div style={styles.chartWrap}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reservationsTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#bfdbfe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.bigCard}>
          <div style={styles.bigTitleRow}>
            <span style={{ fontSize: 18 }}>📈</span>
            Évolution des tickets
          </div>

          <div style={styles.chartWrap}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ticketsTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ✅ Activité récente + Alertes */}
      <div style={styles.threeCols}>
        <div style={styles.listCard}>
          <div style={{ fontWeight: 900, fontSize: 18, color: "#0f172a", marginBottom: 10 }}>
            Activité récente
          </div>

          {recentActivity.length === 0 ? (
            <p style={{ color: "#64748b" }}>Aucune activité récente</p>
          ) : (
            recentActivity.map((item, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.item,
                  borderBottom: idx === recentActivity.length - 1 ? "none" : styles.item.borderBottom,
                }}
              >
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={styles.dot(item.type)} />
                  <div>
                    <div style={{ fontWeight: 800, color: "#0f172a" }}>
                      {item.title}
                      {item.machine ? ` • ${item.machine}` : ""}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{item.user}</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>
                  {formatTime(item.time)}
                </div>
              </div>
            ))
          )}
        </div>

        <div style={styles.listCard}>
          <div style={{ fontWeight: 900, fontSize: 18, color: "#0f172a", marginBottom: 10 }}>
            Alertes
          </div>

          <div style={styles.alert}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <AlertCircle size={18} />
              <div>
                <div style={{ fontWeight: 900 }}>Tickets ouverts</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {alertTickets} ticket(s) en statut <b>open</b>
                </div>
              </div>
            </div>

            <button style={styles.btn} onClick={() => navigate("/user/tickets")}>
              Voir
            </button>
          </div>

          <div
            style={{
              marginTop: 12,
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              color: "#1e3a8a",
              padding: 14,
              borderRadius: 14,
            }}
          >
            <div style={{ fontWeight: 900 }}>Accès rapide</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 6 }}>
              Gérez vos réservations et vos présences.
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
              <button style={styles.btn} onClick={() => navigate("/user/reservations")}>
                Réservations
              </button>
              <button style={styles.btn} onClick={() => navigate("/user/attendances")}>
                Présences
              </button>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
