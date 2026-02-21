import { useMemo, useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Users, Ticket, Calendar, Clock, Wrench, Server, LogOut, Settings } from "lucide-react";
import { logout, getUser } from "../../auth/auth";
// En haut du fichier — ajouter cet import

// Dans le return, juste avant le </div> final :
   

export default function AdminLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  const items = useMemo(
    () => [
      { label: "Dashboard",    path: "/admin",             icon: LayoutGrid },
      { label: "Utilisateurs", path: "/admin/users",       icon: Users },
      { label: "Tickets",      path: "/admin/tickets",     icon: Ticket },
      { label: "Machines",     path: "/admin/machines",    icon: Wrench },
      { label: "Réservations", path: "/admin/attendances", icon: Calendar },
      { label: "Présence",     path: "/admin/presence",    icon: Clock },
    
      { label: "Services",     path: "/admin/service",    icon: Server },
       { label: "Workshop",     path: "/admin/workshop",    icon: Wrench  },
 { label: "Makerspace",   path: "/admin/video",       icon: Clock },

    ],
    []
  );

  const onLogout = () => {
    logout();
    navigate("/");
  };

  const initials = (user?.first_name?.[0] || user?.email?.[0] || "A").toUpperCase();
  const email    = user?.email || "utilisateur@fablab.ma";
  const role     = user?.role === "admin" ? "Administrateur" : user?.role || "Utilisateur";

  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const S = {
    // ── Root layout ────────────────────────────────────────
    app: {
      display: "flex",
      minHeight: "100vh",
      background: "#f5f7fb",
      fontFamily: "Inter, system-ui, Arial",
    },

    // ── Sidebar : fixed, full height ──────────────────────
    sidebar: {
      width: 260,
      minWidth: 260,
      background: "linear-gradient(180deg, #0b1220 0%, #0a1020 100%)",
      color: "white",
      position: "fixed",
      top: 0,
      left: 0,
      height: "100vh",
      overflowY: "auto",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex",
      flexDirection: "column",
      zIndex: 100,
    },

    // ── Brand ─────────────────────────────────────────────
    brand: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "18px 18px 16px 18px",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
    },
    brandIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      background: "#2563eb",
      display: "grid",
      placeItems: "center",
      fontWeight: 800,
      fontSize: 18,
      flexShrink: 0,
    },
    brandTitle: { fontWeight: 800, fontSize: 16, lineHeight: 1.2 },
    brandSub:   { fontSize: 12, opacity: 0.6, marginTop: 2 },

    // ── Nav ───────────────────────────────────────────────
    sectionLabel: {
      fontSize: 11,
      opacity: 0.5,
      letterSpacing: 1,
      textTransform: "uppercase",
      margin: "18px 18px 8px 18px",
      fontWeight: 700,
    },
    nav: { display: "flex", flexDirection: "column", gap: 4, padding: "0 10px" },
    navItem: (active) => ({
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 12px",
      borderRadius: 10,
      cursor: "pointer",
      background: active ? "rgba(37, 99, 235, 0.18)" : "transparent",
      border: active ? "1px solid rgba(37, 99, 235, 0.35)" : "1px solid transparent",
      color: active ? "#eaf1ff" : "rgba(255,255,255,0.75)",
      transition: "background 120ms, color 120ms",
    }),

    // ── Sidebar bottom: settings ──────────────────────────
    sidebarBottom: {
      marginTop: "auto",
      padding: "14px 18px",
      borderTop: "1px solid rgba(255,255,255,0.06)",
    },
    settingsRow: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      color: "rgba(255,255,255,0.45)",
      fontSize: 13,
      fontWeight: 600,
      cursor: "pointer",
      padding: "8px 4px",
      borderRadius: 8,
    },

    // ── Main area: offset by sidebar width ────────────────
    main: {
      marginLeft: 260,
      flex: 1,
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      minHeight: "100vh",
    },

    // ── Topbar : fixed, same offset ───────────────────────
    topbar: {
      position: "fixed",
      top: 0,
      left: 260,
      right: 0,
      height: 64,
      background: "white",
      borderBottom: "1px solid #e8eef8",
      padding: "0 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      zIndex: 99,
      boxShadow: "0 1px 4px rgba(15,23,42,0.05)",
    },
    topTitle: { fontWeight: 700, fontSize: 18, color: "#0f172a" },

    // ── User info + logout ────────────────────────────────
    userBlock: {
      display: "flex",
      alignItems: "center",
      gap: 12,
    },
    userInfo: {
      textAlign: "right",
      lineHeight: 1.3,
    },
    userEmail: { fontSize: 13, fontWeight: 700, color: "#0f172a" },
    userRole:  {
      fontSize: 11,
      fontWeight: 700,
      color: "white",
      background: "#2563eb",
      borderRadius: 999,
      padding: "2px 8px",
      display: "inline-block",
      marginTop: 2,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 999,
      background: "#2563eb",
      color: "white",
      display: "grid",
      placeItems: "center",
      fontWeight: 800,
      fontSize: 15,
      flexShrink: 0,
    },
    logoutBtn: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      border: "1px solid #e5e7eb",
      background: "white",
      padding: "7px 14px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 13,
      color: "#be123c",
      transition: "background 120ms",
    },

    // ── Page content: below topbar ────────────────────────
    page: {
      marginTop: 64,       // exact topbar height
      padding: 24,
      flex: 1,
      minWidth: 0,
    },
    pageHeader: { marginBottom: 18 },
    h1: { fontSize: 26, fontWeight: 900, margin: 0, color: "#0f172a" },
    sub: { marginTop: 6, color: "#64748b", fontSize: 14 },
  };

  return (
    <div style={S.app}>

      {/* ── Sidebar ──────────────────────────────────────── */}
      <aside style={S.sidebar}>
        <div style={S.brand}>
          <div style={S.brandIcon}>🤖</div>
          <div>
            <div style={S.brandTitle}>FabLab IDS</div>
            <div style={S.brandSub}>Gestion</div>
          </div>
        </div>

        <div style={S.sectionLabel}>Administration</div>

        <nav style={S.nav}>
          {items.map((it) => {
            const active = location.pathname === it.path;
            const Icon = it.icon;
            return (
              <div
                key={it.path}
                style={S.navItem(active)}
                onClick={() => navigate(it.path)}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.background = "transparent";
                }}
              >
                <Icon size={17} />
                <span style={{ fontWeight: 600, fontSize: 14 }}>{it.label}</span>
              </div>
            );
          })}
        </nav>

        {/* Paramètres en bas */}
        <div style={S.sidebarBottom}>
          <div style={S.settingsRow} onClick={() => navigate("/admin/settings")}>
            <Settings size={16} />
            <span>Paramètres</span>
          </div>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────── */}
      <main style={S.main}>
        

        {/* Topbar fixed */}
        <header style={S.topbar}>
          <div style={S.topTitle}>FabLab Manager</div>

          <div style={S.userBlock}>
            {/* Avatar cliquable → dropdown */}
            <div ref={dropRef} style={{ position: "relative" }}>
              <div
                style={{ ...S.avatar, cursor: "pointer", userSelect: "none" }}
                onClick={() => setDropOpen((o) => !o)}
                title="Mon compte"
              >
                {initials}
              </div>

              {dropOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 10px)",
                    right: 0,
                    width: 230,
                    background: "white",
                    borderRadius: 14,
                    border: "1px solid #e8eef8",
                    boxShadow: "0 8px 32px rgba(15,23,42,0.13)",
                    overflow: "hidden",
                    zIndex: 999,
                  }}
                >
                  {/* Header du dropdown */}
                  <div
                    style={{
                      background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
                      padding: "16px 16px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.2)",
                        color: "white",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 900,
                        fontSize: 18,
                        flexShrink: 0,
                        border: "2px solid rgba(255,255,255,0.35)",
                      }}
                    >
                      {initials}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: 13,
                          color: "white",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {email}
                      </div>
                      <div
                        style={{
                          marginTop: 4,
                          display: "inline-block",
                          background: "rgba(255,255,255,0.2)",
                          color: "white",
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 999,
                          border: "1px solid rgba(255,255,255,0.3)",
                        }}
                      >
                        {role}
                      </div>
                    </div>
                  </div>

                  {/* Logout */}
                  <div style={{ padding: "8px 8px" }}>
                    <button
                      onClick={() => { setDropOpen(false); onLogout(); }}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        borderRadius: 10,
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontWeight: 700,
                        fontSize: 13,
                        color: "#be123c",
                        textAlign: "left",
                        transition: "background 100ms",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#fff1f2")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <LogOut size={15} />
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenu scrollable */}
        <section style={S.page}>
          {(title || subtitle) && (
            <div style={S.pageHeader}>
              {title    && <h1 style={S.h1}>{title}</h1>}
              {subtitle && <div style={S.sub}>{subtitle}</div>}
            </div>
          )}
          {children}
        </section>
      </main>
    </div>
  );
}