// src/pages/user/Workshop.jsx
import { useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import { Plus, X, CalendarDays, Tag, Users, AlignLeft } from "lucide-react";

const COLORS = {
  green: {
    dot: "#22c55e",
    ring: "rgba(34,197,94,0.18)",
    topBorder: "#22c55e",
    badgeBg: "#dcfce7",
    badgeText: "#166534",
    badgeBorder: "#bbf7d0",
  },
  blue: {
    dot: "#3b82f6",
    ring: "rgba(59,130,246,0.18)",
    topBorder: "#3b82f6",
    badgeBg: "#dbeafe",
    badgeText: "#1d4ed8",
    badgeBorder: "#bfdbfe",
  },
  yellow: {
    dot: "#eab308",
    ring: "rgba(234,179,8,0.18)",
    topBorder: "#eab308",
    badgeBg: "#fef9c3",
    badgeText: "#854d0e",
    badgeBorder: "#fde68a",
  },
  orange: {
    dot: "#f97316",
    ring: "rgba(249,115,22,0.18)",
    topBorder: "#f97316",
    badgeBg: "#ffedd5",
    badgeText: "#9a3412",
    badgeBorder: "#fed7aa",
  },
  indigo: {
  dot: "#3d3e77",
  ring: "rgba(99,102,241,0.18)",
  topBorder: "#6366f1",
  badgeBg: "#e0e7ff",
  badgeText: "#3730a3",
  badgeBorder: "#c7d2fe",
},
  
    
    


};

const DEFAULT_ITEMS = [
  {
    id: 1,
    side: "left",
    color: "green",
    period: "DÉC 2023 - JANV 2024",
    badge: "Promo 1 : 52 Incubés",
    title: "Ateliers de Découverte",
    desc:
      'Organisation de 2 séances par semaine pour des groupes de 4 personnes. L’objectif : faire découvrir les technologies et initier à la culture Makers et au "Do It Yourself".',
  },
  {
    id: 2,
    side: "right",
    color: "blue",
    period: "T1 - 2024",
    badge: "15 Incubés",
    title: "Accompagnement Individuel",
    desc:
      "Un suivi hebdomadaire personnalisé sur le terrain pour aider chaque porteur de projet à finaliser son premier prototype concret.",
  },
  {
    id: 3,
    side: "left",
    color: "yellow",
    period: "T2 - 2024",
    badge: "Process pour Prototypage",
    title: "Processus de Conception",
    desc:
      "Faisabilité de l'idée → Formation technologies → Orientation technique → Machines numériques → Modélisation 2D/3D → Prototypage électronique → Atelier IOT → Prototypage rapide → Validation technique",
  },
  {
    id: 4,
    side: "right",
    color: "orange",
    period: "T3 - 2024",
    badge: "Autonomie & Production",
    title: "Optimisation des Ressources",
    desc:
      "Accès libre-service encadré pour la production en mini-série des commandes des clients des incubés, avec système de quotas afin d’assurer une gestion équitable des machines.",
  },

  {
    id: 5,
    side: "left",
    color: "blue",
    period: "T4 - 2024",
    badge: "Promotion FABLAB IDS",
    title: "Partenariats Pédagogiques",
    desc: "Organisation d’ateliers stratégiques pour les bénéficiaires des formations institutionnelles en collaboration avec GIZ, OFPPT et ESSEC."
  },
  {
    id: 6,
    side: "right",
    color: "green",
    period: "T1 - T2 2025",
    badge: "Ingénierie & Fiabilisation",
    title: "Espace de Fabrication Fiable",
    desc: "Structuration du workflow de production par zones spécialisées : DATA HUB, VR/CAD, 3D PRINTING, PCB DESIGN, TEST ZONE et CNC ZONE."
  },

  {
    id: 7,
    side: "left",
    color: "purple",
    period: "T3 - 2025",
    badge: "Infrastructure Open Source",
    title: "Instauration APPLAB",
    desc: "Mise en place d’un serveur Linux (Debian) pour l’hébergement des applications web des incubés et la gestion locale du FabLab."
  },
  {
    id: 8,
    side: "right",
    color: "orange",
    period: "T4 - 2025",
    badge: "IA & Automation",
    title: "Smart Lab : Intégration IA",
    desc: "Conception d’un workflow d’automatisation via n8n et des agents IA locaux avec l’appui des stagiaires en Intelligence Artificielle."
  },
  {
    id: 9,
    side: "left",
    color: "red",
    period: "T1 - 2026",
    badge: "Promo 2 : 48 Incubés",
    title: "Convergence MAKERSPACE",
    desc: "Accueil de la nouvelle promotion et intégration des bénéficiaires des formations Génération IA et IoT dans l’écosystème entrepreneurial de l’IDS."
  }


];

function Pill({ children, color }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 12px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 900,
        border: `1px solid ${color.badgeBorder}`,
        background: color.badgeBg,
        color: color.badgeText,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;

  return (
    <div
      onMouseDown={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(15, 23, 42, 0.45)",
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
    >
      <div
        onMouseDown={(e) => e.stopPropagation()}
        style={{
          width: "min(840px, 100%)",
          background: "white",
          borderRadius: 16,
          border: "1px solid #e8eef8",
          boxShadow: "0 24px 70px rgba(15, 23, 42, 0.28)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: 16,
            borderBottom: "1px solid #eef2ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 1000, color: "#0f172a" }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: "white",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 16 }}>{children}</div>
      </div>
    </div>
  );
}

function TimelineCard({ item }) {
  const color = COLORS[item.color] || COLORS.blue;

  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        border: "1px solid #e8eef8",
        boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
        overflow: "hidden",
      }}
    >
      {/* Top colored border */}
      <div style={{ height: 4, background: color.topBorder }} />

      <div style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 14 }}>
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 1000,
                letterSpacing: 0.6,
                color: color.topBorder,
              }}
            >
              {item.period}
            </div>

            <div style={{ marginTop: 10 }}>
              {item.badge ? <Pill color={color}>{item.badge}</Pill> : null}
            </div>
          </div>

          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 16,
              border: "1px solid #e8eef8",
              background: "#f8fafc",
              display: "grid",
              placeItems: "center",
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 999, background: color.dot }} />
          </div>
        </div>

        <h3 style={{ margin: "14px 0 0 0", fontSize: 20, fontWeight: 1000, color: "#0f172a" }}>
          {item.title}
        </h3>

        <p style={{ margin: "10px 0 0 0", color: "#64748b", fontWeight: 700, lineHeight: 1.6 }}>
          {item.desc}
        </p>
      </div>
    </div>
  );
}

export default function AdminWorkshop() {
  const [items, setItems] = useState(DEFAULT_ITEMS);

  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({
    period: "",
    badge: "",
    title: "",
    desc: "",
    color: "blue",
  });

  const nextSide = useMemo(() => {
    const last = items[items.length - 1];
    if (!last) return "left";
    return last.side === "left" ? "right" : "left";
  }, [items]);

  const addItem = (e) => {
    e.preventDefault();
    const period = form.period.trim();
    const title = form.title.trim();
    const desc = form.desc.trim();

    if (!period || !title || !desc) return;

    setItems((prev) => [
      ...prev,
      {
        id: Date.now(),
        side: nextSide,
        color: form.color,
        period,
        badge: form.badge.trim(),
        title,
        desc,
      },
    ]);

    setForm({ period: "", badge: "", title: "", desc: "", color: "blue" });
    setOpenAdd(false);
  };

  return (
    <AdminLayout title="" subtitle="">
      {/* Header (comme photo) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          alignItems: "center",
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <h1
            style={{
              margin: 0,
              fontSize: 30,
              fontWeight: 1100,
              color: "#0f172a",
              letterSpacing: 0.6,
            }}
          >
            CHRONOGRAMME DE DÉVELOPPEMENT
          </h1>
          <div
            style={{
              marginTop: 6,
              fontWeight: 1000,
              letterSpacing: 2,
              color: "#0f172a",
              fontSize: 12,
            }}
          >
            FABLAB IDS
          </div>
        </div>

        <button
          onClick={() => setOpenAdd(true)}
          style={{
            border: "1px solid #2563eb",
            background: "#2563eb",
            color: "white",
            padding: "10px 14px",
            borderRadius: 12,
            cursor: "pointer",
            fontWeight: 1000,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            whiteSpace: "nowrap",
            boxShadow: "0 10px 24px rgba(37, 99, 235, 0.20)",
          }}
        >
          <Plus size={18} /> Ajouter
        </button>
      </div>

      {/* Timeline */}
      <div style={{ position: "relative", paddingTop: 8 }}>
        {/* center line */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            bottom: 0,
            width: 3,
            transform: "translateX(-50%)",
            background: "#e2e8f0",
            borderRadius: 999,
          }}
        />

        <div style={{ display: "grid", gap: 22 }}>
          {items.map((it) => {
            const color = COLORS[it.color] || COLORS.blue;
            const left = it.side === "left";

            return (
              <div
                key={it.id}
                style={{
                  position: "relative",
                  display: "grid",
                  gridTemplateColumns: "1fr 60px 1fr",
                  alignItems: "start",
                  gap: 0,
                }}
              >
                {/* Left */}
                <div style={{ paddingRight: 24 }}>
                  {left ? <TimelineCard item={it} /> : null}
                </div>

                {/* Middle dot */}
                <div style={{ display: "grid", placeItems: "start center", paddingTop: 28 }}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      background: color.dot,
                      position: "relative",
                      zIndex: 2,
                    }}
                  />
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 999,
                      background: color.ring,
                      marginTop: -26,
                    }}
                  />
                </div>

                {/* Right */}
                <div style={{ paddingLeft: 24 }}>
                  {!left ? <TimelineCard item={it} /> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Add */}
      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Ajouter un élément">
        <form onSubmit={addItem} style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 6 }}>
              <span style={F.label}>Période</span>
              <div style={F.inputWrap}>
                <CalendarDays size={16} color="#94a3b8" />
                <input
                  style={F.input}
                  placeholder="ex: T2 - 2024"
                  value={form.period}
                  onChange={(e) => setForm((p) => ({ ...p, period: e.target.value }))}
                />
              </div>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span style={F.label}>Couleur</span>
              <select
                style={F.select}
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
              >
                <option value="green">Vert</option>
                <option value="blue">Bleu</option>
                <option value="yellow">Jaune</option>
                <option value="orange">Orange</option>
              </select>
            </label>
          </div>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={F.label}>Badge (optionnel)</span>
            <div style={F.inputWrap}>
              <Users size={16} color="#94a3b8" />
              <input
                style={F.input}
                placeholder="ex: 15 Incubés"
                value={form.badge}
                onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
              />
            </div>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={F.label}>Titre</span>
            <div style={F.inputWrap}>
              <Tag size={16} color="#94a3b8" />
              <input
                style={F.input}
                placeholder="ex: Processus de Conception"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={F.label}>Description</span>
            <div style={{ ...F.inputWrap, alignItems: "flex-start" }}>
              <AlignLeft size={16} color="#94a3b8" style={{ marginTop: 2 }} />
              <textarea
                style={{ ...F.input, minHeight: 120, resize: "vertical" }}
                placeholder="Texte…"
                value={form.desc}
                onChange={(e) => setForm((p) => ({ ...p, desc: e.target.value }))}
                required
              />
            </div>
          </label>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
            <button type="button" onClick={() => setOpenAdd(false)} style={F.btnGhost}>
              Annuler
            </button>
            <button type="submit" style={F.btnPrimary}>
              <Plus size={18} /> Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

const F = {
  label: { fontSize: 12, fontWeight: 1000, color: "#64748b" },
  inputWrap: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    background: "white",
  },
  input: {
    width: "100%",
    border: "none",
    outline: "none",
    fontWeight: 800,
    color: "#0f172a",
    background: "transparent",
  },
  select: {
    width: "100%",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: "10px 12px",
    outline: "none",
    fontWeight: 900,
    background: "white",
    color: "#0f172a",
  },
  btnGhost: {
    border: "1px solid #e5e7eb",
    background: "white",
    padding: "10px 12px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 1000,
  },
  btnPrimary: {
    border: "1px solid #2563eb",
    background: "#2563eb",
    color: "white",
    padding: "10px 14px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 1000,
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
    whiteSpace: "nowrap",
    boxShadow: "0 10px 24px rgba(37, 99, 235, 0.20)",
  },
};
