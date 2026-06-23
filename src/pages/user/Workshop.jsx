import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";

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
  purple: {
    dot: "#a855f7",
    ring: "rgba(168,85,247,0.18)",
    topBorder: "#a855f7",
    badgeBg: "#f3e8ff",
    badgeText: "#6b21a8",
    badgeBorder: "#e9d5ff",
  },
  red: {
    dot: "#ef4444",
    ring: "rgba(239,68,68,0.18)",
    topBorder: "#ef4444",
    badgeBg: "#fee2e2",
    badgeText: "#991b1b",
    badgeBorder: "#fecaca",
  },
};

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
        minHeight: 260,
      }}
    >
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
                textTransform: "uppercase",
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
              flexShrink: 0,
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 999, background: color.dot }} />
          </div>
        </div>

        <h3
          style={{
            margin: "14px 0 0 0",
            fontSize: 20,
            fontWeight: 1000,
            color: "#0f172a",
            lineHeight: 1.25,
            wordBreak: "break-word",
          }}
        >
          {item.title}
        </h3>

        <p
          style={{
            margin: "10px 0 0 0",
            color: "#64748b",
            fontWeight: 700,
            lineHeight: 1.7,
            wordBreak: "break-word",
          }}
        >
          {item.desc}
        </p>
      </div>
    </div>
  );
}

const getImgSrc = (img) => {
  if (!img) return "";
  
  let cleanPath = img;
  
  let backendOrigin = "http://127.0.0.1:8000";
  try {
    const apiBase = api?.defaults?.baseURL;
    if (apiBase) {
      backendOrigin = new URL(apiBase).origin;
    }
  } catch (e) {
    console.error(e);
  }

  if (cleanPath.startsWith("http://localhost/storage/") || cleanPath.startsWith("http://127.0.0.1/storage/")) {
    cleanPath = cleanPath.replace("http://localhost/storage/", "")
                          .replace("http://127.0.0.1/storage/", "");
  } else if (cleanPath.startsWith("http://localhost:8000/storage/") || cleanPath.startsWith("http://127.0.0.1:8000/storage/")) {
    cleanPath = cleanPath.replace("http://localhost:8000/storage/", "")
                          .replace("http://127.0.0.1:8000/storage/", "");
  } else if (cleanPath.startsWith("http")) {
    return cleanPath;
  }
  
  if (cleanPath.startsWith("storage/")) {
    cleanPath = cleanPath.replace("storage/", "");
  } else if (cleanPath.startsWith("/storage/")) {
    cleanPath = cleanPath.replace("/storage/", "");
  }
  
  return `${backendOrigin}/storage/${cleanPath}`;
};

function PhotoCard({ item }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        border: "1px solid #e8eef8",
        boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
        overflow: "hidden",
        minHeight: 260,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 14,
      }}
    >
      {item.photo_url ? (
        <img
          src={getImgSrc(item.photo_url)}
          alt={item.title}
          style={{
            width: "100%",
            height: 260,
            objectFit: "cover",
            borderRadius: 14,
            display: "block",
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: 260,
            borderRadius: 14,
            border: "1px dashed #cbd5e1",
            background: "#f8fafc",
            display: "grid",
            placeItems: "center",
            color: "#94a3b8",
            fontWeight: 800,
          }}
        >
          Aucune photo
        </div>
      )}
    </div>
  );
}

export default function Workshop() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const nextSide = useMemo(() => {
    const last = items[items.length - 1];
    if (!last) return "left";
    return last.side === "left" ? "right" : "left";
  }, [items]);

  useEffect(() => {
    fetchChronogramme();
  }, []);

  const fetchChronogramme = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/chronogramme");
      const data = response.data || [];

      const formatted = data.map((item, index) => ({
        id: item.id,
        side: index % 2 === 0 ? "left" : "right",
        color: item.couleur || "blue",
        period: item.periode || "",
        badge: item.badge || "",
        title: item.titre || "",
        desc: item.description || "",
        photo_url: item.photo_url || null,
      }));

      setItems(formatted);
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserLayout title="" subtitle="">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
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
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, fontWeight: 800, color: "#64748b" }}>
          Chargement...
        </div>
      ) : error ? (
        <div style={{ textAlign: "center", padding: 40, fontWeight: 800, color: "red" }}>
          {error}
        </div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40, fontWeight: 800, color: "#64748b" }}>
          Aucun chronogramme disponible.
        </div>
      ) : (
        <div style={{ position: "relative", paddingTop: 8 }}>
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

          <div style={{ display: "grid", gap: 28 }}>
            {items.map((it) => {
              const color = COLORS[it.color] || COLORS.blue;
              const textLeft = it.side === "left";

              return (
                <div
                  key={it.id}
                  style={{
                    position: "relative",
                    display: "grid",
                    gridTemplateColumns: "1fr 70px 1fr",
                    alignItems: "stretch",
                    gap: 0,
                  }}
                >
                  <div style={{ paddingRight: 24 }}>
                    {textLeft ? <TimelineCard item={it} /> : <PhotoCard item={it} />}
                  </div>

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

                  <div style={{ paddingLeft: 24 }}>
                    {textLeft ? <PhotoCard item={it} /> : <TimelineCard item={it} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </UserLayout>
  );
}