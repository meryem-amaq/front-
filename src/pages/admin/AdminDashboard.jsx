import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

import AdminLayout from "./AdminLayout";

import {
  Users,
  HardDrive,
  Ticket,
  Calendar,
  AlertCircle,
  Clock,
  Cpu,
  Layers,
  Activity,
  Pencil,
  Check,
  X,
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
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";

// ── Charte graphique ────────────────────────────────────────────────────────
const PALETTE = {
  green: {
    color: "#16a34a",
    bg: "#ecfdf5",
    border: "#bbf7d0",
    dot: "#22c55e",
  },
  slate: {
    color: "#64748b",
    bg: "#f1f5f9",
    border: "#e2e8f0",
    dot: "#94a3b8",
  },
  amber: {
    color: "#d97706",
    bg: "#fff7ed",
    border: "#fed7aa",
    dot: "#f59e0b",
  },
  red: {
    color: "#dc2626",
    bg: "#fff1f2",
    border: "#fecaca",
    dot: "#ef4444",
  },
  blue: {
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    dot: "#3b82f6",
  },
  dark: { color: "#0f172a" },
};

const C1 = PALETTE.blue.color;
const C2 = PALETTE.amber.color;
const C3 = PALETTE.green.color;
const C4 = PALETTE.red.color;
const C5 = PALETTE.slate.dot;

const COLOR_OPTIONS = [
  { label: "Bleu", value: C1 },
  { label: "Ambre", value: C2 },
  { label: "Vert", value: C3 },
  { label: "Rouge", value: C4 },
  { label: "Gris", value: C5 },
  { label: "Noir", value: PALETTE.dark.color },
];

const MATURATION_COLORS = [C1, C2, C3, C4];
const SERVICE_COLORS = [C1, C2, C3, C4, C5];

// ── Tous les textes modifiables par défaut ──────────────────────────────────
const DEFAULT_TEXTS = {
  pageTitle: "Dashboard Admin",
  pageSubtitle: "Vue d'ensemble du FabLab IDS — Incubateur Digital Solidaire (IDS) - Salé",

  card1Title: "Utilisateurs",
  card1Sub: " Incubés",
  card2Title: "Stockage total",
  card2Sub: "sur 200 Go",
  card3Title: "Tickets ouverts",
  card3Sub: "à traiter",
  card4Title: "Présences",
  card4Sub: "enregistrées",

  section1: "VR LAB — Statistiques Machines & Incubés",
  stat1Label: "Total Incubés",
  stat2Label: "Machines actives",
  stat3Label: "Réservations",

  section2: "Tendances & Activité Système",

  chart1: "1. Charge Machines",
  chart2: "2. Catégories / Compétences",
  chart3: "3. Pipeline de Réservations",
  chart4: "4. Répartition des Machines",
  chart5: "Réservations cette semaine (Lun → Dim)",
  chart6: "Évolution des Tickets par Mois",

  activityTitle: "Activité récente",
  alertsTitle: "Alertes & Statuts",

  alert1Title: "Tickets à surveiller",
  alert2Title: "Présences enregistrées",
  alert3Title: "VR LAB — Machine la plus utilisée",
  alert3Sub: "Suivi des réservations",
  alert3Detail: "Les indicateurs ci-dessous sont calculés depuis les données backend",
};

const DEFAULT_CHART_COLORS = {
  chart1: C1,
  chart2: C1,
  chart3: C1,
  chart4: C1,
  chart5: C1,
  chart6: C2,
};

// ── Helpers ─────────────────────────────────────────────────────────────────
const asArray = (data) =>
  Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];

const monthLabels = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc"];

// ── Composant texte inline modifiable ───────────────────────────────────────
function ET({
  id,
  value,
  onChange,
  color = PALETTE.dark.color,
  onColorChange = null,
  fontSize = 11,
  fontWeight = 800,
  uppercase = false,
  letterSpacing = 0,
  style = {},
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [hover, setHover] = useState(false);
  const ref = useRef(null);

  const start = () => {
    setDraft(value);
    setEditing(true);
    setTimeout(() => ref.current?.focus(), 40);
  };

  const confirm = () => {
    onChange(id, draft.trim() || value);
    setEditing(false);
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const onKey = (e) => {
    if (e.key === "Enter") confirm();
    if (e.key === "Escape") cancel();
  };

  if (editing) {
    return (
      <span
        style={{
          display: "inline-flex",
          flexDirection: "column",
          gap: 4,
          verticalAlign: "middle",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <input
            ref={ref}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            style={{
              border: `1.5px solid ${color}`,
              borderRadius: 6,
              padding: "2px 8px",
              fontSize,
              fontWeight,
              color,
              outline: "none",
              background: "white",
              textTransform: uppercase ? "uppercase" : "none",
              letterSpacing,
              minWidth: 80,
            }}
          />

          <button
            onClick={confirm}
            style={{
              border: "none",
              background: PALETTE.green.bg,
              borderRadius: 5,
              padding: "3px 6px",
              cursor: "pointer",
              lineHeight: 0,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <Check size={11} color={PALETTE.green.color} />
          </button>

          <button
            onClick={cancel}
            style={{
              border: "none",
              background: PALETTE.red.bg,
              borderRadius: 5,
              padding: "3px 6px",
              cursor: "pointer",
              lineHeight: 0,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <X size={11} color={PALETTE.red.color} />
          </button>
        </span>

        {onColorChange && (
          <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
            <span
              style={{
                fontSize: 9,
                color: PALETTE.slate.color,
                fontWeight: 700,
              }}
            >
              Couleur :
            </span>

            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onColorChange(id, opt.value)}
                title={opt.label}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: opt.value,
                  padding: 0,
                  cursor: "pointer",
                  border:
                    color === opt.value
                      ? `2px solid ${PALETTE.dark.color}`
                      : "2px solid transparent",
                }}
              />
            ))}
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      onClick={start}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title="Cliquer pour modifier"
      style={{
        cursor: "text",
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        ...style,
        fontSize,
        fontWeight,
        color,
        textTransform: uppercase ? "uppercase" : "none",
        letterSpacing,
      }}
    >
      {value}
      <Pencil
        size={9}
        color={color}
        style={{
          opacity: hover ? 0.6 : 0.15,
          transition: "opacity 150ms",
          flexShrink: 0,
        }}
      />
    </span>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const S = {
  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(4,minmax(0,1fr))",
    gap: 16,
  },
  card: {
    background: "white",
    borderRadius: 14,
    border: `1px solid ${PALETTE.slate.border}`,
    padding: 18,
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 92,
    transition: "transform 120ms ease",
  },
  left: { display: "grid", gap: 6 },
  valueRow: { display: "flex", alignItems: "baseline", gap: 10 },
  value: {
    fontSize: 30,
    fontWeight: 900,
    color: PALETTE.dark.color,
    lineHeight: 1,
  },
  pct: { fontSize: 13, fontWeight: 800, color: PALETTE.green.color },
  iconBox: (bg) => ({
    width: 44,
    height: 44,
    borderRadius: 12,
    background: bg,
    display: "grid",
    placeItems: "center",
  }),
  twoEqual: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginTop: 16,
  },
  secLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    marginTop: 24,
    borderLeft: `4px solid ${C2}`,
    paddingLeft: 10,
  },
  vrGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 },
  vrCard: (bc = C1) => ({
    background: "white",
    borderRadius: 14,
    border: `1px solid ${PALETTE.slate.border}`,
    borderTop: `5px solid ${bc}`,
    padding: 18,
    boxShadow: "0 2px 8px rgba(37,99,235,0.07)",
  }),
  stat3: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: 12,
    marginBottom: 16,
  },
  statMini: (bc) => ({
    background: PALETTE.slate.bg,
    borderRadius: 10,
    padding: "12px 10px",
    textAlign: "center",
    borderTop: `3px solid ${bc}`,
  }),
  listCard: {
    background: "white",
    borderRadius: 14,
    border: `1px solid ${PALETTE.slate.border}`,
    padding: 18,
  },
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "12px 0",
    borderBottom: `1px solid ${PALETTE.blue.border}`,
  },
  dot: (t) => ({
    width: 10,
    height: 10,
    borderRadius: 999,
    background: t === "ticket" ? PALETTE.amber.dot : PALETTE.blue.dot,
    marginTop: 6,
    flexShrink: 0,
  }),
  error: {
    background: PALETTE.red.bg,
    border: `1px solid ${PALETTE.red.border}`,
    color: PALETTE.red.color,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    fontWeight: 700,
  },
  alertBox: (p) => ({
    marginTop: 12,
    background: p.bg,
    border: `1px solid ${p.border}`,
    color: p.color,
    padding: 14,
    borderRadius: 14,
  }),
  btn: {
    border: `1px solid ${PALETTE.slate.border}`,
    background: "white",
    padding: "8px 12px",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: 800,
  },
};

// ── Composant principal ──────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();

  const [counts, setCounts] = useState({
    users: 0,
    machines: 0,
    tickets: 0,
    attendances: 0,
  });

  const [err, setErr] = useState("");
  const [tickets, setTickets] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [machines, setMachines] = useState([]);
  const [users, setUsers] = useState([]);

  const [texts, setTexts] = useState(() => {
    try {
      return {
        ...DEFAULT_TEXTS,
        ...JSON.parse(localStorage.getItem("fab_texts") || "{}"),
      };
    } catch {
      return DEFAULT_TEXTS;
    }
  });

  const [chartColors, setChartColors] = useState(() => {
    try {
      return {
        ...DEFAULT_CHART_COLORS,
        ...JSON.parse(localStorage.getItem("fab_chart_colors") || "{}"),
      };
    } catch {
      return DEFAULT_CHART_COLORS;
    }
  });

  const updateText = useCallback((id, val) => {
    setTexts((prev) => {
      const next = { ...prev, [id]: val };
      try {
        localStorage.setItem("fab_texts", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const updateChartColor = useCallback((id, color) => {
    setChartColors((prev) => {
      const next = { ...prev, [id]: color };
      try {
        localStorage.setItem("fab_chart_colors", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const resetAll = () => {
    setTexts(DEFAULT_TEXTS);
    setChartColors(DEFAULT_CHART_COLORS);
    try {
      localStorage.removeItem("fab_texts");
      localStorage.removeItem("fab_chart_colors");
    } catch {}
  };

  useEffect(() => {
    (async () => {
      try {
        const [u, m, t, a, r] = await Promise.all([
          api.get("/admin/users"),
          api.get("/admin/machines"),
          api.get("/admin/tickets"),
          api.get("/admin/attendances"),
          api.get("/admin/reservations"),
        ]);

        const usersData = asArray(u.data);
        const machinesData = asArray(m.data);
        const ticketsData = asArray(t.data);
        const attendancesData = asArray(a.data);
        const reservationsData = asArray(r.data);

        setUsers(usersData);
        setMachines(machinesData);
        setTickets(ticketsData);
        setAttendances(attendancesData);
        setReservations(reservationsData);

        setCounts({
          users: usersData.length,
          machines: machinesData.length,
          tickets: ticketsData.length,
          attendances: attendancesData.length,
        });
      } catch (e) {
        setErr(e?.response?.data?.message || "Erreur chargement dashboard");
      }
    })();
  }, []);

  const cards = useMemo(
    () => [
      {
        key: "card1",
        tKey: "card1Title",
        sKey: "card1Sub",
        value: counts.users,
        pct: "+12%",
        icon: Users,
        iconBg: PALETTE.blue.bg,
        iconColor: PALETTE.blue.color,
        path: "/admin/users",
      },
      {
        key: "card2",
        tKey: "card2Title",
        sKey: "card2Sub",
        value: `${machines.length} / 200`,
        pct: "",
        icon: HardDrive,
        iconBg: PALETTE.slate.bg,
        iconColor: PALETTE.slate.color,
        path: "/admin/machines",
      },
      {
        key: "card3",
        tKey: "card3Title",
        sKey: "card3Sub",
        value: counts.tickets,
        pct: "",
        icon: Ticket,
        iconBg: PALETTE.amber.bg,
        iconColor: PALETTE.amber.color,
        path: "/admin/tickets",
      },
      {
        key: "card4",
        tKey: "card4Title",
        sKey: "card4Sub",
        value: counts.attendances,
        pct: "",
        icon: Calendar,
        iconBg: PALETTE.green.bg,
        iconColor: PALETTE.green.color,
        path: "/admin/attendances",
      },
    ],
    [counts, machines.length]
  );

  const recentActivity = useMemo(() => {
    const t = (tickets || []).slice(0, 4).map((x) => ({
      type: "ticket",
      title: x.subject ? `Ticket : ${x.subject}` : `Ticket #${x.id}`,
      user: x.user?.email || "Utilisateur",
      time: x.created_at || null,
      machine: "",
    }));

    const a = (attendances || []).slice(0, 4).map((x) => ({
      type: "attendance",
      title: x.status === "present" ? "Présence confirmée" : "Présence",
      user: x.user?.email || "Utilisateur",
      time: x.marked_at || x.created_at || null,
      machine: x.reservation?.machine?.name || "",
    }));

    return [...t, ...a]
      .map((i) => ({
        ...i,
        _d: i.time ? new Date(i.time) : new Date(0),
      }))
      .sort((a, b) => b._d - a._d)
      .slice(0, 6);
  }, [tickets, attendances]);

  // ── Diagrammes liés au backend ────────────────────────────────────────────

  // Chart 1 : charge machines depuis les réservations
  const machineLoadData = useMemo(() => {
    const map = {};

    (reservations || []).forEach((r) => {
      const machineName =
        r?.machine?.name ||
        r?.machine_name ||
        machines.find((m) => String(m.id) === String(r?.machine_id))?.name ||
        `Machine ${r?.machine_id || ""}`.trim() ||
        "Sans machine";

      map[machineName] = (map[machineName] || 0) + 1;
    });

    const arr = Object.entries(map).map(([name, value]) => ({ name, value }));
    return arr.length ? arr : [{ name: "Aucune donnée", value: 0 }];
  }, [reservations, machines]);

  // Chart 2 : catégories / compétences basées sur les tickets
  const competencesData = useMemo(() => {
    const map = {};

    (tickets || []).forEach((t) => {
      const label =
        t?.category?.name ||
        t?.type ||
        t?.status ||
        "Général";

      map[label] = (map[label] || 0) + 1;
    });

    const arr = Object.entries(map)
      .map(([subject, A]) => ({ subject, A }))
      .slice(0, 7);

    return arr.length
      ? arr
      : [
          { subject: "Support", A: 1 },
          { subject: "Technique", A: 1 },
        ];
  }, [tickets]);

  // Chart 3 : pipeline à partir des statuts de réservations
  const maturationData = useMemo(() => {
    const map = {
      En_attente: 0,
      Confirmées: 0,
      Refusées: 0,
      Terminées: 0,
    };

    (reservations || []).forEach((r) => {
      const s = String(r?.status || "").toLowerCase();

      if (s.includes("pending") || s.includes("attente")) {
        map.En_attente += 1;
      } else if (s.includes("confirm")) {
        map.Confirmées += 1;
      } else if (s.includes("refus") || s.includes("reject")) {
        map.Refusées += 1;
      } else {
        map.Terminées += 1;
      }
    });

    return [
      { name: "En attente", value: map.En_attente },
      { name: "Confirmées", value: map.Confirmées },
      { name: "Refusées", value: map.Refusées },
      { name: "Terminées", value: map.Terminées },
    ];
  }, [reservations]);

  // Chart 4 : répartition par machine
  const servicesData = useMemo(() => {
    const map = {};

    (reservations || []).forEach((r) => {
      const name =
        r?.machine?.name ||
        r?.machine_name ||
        machines.find((m) => String(m.id) === String(r?.machine_id))?.name ||
        "Autre";

      map[name] = (map[name] || 0) + 1;
    });

    const arr = Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    return arr.length ? arr : [{ name: "Aucune donnée", value: 0 }];
  }, [reservations, machines]);

  // Chart 5 : réservations de la semaine
  const reservationsWeekData = useMemo(() => {
    const base = [
      { name: "Lun", value: 0 },
      { name: "Mar", value: 0 },
      { name: "Mer", value: 0 },
      { name: "Jeu", value: 0 },
      { name: "Ven", value: 0 },
      { name: "Sam", value: 0 },
      { name: "Dim", value: 0 },
    ];

    (reservations || []).forEach((r) => {
      const rawDate = r?.created_at || r?.date || r?.reservation_date;
      if (!rawDate) return;

      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return;

      const jsDay = d.getDay();
      const map = {
        1: 0,
        2: 1,
        3: 2,
        4: 3,
        5: 4,
        6: 5,
        0: 6,
      };

      const idx = map[jsDay];
      if (idx !== undefined) base[idx].value += 1;
    });

    return base;
  }, [reservations]);

  // Chart 6 : évolution tickets par mois
  const ticketsTrend = useMemo(() => {
    const map = {};

    (tickets || []).forEach((t) => {
      const d = new Date(t?.created_at);
      if (Number.isNaN(d.getTime())) return;

      const label = monthLabels[d.getMonth()];
      map[label] = (map[label] || 0) + 1;
    });

    const arr = monthLabels
      .map((name) => ({ name, value: map[name] || 0 }))
      .filter((x) => x.value > 0);

    return arr.length ? arr : [{ name: "Jan", value: 0 }];
  }, [tickets]);

  const topMachine = useMemo(() => {
    if (!servicesData.length) return null;
    return servicesData.reduce((best, item) => (item.value > best.value ? item : best), servicesData[0]);
  }, [servicesData]);

  const urgentTickets = useMemo(
    () => (counts.tickets > 5 ? counts.tickets - 5 : 0),
    [counts.tickets]
  );

  const fmt = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    if (isNaN(dt)) return "";
    return dt.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const hid = (hex) => hex.replace("#", "g");

  const T = (props) => <ET onChange={updateText} {...props} />;
  const TC = (props) => (
    <ET onChange={updateText} onColorChange={updateChartColor} {...props} />
  );

  return (
    <AdminLayout
      title={
        <T
          id="pageTitle"
          value={texts.pageTitle}
          fontSize={22}
          fontWeight={900}
          color={PALETTE.dark.color}
        />
      }
      subtitle={
        <T
          id="pageSubtitle"
          value={texts.pageSubtitle}
          fontSize={14}
          fontWeight={500}
          color={PALETTE.slate.color}
        />
      }
    >
      {err && <div style={S.error}>{err}</div>}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            fontSize: 12,
            color: PALETTE.slate.dot,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Pencil size={12} />
          Cliquez sur n'importe quel texte pour le modifier
        </div>

        <button
          onClick={resetAll}
          style={{
            border: `1px solid ${PALETTE.slate.border}`,
            background: "white",
            padding: "6px 14px",
            borderRadius: 10,
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 12,
            color: PALETTE.slate.color,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <X size={12} />
          Réinitialiser tout
        </button>
      </div>

      {/* KPI Cards */}
      <div style={S.grid4}>
        {cards.map((c) => {
          const Icon = c.icon;

          return (
            <div
              key={c.key}
              style={S.card}
              onClick={() => navigate(c.path)}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
            >
              <div style={S.left}>
                <div>
                  <T
                    id={c.tKey}
                    value={texts[c.tKey]}
                    fontSize={13}
                    fontWeight={700}
                    color={PALETTE.slate.color}
                  />
                </div>

                <div style={S.valueRow}>
                  <div style={S.value}>{c.value}</div>
                  {c.pct && <div style={S.pct}>{c.pct}</div>}
                </div>

                <div>
                  <T
                    id={c.sKey}
                    value={texts[c.sKey]}
                    fontSize={13}
                    fontWeight={500}
                    color={PALETTE.slate.color}
                  />
                </div>
              </div>

              <div style={S.iconBox(c.iconBg)}>
                <Icon size={20} color={c.iconColor} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Section 1 */}
      <div style={S.secLabel}>
        <Activity size={14} color={C1} />
        <T
          id="section1"
          value={texts.section1}
          fontSize={13}
          fontWeight={900}
          color={C1}
          uppercase
          letterSpacing={1}
        />
      </div>

      <div style={S.stat3}>
        {[
          { key: "stat1Label", val: counts.users, color: C1 },
          { key: "stat2Label", val: counts.machines, color: C2 },
          { key: "stat3Label", val: reservations.length, color: C3 },
        ].map((s) => (
          <div key={s.key} style={S.statMini(s.color)}>
            <div style={{ fontSize: 28, fontWeight: 900, color: s.color }}>{s.val}</div>
            <div style={{ marginTop: 2 }}>
              <T
                id={s.key}
                value={texts[s.key]}
                fontSize={12}
                fontWeight={600}
                color={PALETTE.slate.color}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Graphiques */}
      <div style={S.vrGrid}>
        {/* Chart 1 */}
        <div style={S.vrCard(chartColors.chart1)}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <TC
              id="chart1"
              value={texts.chart1}
              color={chartColors.chart1}
              fontSize={11}
              fontWeight={800}
              uppercase
              letterSpacing={1.2}
            />
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={machineLoadData}>
                <defs>
                  <linearGradient id={hid(chartColors.chart1) + "1"} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.chart1} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={chartColors.chart1} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.slate.border} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: PALETTE.slate.color }} />
                <YAxis tick={{ fontSize: 11, fill: PALETTE.slate.color }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${chartColors.chart1}`,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={chartColors.chart1}
                  fill={`url(#${hid(chartColors.chart1)}1)`}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: chartColors.chart1, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 */}
        <div style={S.vrCard(chartColors.chart2)}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <TC
              id="chart2"
              value={texts.chart2}
              color={chartColors.chart2}
              fontSize={11}
              fontWeight={800}
              uppercase
              letterSpacing={1.2}
            />
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={competencesData}>
                <PolarGrid stroke={PALETTE.slate.border} />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fontSize: 10, fill: PALETTE.slate.color }}
                />
                <PolarRadiusAxis tick={{ fontSize: 9 }} axisLine={false} />
                <Radar
                  name="Effectifs"
                  dataKey="A"
                  stroke={chartColors.chart2}
                  fill={chartColors.chart2}
                  fillOpacity={0.25}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${chartColors.chart2}`,
                    fontSize: 12,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3 */}
        <div style={S.vrCard(chartColors.chart3)}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <TC
              id="chart3"
              value={texts.chart3}
              color={chartColors.chart3}
              fontSize={11}
              fontWeight={800}
              uppercase
              letterSpacing={1.2}
            />
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={maturationData} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={PALETTE.slate.border}
                  horizontal={false}
                />
                <XAxis type="number" tick={{ fontSize: 11, fill: PALETTE.slate.color }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 11, fill: PALETTE.slate.color }}
                  width={90}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${chartColors.chart3}`,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {maturationData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={MATURATION_COLORS[i % MATURATION_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4 */}
        <div style={S.vrCard(chartColors.chart4)}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <TC
              id="chart4"
              value={texts.chart4}
              color={chartColors.chart4}
              fontSize={11}
              fontWeight={800}
              uppercase
              letterSpacing={1.2}
            />
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={servicesData}
                  cx="50%"
                  cy="48%"
                  innerRadius={50}
                  outerRadius={75}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {servicesData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={SERVICE_COLORS[i % SERVICE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}`} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section 2 */}
      <div style={S.secLabel}>
        <Layers size={14} color={C1} />
        <T
          id="section2"
          value={texts.section2}
          fontSize={13}
          fontWeight={900}
          color={C1}
          uppercase
          letterSpacing={1}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Chart 5 */}
        <div style={{ ...S.vrCard(chartColors.chart5), minHeight: 300 }}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <TC
              id="chart5"
              value={texts.chart5}
              color={chartColors.chart5}
              fontSize={11}
              fontWeight={800}
              uppercase
              letterSpacing={1.2}
            />
          </div>

          <div style={{ height: 230 }}>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={reservationsWeekData}>
                <defs>
                  <linearGradient id={hid(chartColors.chart5) + "5"} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.chart5} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={chartColors.chart5} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.slate.border} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: PALETTE.slate.color }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: PALETTE.slate.color }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${chartColors.chart5}`,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={chartColors.chart5}
                  fill={`url(#${hid(chartColors.chart5)}5)`}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: chartColors.chart5, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 6 */}
        <div style={{ ...S.vrCard(chartColors.chart6), minHeight: 300 }}>
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <TC
              id="chart6"
              value={texts.chart6}
              color={chartColors.chart6}
              fontSize={11}
              fontWeight={800}
              uppercase
              letterSpacing={1.2}
            />
          </div>

          <div style={{ height: 230 }}>
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={ticketsTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.slate.border} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: PALETTE.slate.color }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: PALETTE.slate.color }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${chartColors.chart6}`,
                    fontSize: 12,
                  }}
                  formatter={(v) => [v, "Tickets"]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={chartColors.chart6}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: chartColors.chart6, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Panneaux bas */}
      <div style={S.twoEqual}>
        {/* Activité récente */}
        <div style={S.listCard}>
          <div style={{ marginBottom: 10 }}>
            <T
              id="activityTitle"
              value={texts.activityTitle}
              fontSize={18}
              fontWeight={900}
              color={PALETTE.dark.color}
            />
          </div>

          {recentActivity.length === 0 ? (
            <p style={{ color: PALETTE.slate.color }}>Aucune activité récente</p>
          ) : (
            recentActivity.map((item, idx) => (
              <div
                key={idx}
                style={{
                  ...S.item,
                  borderBottom:
                    idx === recentActivity.length - 1 ? "none" : S.item.borderBottom,
                }}
              >
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={S.dot(item.type)} />
                  <div>
                    <div style={{ fontWeight: 800, color: PALETTE.dark.color }}>
                      {item.title}
                      {item.machine ? ` • ${item.machine}` : ""}
                    </div>
                    <div style={{ fontSize: 12, color: PALETTE.slate.color }}>
                      {item.user}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: PALETTE.slate.color,
                    whiteSpace: "nowrap",
                  }}
                >
                  {fmt(item.time)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Alertes */}
        <div style={S.listCard}>
          <div style={{ marginBottom: 14 }}>
            <T
              id="alertsTitle"
              value={texts.alertsTitle}
              fontSize={18}
              fontWeight={900}
              color={PALETTE.dark.color}
            />
          </div>

          <div
            style={{
              ...S.alertBox(PALETTE.amber),
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <AlertCircle size={18} />
              <div>
                <div style={{ fontWeight: 900 }}>
                  <T
                    id="alert1Title"
                    value={texts.alert1Title}
                    fontSize={14}
                    fontWeight={900}
                    color={PALETTE.amber.color}
                  />
                </div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {urgentTickets} ticket(s) au-delà du seuil
                </div>
              </div>
            </div>
            <button style={S.btn} onClick={() => navigate("/admin/tickets")}>
              Voir
            </button>
          </div>

          <div style={S.alertBox(PALETTE.blue)}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Clock size={18} />
              <div>
                <div style={{ fontWeight: 900 }}>
                  <T
                    id="alert2Title"
                    value={texts.alert2Title}
                    fontSize={14}
                    fontWeight={900}
                    color={PALETTE.blue.color}
                  />
                </div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {counts.attendances} évènement(s)
                </div>
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <button
                style={S.btn}
                onClick={() => navigate("/admin/attendances")}
              >
                Ouvrir
              </button>
            </div>
          </div>

          <div style={S.alertBox(PALETTE.green)}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Cpu size={18} />
              <div>
                <div style={{ fontWeight: 900 }}>
                  <T
                    id="alert3Title"
                    value={texts.alert3Title}
                    fontSize={14}
                    fontWeight={900}
                    color={PALETTE.green.color}
                  />
                </div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  <T
                    id="alert3Sub"
                    value={texts.alert3Sub}
                    fontSize={12}
                    fontWeight={500}
                    color={PALETTE.green.color}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: 8, fontSize: 12 }}>
              <T
                id="alert3Detail"
                value={
                  topMachine
                    ? `${topMachine.name} · ${topMachine.value} réservation(s)`
                    : texts.alert3Detail
                }
                fontSize={12}
                fontWeight={500}
                color={PALETTE.slate.color}
              />
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}