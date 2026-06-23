import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import slide1 from "../assets/fablab-login.jpg";
import slide2 from "../assets/fablab-login-4.jpg";
import slide3 from "../assets/fablab-login-5.jpg";
import slide4 from "../assets/fablab-login-6.jpg";
import slide5 from "../assets/fablab-login-7.jpg";
import slide6 from "../assets/fablab-login-8.jpg";
import slide7 from "../assets/fablab-login-9.jpg";
import slide8 from "../assets/fablab-login-10.jpg";
import slide9 from "../assets/fablab-login-11.jpg";
import slide10 from "../assets/fablab-login-12.jpg";
import logoIds from "../assets/logo-ids.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [msg, setMsg] = useState("");
  const [isSuccessMsg, setIsSuccessMsg] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpData, setSignUpData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    competence: "",
    statut_juridique: "",
    password: "",
    password_confirmation: "",
  });

  const navigate = useNavigate();
  const location = useLocation();

  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const redirect = params.get("redirect");
  const fromScan = params.get("fromScan") === "1";
  const fromPresence = params.get("fromPresence") === "1";

  const slides = [
    slide1,
    slide2,
    slide3,
    slide4,
    slide5,
    slide6,
    slide7,
    slide8,
    slide9,
    slide10,
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [slides.length]);

  useEffect(() => {
    if (params.get("verified") === "true") {
      setMsg("Votre adresse e-mail a été vérifiée avec succès ! Votre compte est en attente d'approbation administrative.");
      setIsSuccessMsg(true);
    } else if (params.get("error") === "invalid_signature") {
      setMsg("Le lien de vérification d'email est invalide ou a expiré.");
      setIsSuccessMsg(false);
    } else if (params.get("error")) {
      setMsg("Erreur lors de la validation de votre adresse e-mail.");
      setIsSuccessMsg(false);
    }
  }, [params]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setIsSuccessMsg(false);
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      if (redirect) {
        if (redirect.startsWith("/")) {
          navigate(redirect, { replace: true });
        } else {
          window.location.replace(redirect);
        }
        return;
      }

      if (res.data.user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/user", { replace: true });
      }
    } catch (err) {
      setMsg(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          "Identifiants incorrects"
      );
      setIsSuccessMsg(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setIsSuccessMsg(false);
    setLoading(true);

    if (signUpData.password !== signUpData.password_confirmation) {
      setMsg("Les mots de passe ne correspondent pas.");
      setLoading(false);
      return;
    }

    try {
      const res = await api.post("/auth/register", signUpData);
      setMsg(res.data.message || "Inscription réussie ! Veuillez vérifier vos e-mails pour activer votre compte.");
      setIsSuccessMsg(true);
      setSignUpData({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        address: "",
        competence: "",
        statut_juridique: "",
        password: "",
        password_confirmation: "",
      });
      setIsSignUp(false);
    } catch (err) {
      setMsg(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          Object.values(err?.response?.data?.errors || {}).flat()[0] ||
          err?.message ||
          "Erreur lors de l'inscription"
      );
      setIsSuccessMsg(false);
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
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          height: 100% !important;
          overflow: ${isMobile ? "auto" : "hidden"} !important;
        }

        .login-page {
          height: ${isMobile ? "auto" : "100vh"} !important;
          min-height: 100vh !important;
          display: grid;
          grid-template-columns: ${isMobile ? "1fr" : "1.1fr 0.9fr"};
          font-family: 'DM Sans', system-ui, sans-serif;
          background: #060d1a;
          overflow: ${isMobile ? "visible" : "hidden"} !important;
        }

        .login-left {
          position: relative;
          overflow: hidden;
          min-height: ${isMobile ? "260px" : "100vh"};
        }

        .login-left-bg-slider {
          position: absolute;
          inset: 0;
        }

        .login-left-bg {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          opacity: 0;
          transform: scale(1.06);
          transition: opacity 1s ease, transform 3s ease;
        }

        .login-left-bg.active {
          opacity: 1;
          transform: scale(1.12);
        }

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

        .login-left-accent {
          position: absolute;
          top: 0;
          right: -1px;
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

        .login-brand {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .login-logo {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: white;
          display: grid;
          place-items: center;
          box-shadow: 0 8px 24px rgba(0, 84, 166, 0.25);
          flex-shrink: 0;
          overflow: hidden;
          padding: 6px;
        }

        .login-logo img {
          width: 100%;
          height: 100%;
          object-fit: contain;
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

        .login-hero {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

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
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #f39200;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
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
          width: 5px;
          height: 5px;
          border-radius: 999px;
          background: #f39200;
        }

        .login-credit {
          font-size: 11px;
          color: rgba(255,255,255,0.3);
          font-weight: 500;
        }

        .login-right {
          background: #f5f7fb;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: ${isMobile ? "flex-start" : "center"};
          padding: ${isMobile ? "32px 20px" : "40px 32px"};
          position: relative;
          overflow: ${isMobile ? "visible" : "hidden"} !important;
          height: ${isMobile ? "auto" : "100vh"} !important;
        }

        .login-right::before {
          content: '';
          position: absolute;
          top: -120px;
          right: -120px;
          width: 400px;
          height: 400px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(0,84,166,0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .login-right::after {
          content: '';
          position: absolute;
          bottom: -80px;
          left: -80px;
          width: 300px;
          height: 300px;
          border-radius: 999px;
          background: radial-gradient(circle, rgba(243,146,0,0.07) 0%, transparent 70%);
          pointer-events: none;
        }

        .login-card {
          position: relative;
          z-index: 1;
          width: min(${isSignUp ? "560px" : "420px"}, 100%);
          background: white;
          border-radius: 22px;
          border: 1px solid #e8eef8;
          box-shadow:
            0 0 0 1px rgba(0,84,166,0.04),
            0 24px 60px rgba(15,23,42,0.10),
            0 8px 24px rgba(15,23,42,0.06);
          padding: ${isSignUp ? "28px 24px" : "36px 32px"};
          transition: width 0.2s ease, padding 0.2s ease;
        }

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

        .login-alert-success {
          margin-top: 16px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid #bbf7d0;
          background: #f0fdf4;
          color: #15803d;
          font-weight: 700;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .login-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .login-form-full {
          grid-column: span 2;
        }

        .login-toggle-link {
          margin-top: 16px;
          text-align: center;
          font-size: 13px;
          font-weight: 600;
          color: #0054a6;
          cursor: pointer;
          transition: color 120ms;
        }

        .login-toggle-link:hover {
          color: #f39200;
          text-decoration: underline;
        }

        .login-form { margin-top: 24px; display: grid; gap: ${isSignUp ? "12px" : "16px"}; }

        .login-field { display: grid; gap: 6px; }

        .login-label {
          font-size: 11px;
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
          height: ${isSignUp ? "42px" : "48px"};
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

        .login-btn {
          margin-top: 6px;
          height: ${isSignUp ? "46px" : "50px"};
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

        .login-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 999px;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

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
          width: 5px;
          height: 5px;
          border-radius: 999px;
          background: #22c55e;
        }
      `}</style>

      <div className="login-page">
        {!isMobile && (
          <div className="login-left">
            <div className="login-left-bg-slider">
              {slides.map((img, index) => (
                <div
                  key={index}
                  className={`login-left-bg ${activeSlide === index ? "active" : ""}`}
                  style={{ backgroundImage: `url(${img})` }}
                />
              ))}
            </div>

            <div className="login-left-overlay" />
            <div className="login-left-accent" />

            <div className="login-left-content">
              <div className="login-brand">
                <div className="login-logo">
                  <img src={logoIds} alt="Logo Incubateur Digital Solidaire" />
                </div>
                <div>
                  <div className="login-brand-name">FabLab Manager</div>
                  <div className="login-brand-sub">Gestion · Réservations · Support</div>
                </div>
              </div>

              <div className="login-hero">
                <div className="login-eyebrow">
                  <span className="login-eyebrow-dot" />
                  Plateforme en ligne
                </div>

                <h1 className="login-headline">
                  Bienvenue au
                  <br />
                  <span className="login-headline-accent">Fablab IDS</span>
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

              <div className="login-credit">© 2026 FabLab IDS · Accès sécurisé</div>
            </div>
          </div>
        )}

        <div className="login-right">
          <div className="login-card">
            <div className="login-card-bar" />

            {!isSignUp && (
              <>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    marginBottom: 24,
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 18,
                      background: "white",
                      display: "grid",
                      placeItems: "center",
                      boxShadow: "0 8px 24px rgba(0,84,166,0.18)",
                      border: "1px solid #e8eef8",
                      padding: 8,
                    }}
                  >
                    <img
                      src={logoIds}
                      alt="Logo IDS"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontFamily: "'Sora', sans-serif",
                        fontWeight: 900,
                        fontSize: 18,
                        color: "#0f172a",
                        letterSpacing: "-0.3px",
                      }}
                    >
                      FabLab IDS
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#94a3b8",
                        fontWeight: 600,
                        marginTop: 2,
                      }}
                    >
                      Incubateur Digital Solidaire (IDS) - Salé
                    </div>
                  </div>
                </div>

                <div style={{ height: 1, background: "#f1f5f9", marginBottom: 22 }} />
              </>
            )}

            <div className="login-card-title" style={{ textAlign: "center" }}>
              {isSignUp ? "Créer un compte" : "Connexion"}
            </div>
            <div className="login-card-sub" style={{ textAlign: "center" }}>
              {isSignUp
                ? "Remplissez les informations ci-dessous pour vous inscrire."
                : "Entrez vos identifiants pour accéder à votre espace."}
            </div>

            {msg && (
              <div className={isSuccessMsg ? "login-alert-success" : "login-alert"}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {msg}
              </div>
            )}

            {!isSignUp ? (
              <form onSubmit={handleSubmit} className="login-form">
                <div className="login-field">
                  <label className="login-label">Adresse email</label>
                  <div className="login-input-wrap">
                    <svg className="login-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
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

                <div className="login-field">
                  <label className="login-label">Mot de passe</label>
                  <div className="login-input-wrap">
                    <svg className="login-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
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
                    <button
                      type="button"
                      className="login-eye"
                      onClick={() => setShowPwd((s) => !s)}
                    >
                      {showPwd ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <button className="login-btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="login-spinner" />
                      Connexion en cours...
                    </>
                  ) : (
                    <>
                      Se connecter
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </button>
                <div className="login-toggle-link" onClick={() => { setIsSignUp(true); setMsg(""); }}>
                  Pas encore de compte ? S'inscrire
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="login-form">
                <div className="login-form-grid">
                  <div className="login-field">
                    <label className="login-label">Prénom</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="text"
                        placeholder="John"
                        value={signUpData.first_name}
                        onChange={(e) => setSignUpData({ ...signUpData, first_name: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Nom</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="text"
                        placeholder="Doe"
                        value={signUpData.last_name}
                        onChange={(e) => setSignUpData({ ...signUpData, last_name: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Adresse email</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="email"
                        placeholder="email@exemple.com"
                        value={signUpData.email}
                        onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Téléphone</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="tel"
                        placeholder="06 12 34 56 78"
                        value={signUpData.phone}
                        onChange={(e) => setSignUpData({ ...signUpData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="login-field login-form-full">
                    <label className="login-label">Adresse</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="text"
                        placeholder="Votre adresse"
                        value={signUpData.address}
                        onChange={(e) => setSignUpData({ ...signUpData, address: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Compétence</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="text"
                        placeholder="Impression 3D, Laser..."
                        value={signUpData.competence}
                        onChange={(e) => setSignUpData({ ...signUpData, competence: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Statut Juridique</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="text"
                        placeholder="Étudiant, Auto-entrepreneur..."
                        value={signUpData.statut_juridique}
                        onChange={(e) => setSignUpData({ ...signUpData, statut_juridique: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Mot de passe</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="password"
                        placeholder="••••••••"
                        value={signUpData.password}
                        onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label className="login-label">Confirmer</label>
                    <div className="login-input-wrap">
                      <input
                        className="login-input"
                        type="password"
                        placeholder="••••••••"
                        value={signUpData.password_confirmation}
                        onChange={(e) => setSignUpData({ ...signUpData, password_confirmation: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                <button className="login-btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="login-spinner" />
                      Création du compte...
                    </>
                  ) : (
                    <>
                      S'inscrire
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </button>

                <div className="login-toggle-link" onClick={() => { setIsSignUp(false); setMsg(""); }}>
                  Déjà inscrit ? Se connecter
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}