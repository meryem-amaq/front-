import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import labImg from "../assets/fablab-login.jpg";

export default function Login() {
  const [email,    setEmail]    = useState("admin@local.test");
  const [password, setPassword] = useState("");
  const [showPwd,  setShowPwd]  = useState(false);
  const [msg,      setMsg]      = useState("");
  const [loading,  setLoading]  = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (res.data.user.role === "admin") navigate("/admin");
      else navigate("/user");
    } catch (err) {
      setMsg(
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Identifiants incorrects"
      );
    } finally {
      setLoading(false);
    }
  };

  const isMobile = typeof window !== "undefined" && window.innerWidth < 900;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800;900&family=DM+Sans:wght@400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .login-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: ${isMobile ? "1fr" : "1.1fr 0.9fr"};
          font-family: 'DM Sans', system-ui, sans-serif;
          background: #060d1a;
        }

        /* ── LEFT ── */
        .login-left {
          position: relative;
          overflow: hidden;
          min-height: ${isMobile ? "260px" : "100vh"};
        }

        .login-left-bg {
          position: absolute;
          inset: 0;
          background-image: url(${labImg});
          background-size: cover;
          background-position: center;
          transform: scale(1.03);
          transition: transform 8s ease;
        }

        .login-left-bg:hover { transform: scale(1.06); }

        .login-left-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            rgba(6, 13, 26, 0.92) 0%,
            rgba(6, 13, 26, 0.65) 45%,
            rgba(6, 13, 26, 0.30) 100%
          );
        }

        /* Diagonal accent bar */
        .login-left-accent {
          position: absolute;
          top: 0; right: -1px;
          width: 5px;
          height: 100%;
          background: linear-gradient(180deg, #0054a6 0%, #f39200 50%, #0054a6 100%);
          opacity: 0.9;
        }

        .login-left-content {
          position: relative;
          z-index: 2;
          height: 100%;
          padding: ${isMobile ? "28px 24px" : "40px"};
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: white;
        }

        /* Brand */
        .login-brand {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .login-logo {
          width: 48px; height: 48px;
          border-radius: 14px;
          background: linear-gradient(135deg, #0054a6 0%, #1a7ae8 100%);
          display: grid;
          place-items: center;
          font-family: 'Sora', sans-serif;
          font-weight: 900;
          font-size: 17px;
          color: white;
          box-shadow: 0 8px 24px rgba(0, 84, 166, 0.45);
          flex-shrink: 0;
          letter-spacing: -0.5px;
        }

        .login-brand-name {
          font-family: 'Sora', sans-serif;
          font-weight: 800;
          font-size: 17px;
          line-height: 1.1;
          letter-spacing: -0.3px;
        }

        .login-brand-sub {
          font-size: 12px;
          color: rgba(255,255,255,0.55);
          font-weight: 500;
          margin-top: 3px;
        }

        /* Hero text */
        .login-hero { display: flex; flex-direction: column; gap: 14px; }

        .login-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(0, 84, 166, 0.22);
          border: 1px solid rgba(0, 84, 166, 0.4);
          color: #7ab8f5;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          width: fit-content;
        }

        .login-eyebrow-dot {
          width: 6px; height: 6px;
          border-radius: 999px;
          background: #f39200;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.8); }
        }

        .login-headline {
          font-family: 'Sora', sans-serif;
          font-size: ${isMobile ? "32px" : "48px"};
          font-weight: 900;
          line-height: 1.05;
          letter-spacing: -1px;
          color: white;
        }

        .login-headline-accent {
          background: linear-gradient(90deg, #f39200, #ffba42);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .login-subline {
          color: rgba(255,255,255,0.65);
          font-size: 14px;
          line-height: 1.7;
          font-weight: 400;
          max-width: 440px;
        }

        .login-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 4px;
        }

        .login-chip {
          display: flex;
          align-items: center;
          gap: 6px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.06);
          backdrop-filter: blur(8px);
          padding: 7px 13px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          color: rgba(255,255,255,0.85);
          transition: all 150ms;
          cursor: default;
        }

        .login-chip:hover {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.22);
        }

        .login-chip-dot {
          width: 5px; height: 5px;
          border-radius: 999px;
          background: #f39200;
        }

        .login-credit {
          font-size: 11px;
          color: rgba(255,255,255,0.3);
          font-weight: 500;
        }

        /* ── RIGHT ── */
        .login-right {
          background: #f5f7fb;
          display: grid;
          place-items: center;
          padding: ${isMobile ? "32px 20px" : "40px 32px"};
          position: relative;
          overflow: hidden;
        }

        /* Decorative circles */
        .login-right::before {
          content: '';
          position: absolute;
          top: -120px; right: -120px;
          width: 400px; height: 400px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(0,84,166,0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .login-right::after {
          content: '';
          position: absolute;
          bottom: -80px; left: -80px;
          width: 300px; height: 300px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(243,146,0,0.07) 0%, transparent 70%);
          pointer-events: none;
        }

        .login-card {
          position: relative;
          z-index: 1;
          width: min(420px, 100%);
          background: white;
          border-radius: 22px;
          border: 1px solid #e8eef8;
          box-shadow:
            0 0 0 1px rgba(0,84,166,0.04),
            0 24px 60px rgba(15,23,42,0.10),
            0 8px 24px rgba(15,23,42,0.06);
          padding: 36px 32px;
        }

        /* Card top bar */
        .login-card-bar {
          height: 4px;
          border-radius: 999px;
          background: linear-gradient(90deg, #0054a6, #f39200);
          margin-bottom: 28px;
        }

        .login-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 24px;
          font-weight: 900;
          color: #0f172a;
          letter-spacing: -0.5px;
        }

        .login-card-sub {
          margin-top: 6px;
          color: #64748b;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
        }

        /* Alert */
        .login-alert {
          margin-top: 16px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid #fecaca;
          background: #fff1f2;
          color: #be123c;
          font-weight: 700;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        /* Form */
        .login-form { margin-top: 24px; display: grid; gap: 16px; }

        .login-field { display: grid; gap: 7px; }

        .login-label {
          font-size: 12px;
          font-weight: 800;
          color: #374151;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .login-input-wrap {
          display: flex;
          align-items: center;
          border: 1.5px solid #e5e7eb;
          border-radius: 12px;
          padding: 0 14px;
          background: #fafafa;
          transition: border-color 150ms, box-shadow 150ms;
          height: 48px;
          gap: 10px;
        }

        .login-input-wrap:focus-within {
          border-color: #0054a6;
          box-shadow: 0 0 0 3px rgba(0,84,166,0.10);
          background: white;
        }

        .login-input-icon { color: #94a3b8; flex-shrink: 0; }

        .login-input {
          flex: 1;
          border: none;
          outline: none;
          background: transparent;
          font-family: 'DM Sans', system-ui, sans-serif;
          font-weight: 600;
          font-size: 14px;
          color: #0f172a;
        }

        .login-eye {
          background: none;
          border: none;
          cursor: pointer;
          color: #94a3b8;
          padding: 0;
          display: grid;
          place-items: center;
          transition: color 120ms;
        }

        .login-eye:hover { color: #0054a6; }

        /* Submit button */
        .login-btn {
          margin-top: 6px;
          height: 50px;
          border: none;
          border-radius: 13px;
          background: linear-gradient(135deg, #0054a6 0%, #1a7ae8 100%);
          color: white;
          font-family: 'Sora', sans-serif;
          font-weight: 800;
          font-size: 15px;
          letter-spacing: -0.2px;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(0,84,166,0.30);
          transition: transform 120ms, box-shadow 120ms, opacity 120ms;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 12px 32px rgba(0,84,166,0.36);
        }

        .login-btn:active:not(:disabled) {
          transform: translateY(0);
          box-shadow: 0 6px 16px rgba(0,84,166,0.25);
        }

        .login-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Spinner */
        .login-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 999px;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* Divider */
        .login-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 6px;
        }

        .login-divider-line {
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }

        .login-divider-text {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 600;
        }

        .login-secure {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 600;
          margin-top: 4px;
        }

        .login-secure-dot {
          width: 5px; height: 5px;
          border-radius: 999px;
          background: #22c55e;
        }
      `}</style>

      <div className="login-page">

        {/* ── LEFT : Photo + Hero ── */}
        {!isMobile && (
          <div className="login-left">
            <div className="login-left-bg" />
            <div className="login-left-overlay" />
            <div className="login-left-accent" />

            <div className="login-left-content">
              {/* Brand */}
              <div className="login-brand">
                <div className="login-logo">FL</div>
                <div>
                  <div className="login-brand-name">FabLab Manager</div>
                  <div className="login-brand-sub">Gestion · Réservations · Support</div>
                </div>
              </div>

              {/* Hero */}
              <div className="login-hero">
                <div className="login-eyebrow">
                  <span className="login-eyebrow-dot" />
                  Plateforme en ligne
                </div>

                <h1 className="login-headline">
                  Bienvenue au<br />
                  <span className="login-headline-accent">Makerspace IDS</span>
                </h1>

                <p className="login-subline">
                  Accédez à votre espace personnel pour gérer vos réservations,
                  consulter le planning machines, soumettre des tickets et
                  suivre vos présences en temps réel.
                </p>

                <div className="login-chips">
                  {["Planning", "Tickets", "Machines", "Présences", "Makerspace"].map((c) => (
                    <div key={c} className="login-chip">
                      <span className="login-chip-dot" />
                      {c}
                    </div>
                  ))}
                </div>
              </div>

              <div className="login-credit">© 2026 FabLab IDS  · Accès sécurisé</div>
            </div>
          </div>
        )}

        {/* ── RIGHT : Form ── */}
        <div className="login-right">
          <div className="login-card">
            <div className="login-card-bar" />

            {/* Logo FabLab IDS */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: 24,
              gap: 10,
            }}>
              <div style={{
                width: 60, height: 60,
                borderRadius: 18,
                background: "linear-gradient(135deg, #0054a6 0%, #1a7ae8 100%)",
                display: "grid",
                placeItems: "center",
                boxShadow: "0 8px 24px rgba(0,84,166,0.30)",
              }}>
                <span style={{
                  fontFamily: "'Sora', sans-serif",
                  fontWeight: 900,
                  fontSize: 20,
                  color: "white",
                  letterSpacing: "-0.5px",
                }}>FL</span>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{
                  fontFamily: "'Sora', sans-serif",
                  fontWeight: 900,
                  fontSize: 18,
                  color: "#0f172a",
                  letterSpacing: "-0.3px",
                }}>FabLab IDS</div>
                <div style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  fontWeight: 600,
                  marginTop: 2,
                }}>Incubateur Digital Solidaire (IDS) - Salé </div>
              </div>
            </div>

            <div style={{ height: 1, background: "#f1f5f9", marginBottom: 22 }} />

            <div className="login-card-title" style={{ textAlign: "center" }}>Connexion</div>
            <div className="login-card-sub" style={{ textAlign: "center" }}>
              Entrez vos identifiants pour accéder à votre espace.
            </div>

            {msg && (
              <div className="login-alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {msg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              {/* Email */}
              <div className="login-field">
                <label className="login-label">Adresse email</label>
                <div className="login-input-wrap">
                  <svg className="login-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  <input
                    className="login-input"
                    type="email"
                    placeholder="email@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-field">
                <label className="login-label">Mot de passe</label>
                <div className="login-input-wrap">
                  <svg className="login-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <input
                    className="login-input"
                    type={showPwd ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button type="button" className="login-eye" onClick={() => setShowPwd((s) => !s)}>
                    {showPwd ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button className="login-btn" type="submit" disabled={loading}>
                {loading ? (
                  <><div className="login-spinner" /> Connexion en cours...</>
                ) : (
                  <>
                    Se connecter
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </button>

              <div className="login-secure">
                <span className="login-secure-dot" />
                Connexion sécurisée · SSL/TLS chiffré
              </div>
            </form>
          </div>
        </div>

      </div>
    </>
  );
}