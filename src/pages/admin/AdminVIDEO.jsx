import AdminLayout from "./AdminLayout";
import { Wrench, Users, Cpu, BookOpen, Layers, Zap, Settings, ArrowRight } from "lucide-react";

const EQUIPMENTS = [
  {
    icon: Cpu,
    title: "Machines CNC",
    desc: "Outils de fabrication numérique haute précision pour tous vos projets de prototypage.",
    color: "#0054a6",
    bg: "#e7f0ff",
  },
  {
    icon: Wrench,
    title: "Atelier conventionnel",
    desc: "Perceuses, marteaux, étaux, outils de mesure — tout l'équipement classique à portée de main.",
    color: "#f39200",
    bg: "#fff7ed",
  },
  {
    icon: Settings,
    title: "Zone d'assemblage",
    desc: "Espace dédié au prototypage, à l'assemblage et aux tests de vos réalisations.",
    color: "#0054a6",
    bg: "#e7f0ff",
  },
  {
    icon: BookOpen,
    title: "Espace de formation",
    desc: "Ateliers pratiques, accompagnement technique et sessions de montée en compétence.",
    color: "#f39200",
    bg: "#fff7ed",
  },
  {
    icon: Users,
    title: "Espace d'échange",
    desc: "Un lieu de collaboration, de partage d'expériences et d'émergence de projets collectifs.",
    color: "#0054a6",
    bg: "#e7f0ff",
  },
];

const VALEURS = [
  { icon: Zap, label: "Innovation collaborative" },
  { icon: Layers, label: "Apprentissage par la pratique" },
  { icon: ArrowRight, label: "Autonomie technique" },
];

export default function Makerspace() {
  return (
    <AdminLayout title="" subtitle="">
      <div style={{ display: "grid", gap: 24 }}>

        {/* ── Hero Vidéo ──────────────────────────────────────── */}
        <div
          style={{
            position: "relative",
            borderRadius: 18,
            overflow: "hidden",
            border: "1px solid #e8eef8",
            boxShadow: "0 4px 24px rgba(0,84,166,0.10)",
            background: "#0b1220",
            minHeight: 420,
          }}
        >
          <video
            src="/video/makerspace.mp4"
            controls
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: "100%",
              height: 480,
              objectFit: "cover",
              display: "block",
            }}
          />

          {/* Overlay gradient + titre centré */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 50%, transparent 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              padding: "32px 24px",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: "white",
                textAlign: "center",
                letterSpacing: -0.5,
                textShadow: "0 2px 16px rgba(0,0,0,0.5)",
                marginBottom: 8,
              }}
            >
              Makerspace de l'IDS
            </div>
            <div
              style={{
                fontSize: 16,
                color: "rgba(255,255,255,0.85)",
                fontWeight: 600,
                letterSpacing: 0.5,
                textShadow: "0 1px 8px rgba(0,0,0,0.4)",
              }}
            >
              Atelier &amp; Hub des Makers
            </div>
          </div>
        </div>

        {/* ── Description ─────────────────────────────────────── */}
        <div
          style={{
            background: "white",
            borderRadius: 14,
            border: "1px solid #e8eef8",
            padding: "32px 36px",
            boxShadow: "0 1px 4px rgba(15,23,42,0.05)",
          }}
        >
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: "#0f172a",
              textAlign: "center",
              marginBottom: 16,
            }}
          >
            Un espace dédié à la création et à l'innovation
          </div>

          <div
            style={{
              maxWidth: 720,
              margin: "0 auto",
              color: "#475569",
              fontSize: 15,
              lineHeight: 1.8,
              textAlign: "center",
            }}
          >
            <p style={{ marginBottom: 12 }}>
              Le Makerspace est un espace technique partagé dédié aux incubés pour{" "}
              <strong style={{ color: "#0054a6" }}>concevoir, fabriquer, tester et collaborer</strong>{" "}
              autour de leurs projets.
            </p>
            <p style={{ marginBottom: 12 }}>
              Bien plus qu'un simple atelier, il constitue un véritable{" "}
              <strong style={{ color: "#f39200" }}>hub social des makers</strong>, favorisant les
              rencontres, l'entraide et l'émergence de projets collectifs.
            </p>
            <p>
              Il combine un atelier conventionnel, un espace de formation, une zone CNC et un lieu
              d'échange où les porteurs de projets, designers, ingénieurs et créatifs peuvent se
              connecter et apprendre les uns des autres.
            </p>
          </div>

          {/* Valeurs */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 20,
              marginTop: 24,
              flexWrap: "wrap",
            }}
          >
            {VALEURS.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#f4f7f9",
                    borderRadius: 999,
                    padding: "8px 18px",
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#0054a6",
                    border: "1px solid #e0eaf8",
                  }}
                >
                  <Icon size={14} color="#f39200" />
                  {v.label}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Équipements ─────────────────────────────────────── */}
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontWeight: 900,
              fontSize: 13,
              color: "#0054a6",
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 16,
              borderLeft: "4px solid #f39200",
              paddingLeft: 10,
            }}
          >
            Équipements &amp; Espaces
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 14,
            }}
          >
            {EQUIPMENTS.map((eq) => {
              const Icon = eq.icon;
              return (
                <div
                  key={eq.title}
                  style={{
                    background: "white",
                    borderRadius: 14,
                    border: "1px solid #e8eef8",
                    borderTop: `4px solid ${eq.color}`,
                    padding: "20px 18px",
                    boxShadow: "0 1px 4px rgba(15,23,42,0.04)",
                    transition: "transform 120ms ease, box-shadow 120ms ease",
                    cursor: "default",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = `0 8px 24px rgba(0,84,166,0.10)`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 1px 4px rgba(15,23,42,0.04)";
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: eq.bg,
                      display: "grid",
                      placeItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <Icon size={20} color={eq.color} />
                  </div>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: 15,
                      color: "#0f172a",
                      marginBottom: 6,
                    }}
                  >
                    {eq.title}
                  </div>
                  <div style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>
                    {eq.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}