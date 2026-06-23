// src/pages/admin/AdminLayout.jsx
import { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Users,
  Ticket,
  Calendar,
  Clock,
  Wrench,
  Server,
  LogOut,
  UserCircle2,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  Video,
} from "lucide-react";
import api from "../../api/axios";
import { logout, getUser } from "../../auth/auth";
import logoIDS from "../../assets/logo-ids.png";
import { Link } from "react-router-dom";
import { Image } from "lucide-react";
export default function AdminLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/user", { replace: true });
    }
  }, [user, navigate]);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  const [unreadAdminTickets, setUnreadAdminTickets] = useState(0);
  const [unreadReservations, setUnreadReservations] = useState(0);
  const [unreadAttendances, setUnreadAttendances] = useState(0);

  const items = useMemo(
    () => [
      { label: "Dashboard", path: "/admin", icon: LayoutGrid },
      { label: "Utilisateurs", path: "/admin/users", icon: Users },
      { label: "Tickets", path: "/admin/tickets", icon: Ticket },
      { label: "Machines", path: "/admin/machines", icon: Wrench },
      { label: "Réservations", path: "/admin/attendances", icon: Calendar },
      { label: "Présence", path: "/admin/presence", icon: Clock },
      { label: "Services", path: "/admin/service", icon: Server },
      { label: "Workshop", path: "/admin/workshop", icon: Wrench },
      { label: "Formations", path: "/admin/formations", icon: Calendar },
      { label: "Makerspace", path: "/admin/video", icon: Video },
      { label: "Messagerie", path: "/admin/chat", icon: MessageCircle },
      { label: "Gestion contenu", path: "/admin/cms", icon: MessageCircle },
       { label: "Présence Grand Fablab", path: "/admin/fablab-presence", icon: Clock },
       { label: "QR Grand Fablab", path: "/admin/fablab-qr", icon: Calendar },
       { label: "Réalisations", path: "/admin/realisations", icon: Image },
    ],
    []
  );

  const initials = (user?.first_name?.[0] || user?.email?.[0] || "A").toUpperCase();
  const email = user?.email || "admin@fablab.ma";
  const role = user?.role === "admin" ? "Administrateur" : user?.role || "Utilisateur";

  const loadBadges = useCallback(async () => {
    try {
      const t = await api.get("/admin/tickets-unread-count");
      setUnreadAdminTickets(t.data?.count || 0);

      const r = await api.get("/admin/reservations-unread-count");
      setUnreadReservations(r.data?.count || 0);

      const a = await api.get("/admin/attendances-unread-count");
      setUnreadAttendances(a.data?.count || 0);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    loadBadges();

    const interval = setInterval(() => {
      if (!document.hidden) loadBadges();
    }, 10000);

    const onFocus = () => loadBadges();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadBadges]);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 980;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };

    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onLogout = () => {
    logout();
    navigate("/");
  };

  const badgeForPath = (path) => {
    if (path === "/admin/tickets") return unreadAdminTickets;
    if (path === "/admin/attendances") return unreadReservations;
    if (path === "/admin/presence") return unreadAttendances;
    return 0;
  };

  const isActive = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  const SIDEBAR_WIDTH = 278;
  const SIDEBAR_COLLAPSED = 94;
  const currentSidebarWidth = isMobile
    ? SIDEBAR_WIDTH
    : sidebarOpen
    ? SIDEBAR_WIDTH
    : SIDEBAR_COLLAPSED;

  const C = {
    bg: "#f6f9fd",
    bgSoft: "#eef4fb",

    sidebarTop: "#eef5fb",
    sidebarBottom: "#e6eef7",

    border: "#d9e4ef",

    text: "#0f172a",
    textSoft: "#64748b",

    primary: "#0054A6",
    primarySoft: "#e8f1fb",
    primaryBorder: "#c7dbf3",

    accent: "#F39200",
    accentSoft: "#fff3e0",
    accentText: "#9a5b00",

    white: "#ffffff",
    danger: "#be123c",
  };

  const S = {
    app: {
      display: "flex",
      minHeight: "100vh",
      background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bgSoft} 100%)`,
      fontFamily: "Inter, system-ui, Arial, sans-serif",
      color: C.text,
    },

    sidebar: {
      width: currentSidebarWidth,
      minWidth: currentSidebarWidth,
      background: `linear-gradient(180deg, ${C.sidebarTop} 0%, ${C.sidebarBottom} 100%)`,
      borderRight: `1px solid ${C.border}`,
      position: "fixed",
      top: 0,
      left: 0,
      height: "100vh",
      overflowY: "auto",
      transition: "width 240ms ease, transform 240ms ease",
      zIndex: 120,
      boxShadow: "8px 0 24px rgba(15,23,42,0.04)",
      transform: isMobile ? (sidebarOpen ? "translateX(0)" : "translateX(-100%)") : "translateX(0)",
    },

    sidebarInner: {
      padding: 16,
      display: "flex",
      flexDirection: "column",
      height: "100%",
      boxSizing: "border-box",
    },

    brand: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 8px 18px 8px",
      marginBottom: 8,
    },

    brandLogoWrap: {
      width: 52,
      height: 52,
      minWidth: 52,
      borderRadius: 16,
      background: C.white,
      display: "grid",
      placeItems: "center",
      boxShadow: "0 10px 24px rgba(15,23,42,0.08)",
      border: "1px solid rgba(255,255,255,0.85)",
      overflow: "hidden",
    },

    brandLogo: {
      width: "100%",
      height: "100%",
      objectFit: "contain",
      display: "block",
    },

    brandTitleWrap: {
      overflow: "hidden",
      opacity: isMobile || sidebarOpen ? 1 : 0,
      width: isMobile || sidebarOpen ? "auto" : 0,
      transition: "all 200ms ease",
      whiteSpace: "nowrap",
    },

    brandTitle: {
      fontWeight: 900,
      fontSize: 17,
      color: C.text,
      lineHeight: 1.1,
      letterSpacing: -0.2,
    },

    brandSub: {
      marginTop: 4,
      fontSize: 12,
      color: C.textSoft,
      fontWeight: 600,
    },

    collapseRow: {
      display: "flex",
      justifyContent: isMobile ? "flex-end" : sidebarOpen ? "flex-end" : "center",
      marginBottom: 10,
    },

    collapseBtn: {
      width: 38,
      height: 38,
      borderRadius: 12,
      border: `1px solid ${C.border}`,
      background: "rgba(255,255,255,0.72)",
      color: "#334155",
      display: "grid",
      placeItems: "center",
      cursor: "pointer",
      transition: "all 160ms ease",
      boxShadow: "0 6px 14px rgba(15,23,42,0.04)",
    },

    sectionLabel: {
      fontSize: 11,
      fontWeight: 800,
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: 1.15,
      margin: isMobile || sidebarOpen ? "8px 10px 10px" : "8px 0 10px",
      textAlign: isMobile || sidebarOpen ? "left" : "center",
      transition: "all 200ms ease",
    },

    nav: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      flex: 1,
    },

    navItem: (active) => ({
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: isMobile || sidebarOpen ? "12px 14px" : "12px",
      borderRadius: 18,
      cursor: "pointer",
      background: active
        ? "linear-gradient(135deg, #fff7e8 0%, #eef5ff 100%)"
        : "transparent",
      border: active
        ? `1px solid ${C.primaryBorder}`
        : "1px solid transparent",
      color: active ? C.text : "#334155",
      transition: "all 180ms ease",
      boxShadow: active
        ? "0 10px 22px rgba(0,84,166,0.08)"
        : "none",
      justifyContent: isMobile || sidebarOpen ? "flex-start" : "center",
      position: "relative",
      minHeight: 52,
    }),

    navIconWrap: (active) => ({
      width: 34,
      height: 34,
      minWidth: 34,
      borderRadius: 12,
      display: "grid",
      placeItems: "center",
      background: active
        ? `linear-gradient(135deg, ${C.accent} 0%, #ffb84a 100%)`
        : "#f8fbff",
      color: active ? "#7a4600" : "#475569",
      border: "1px solid rgba(148,163,184,0.12)",
      transition: "all 180ms ease",
    }),

    navLabel: {
      fontSize: 14,
      fontWeight: 700,
      flex: 1,
      whiteSpace: "nowrap",
      overflow: "hidden",
      opacity: isMobile || sidebarOpen ? 1 : 0,
      width: isMobile || sidebarOpen ? "auto" : 0,
      transition: "all 180ms ease",
    },

    badge: {
      minWidth: 22,
      height: 22,
      padding: "0 7px",
      borderRadius: 999,
      background: `linear-gradient(135deg, ${C.accent} 0%, #ffb547 100%)`,
      color: "#7a4600",
      fontSize: 11,
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 6px 14px rgba(243,146,0,0.25)",
      opacity: isMobile || sidebarOpen ? 1 : 0,
      transform: isMobile || sidebarOpen ? "scale(1)" : "scale(0.8)",
      transition: "all 180ms ease",
    },

    activeArrow: {
      opacity: isMobile || sidebarOpen ? 0.7 : 0,
      transition: "all 180ms ease",
      color: C.accentText,
    },

    main: {
      marginLeft: isMobile ? 0 : currentSidebarWidth,
      flex: 1,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      minHeight: "100vh",
      transition: "margin-left 240ms ease",
    },

    topbar: {
      position: "fixed",
      top: 0,
      left: isMobile ? 0 : currentSidebarWidth,
      right: 0,
      height: 76,
      background: "rgba(246,249,253,0.88)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(148,163,184,0.14)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 24px",
      zIndex: 110,
      transition: "left 240ms ease",
    },

    topbarLeft: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      minWidth: 0,
    },

    mobileToggle: {
      width: 40,
      height: 40,
      borderRadius: 12,
      border: `1px solid ${C.border}`,
      background: "rgba(255,255,255,0.84)",
      display: "grid",
      placeItems: "center",
      cursor: "pointer",
      color: "#334155",
      boxShadow: "0 6px 12px rgba(15,23,42,0.04)",
    },

    topTitleWrap: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
    },

    topTitle: {
      fontSize: 19,
      fontWeight: 900,
      color: C.primary,
      letterSpacing: -0.25,
      lineHeight: 1.1,
    },

    topSub: {
      marginTop: 4,
      fontSize: 12,
      color: C.textSoft,
      fontWeight: 600,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },

    userBlock: {
      display: "flex",
      alignItems: "center",
      gap: 12,
    },

    userPill: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      background: "rgba(255,255,255,0.82)",
      border: `1px solid ${C.border}`,
      borderRadius: 999,
      padding: "7px 10px 7px 7px",
      boxShadow: "0 8px 18px rgba(15,23,42,0.04)",
    },

    avatar: {
      width: 40,
      height: 40,
      borderRadius: 999,
      background: `linear-gradient(135deg, ${C.accent} 0%, #ffb547 100%)`,
      color: "#7a4600",
      display: "grid",
      placeItems: "center",
      fontWeight: 900,
      fontSize: 15,
      cursor: "pointer",
      userSelect: "none",
      boxShadow: "0 8px 18px rgba(243,146,0,0.22)",
      transition: "transform 160ms ease",
    },

    userMeta: {
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
    },

    userMail: {
      fontSize: 13,
      fontWeight: 800,
      color: C.text,
      maxWidth: 180,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },

    userRole: {
      marginTop: 2,
      fontSize: 12,
      color: C.textSoft,
      fontWeight: 600,
    },

    page: {
      marginTop: 76,
      padding: 24,
      flex: 1,
      minWidth: 0,
    },

    pageHeader: {
      marginBottom: 20,
      animation: "fadeUp 0.4s ease",
    },

    h1: {
      margin: 0,
      fontSize: 28,
      fontWeight: 900,
      color: C.text,
      letterSpacing: -0.5,
    },

    sub: {
      marginTop: 8,
      color: C.textSoft,
      fontSize: 14,
      fontWeight: 500,
    },

    contentWrap: {
      background: "rgba(255,255,255,0.78)",
      border: `1px solid ${C.border}`,
      borderRadius: 28,
      padding: 24,
      boxShadow: "0 20px 40px rgba(15,23,42,0.04)",
      animation: "fadeUp 0.48s ease",
      minHeight: "calc(100vh - 150px)",
      position: "relative",
      overflow: "hidden",
    },

    contentAccent: {
      position: "absolute",
      top: -40,
      right: -40,
      width: 140,
      height: 140,
      borderRadius: "50%",
      background:
        "radial-gradient(circle, rgba(243,146,0,0.18) 0%, rgba(243,146,0,0.04) 55%, transparent 72%)",
      pointerEvents: "none",
    },

    dropdown: {
      position: "absolute",
      top: "calc(100% + 12px)",
      right: 0,
      width: 255,
      background: "rgba(255,255,255,0.95)",
      backdropFilter: "blur(16px)",
      border: `1px solid ${C.border}`,
      borderRadius: 22,
      overflow: "hidden",
      boxShadow: "0 20px 40px rgba(15,23,42,0.10)",
      zIndex: 999,
      animation: "scaleIn 0.18s ease",
    },

    dropdownTop: {
      padding: 18,
      background: "linear-gradient(135deg, #fff7e8 0%, #eef5ff 100%)",
      borderBottom: `1px solid ${C.border}`,
    },

    dropEmail: {
      fontWeight: 800,
      fontSize: 13,
      color: C.text,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },

    dropRole: {
      marginTop: 6,
      display: "inline-block",
      padding: "4px 10px",
      borderRadius: 999,
      background: C.accentSoft,
      color: C.accentText,
      fontSize: 11,
      fontWeight: 800,
    },

    dropdownBody: {
      padding: 8,
    },

    menuBtn: {
      width: "100%",
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "12px 12px",
      border: "none",
      background: "transparent",
      borderRadius: 14,
      cursor: "pointer",
      fontSize: 13,
      fontWeight: 700,
      color: C.text,
      textAlign: "left",
      transition: "all 150ms ease",
    },

    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(15,23,42,0.20)",
      zIndex: 115,
    },
  };

  return (
    <>
      <style>
        {`
          @keyframes fadeUp {
            from {
              opacity: 0;
              transform: translateY(12px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes scaleIn {
            from {
              opacity: 0;
              transform: translateY(-6px) scale(0.98);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          * {
            box-sizing: border-box;
          }

          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }

          ::-webkit-scrollbar-thumb {
            background: rgba(148, 163, 184, 0.35);
            border-radius: 999px;
          }

          ::-webkit-scrollbar-track {
            background: transparent;
          }
        `}
      </style>

      <div style={S.app}>
        {isMobile && sidebarOpen && (
          <div style={S.overlay} onClick={() => setSidebarOpen(false)} />
        )}

        <aside style={S.sidebar}>
          <div style={S.sidebarInner}>
            <div style={S.brand}>
              <div style={S.brandLogoWrap}>
                <img src={logoIDS} alt="IDS Logo" style={S.brandLogo} />
              </div>

              <div style={S.brandTitleWrap}>
                <div style={S.brandTitle}>FabLab IDS</div>
                <div style={S.brandSub}>Incubateur Digital Solidaire</div>
              </div>
            </div>

            <div style={S.collapseRow}>
              <button
                style={S.collapseBtn}
                onClick={() => setSidebarOpen((s) => !s)}
                title={sidebarOpen ? "Réduire le menu" : "Ouvrir le menu"}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#ffffff";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.72)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
              </button>
            </div>

            <div style={S.sectionLabel}>
              {isMobile || sidebarOpen ? "Administration" : "•••"}
            </div>

            <nav style={S.nav}>
              {items.map((it) => {
                const active = isActive(it.path);
                const Icon = it.icon;
                const badge = badgeForPath(it.path);

                return (
                  <div
                    key={it.path}
                    style={S.navItem(active)}
                    onClick={() => {
                      navigate(it.path);
                      if (isMobile) setSidebarOpen(false);
                    }}
                    title={!sidebarOpen && !isMobile ? it.label : ""}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = "rgba(255,255,255,0.72)";
                        e.currentTarget.style.transform = "translateX(2px)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.transform = "translateX(0)";
                      }
                    }}
                  >
                    <div style={S.navIconWrap(active)}>
                      <Icon size={17} />
                    </div>

                    <span style={S.navLabel}>{it.label}</span>

                    {badge > 0 && <span style={S.badge}>{badge}</span>}

                    {active && (isMobile || sidebarOpen) && (
                      <ChevronRight size={16} style={S.activeArrow} />
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </aside>

        <main style={S.main}>
          <header style={S.topbar}>
            <div style={S.topbarLeft}>
              <button
                style={S.mobileToggle}
                onClick={() => setSidebarOpen((s) => !s)}
                title="Menu"
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.84)";
                }}
              >
                {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
              </button>

              <div style={S.topTitleWrap}>
                <div style={S.topTitle}>Gestion FabLab IDS</div>
                <div style={S.topSub}>Espace administrateur</div>
              </div>
            </div>

            <div style={S.userBlock}>
              <div ref={dropRef} style={{ position: "relative" }}>
                <div style={S.userPill}>
                  <div
                    style={S.avatar}
                    onClick={() => setDropOpen((o) => !o)}
                    title="Mon compte"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "scale(1.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "scale(1)";
                    }}
                  >
                    {initials}
                  </div>

                  {!isMobile && (
                    <div style={S.userMeta}>
                      <div style={S.userMail}>{email}</div>
                      <div style={S.userRole}>{role}</div>
                    </div>
                  )}
                </div>

                {dropOpen && (
                  <div style={S.dropdown}>
                    <div style={S.dropdownTop}>
                      <div style={S.dropEmail}>{email}</div>
                      <div style={S.dropRole}>{role}</div>
                    </div>

                    <div style={S.dropdownBody}>
                      <button
                        onClick={() => {
                          setDropOpen(false);
                          navigate("/admin/me");
                        }}
                        style={S.menuBtn}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#f8fbff";
                          e.currentTarget.style.transform = "translateX(2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.transform = "translateX(0)";
                        }}
                      >
                        <UserCircle2 size={16} />
                        Mon profil
                      </button>

                      <button
                        onClick={() => {
                          setDropOpen(false);
                          onLogout();
                        }}
                        style={{ ...S.menuBtn, color: C.danger }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#fff1f2";
                          e.currentTarget.style.transform = "translateX(2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.transform = "translateX(0)";
                        }}
                      >
                        <LogOut size={16} />
                        Se déconnecter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <section style={S.page}>
            {(title || subtitle) && (
              <div style={S.pageHeader}>
                {title && <h1 style={S.h1}>{title}</h1>}
                {subtitle && <div style={S.sub}>{subtitle}</div>}
              </div>
            )}

            <div style={S.contentWrap}>
              <div style={S.contentAccent} />
              {children}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}