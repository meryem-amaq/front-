// src/pages/user/MyProfile.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Lock,
  ShieldCheck,
  User2,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Scale,
  BadgeCheck,
  CalendarDays,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import api from "../../api/axios";

export default function MyProfile() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  const [current_password, setCurrent] = useState("");
  const [new_password, setNew] = useState("");
  const [new_password_confirmation, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const fullName = useMemo(() => {
    if (!me) return "—";
    return `${me.first_name || ""} ${me.last_name || ""}`.trim() || me.email;
  }, [me]);

  const initials = useMemo(() => {
    if (!me) return "U";
    const a = (me.first_name?.[0] || me.email?.[0] || "U").toUpperCase();
    const b = (me.last_name?.[0] || "").toUpperCase();
    return (a + b).slice(0, 2);
  }, [me]);

  const roleLabel = (role) => (role === "admin" ? "Administrateur" : "Utilisateur");

  const loadMe = async () => {
    setLoading(true);
    try {
      const res = await api.get("/me");
      setMe(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMe();
  }, []);

  const submitPassword = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    if (new_password !== new_password_confirmation) {
      setMsg({
        type: "error",
        text: "La confirmation ne correspond pas au nouveau mot de passe.",
      });
      return;
    }

    setSaving(true);
    try {
      await api.post("/me/change-password", {
        current_password,
        new_password,
        new_password_confirmation,
      });

      setMsg({ type: "success", text: "Mot de passe changé avec succès." });
      setCurrent("");
      setNew("");
      setConfirm("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (err) {
      const text =
        err?.response?.data?.message ||
        (err?.response?.status === 422
          ? "Vérifie les champs saisis et les règles du mot de passe."
          : "Erreur serveur.");
      setMsg({ type: "error", text });
    } finally {
      setSaving(false);
    }
  };

  const S = {
    page: {
      display: "grid",
      gap: 18,
    },

    hero: {
      position: "relative",
      overflow: "hidden",
      background: "linear-gradient(135deg, #ffffff 0%, #f8fbfd 100%)",
      border: "1px solid #e3edf4",
      borderRadius: 24,
      padding: 22,
      boxShadow: "0 14px 30px rgba(15,23,42,0.05)",
      animation: "fadeUp .4s ease",
    },

    heroGlow: {
      position: "absolute",
      top: -35,
      right: -30,
      width: 140,
      height: 140,
      borderRadius: "50%",
      background:
        "radial-gradient(circle, rgba(250,204,21,0.18) 0%, rgba(56,189,248,0.08) 45%, transparent 72%)",
      pointerEvents: "none",
    },

    heroRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 18,
      flexWrap: "wrap",
    },

    heroLeft: {
      display: "flex",
      alignItems: "center",
      gap: 16,
      minWidth: 0,
    },

    avatar: {
      width: 72,
      height: 72,
      borderRadius: 24,
      display: "grid",
      placeItems: "center",
      fontWeight: 950,
      fontSize: 24,
      background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
      color: "white",
      boxShadow: "0 12px 28px rgba(37,99,235,0.25)",
      flexShrink: 0,
    },

    heroName: {
      fontWeight: 950,
      fontSize: 24,
      color: "#0f172a",
      lineHeight: 1.1,
    },

    heroEmail: {
      marginTop: 6,
      color: "#64748b",
      fontWeight: 700,
      fontSize: 14,
      wordBreak: "break-word",
    },

    badgeRow: {
      marginTop: 12,
      display: "flex",
      gap: 10,
      flexWrap: "wrap",
    },

    badge: (bg, border, color) => ({
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 12px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 900,
      background: bg,
      border: `1px solid ${border}`,
      color,
      whiteSpace: "nowrap",
    }),

    mainGrid: {
      display: "grid",
      gridTemplateColumns: "1.05fr 1fr",
      gap: 18,
      alignItems: "start",
    },

    card: {
      background: "white",
      border: "1px solid #e3edf4",
      borderRadius: 22,
      boxShadow: "0 12px 24px rgba(15,23,42,0.04)",
      overflow: "hidden",
      animation: "fadeUp .5s ease",
    },

    cardBody: {
      padding: 18,
    },

    title: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontSize: 17,
      fontWeight: 950,
      color: "#0f172a",
    },

    sub: {
      marginTop: 8,
      fontSize: 13,
      color: "#64748b",
      lineHeight: 1.6,
      fontWeight: 600,
    },

    infoList: {
      marginTop: 16,
      display: "grid",
      gap: 10,
    },

    grid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12,
      marginTop: 16,
    },

    form: {
      display: "grid",
      gap: 12,
      marginTop: 16,
    },

    inputWrap: {
      position: "relative",
    },

    eyeBtn: {
      position: "absolute",
      right: 10,
      top: "50%",
      transform: "translateY(-50%)",
      border: "none",
      background: "transparent",
      cursor: "pointer",
      padding: 6,
      borderRadius: 10,
      color: "#334155",
    },

    input: {
      width: "100%",
      padding: "13px 44px 13px 13px",
      borderRadius: 14,
      border: "1px solid #e5edf5",
      outline: "none",
      fontSize: 14,
      fontWeight: 800,
      color: "#0f172a",
      background: "#fbfdff",
      transition: "all .15s ease",
      boxSizing: "border-box",
    },

    row: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12,
    },

    btn: {
      marginTop: 4,
      height: 46,
      borderRadius: 14,
      border: "none",
      cursor: "pointer",
      fontWeight: 900,
      fontSize: 14,
      color: "#8a5a00",
      background: "linear-gradient(135deg, #fff8db 0%, #fff1b8 100%)",
      boxShadow: "0 10px 22px rgba(250,204,21,0.16)",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      opacity: saving ? 0.7 : 1,
      transition: "all .16s ease",
    },

    alert: (type) => ({
      borderRadius: 14,
      padding: "11px 13px",
      fontSize: 13,
      fontWeight: 800,
      border: "1px solid",
      borderColor: type === "success" ? "#bbf7d0" : "#fecaca",
      background: type === "success" ? "#f0fdf4" : "#fff1f2",
      color: type === "success" ? "#166534" : "#9f1239",
    }),

    skeleton: {
      height: 14,
      borderRadius: 10,
      background: "#eef2ff",
    },
  };

  if (loading) {
    return (
      <>
        <style>
          {`
            @keyframes fadeUp {
              from {
                opacity: 0;
                transform: translateY(10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}
        </style>

        <div style={S.page}>
          <div style={S.hero}>
            <div style={S.heroGlow} />
            <div style={S.heroRow}>
              <div style={S.heroLeft}>
                <div style={S.avatar}>…</div>
                <div style={{ width: 260 }}>
                  <div style={{ ...S.skeleton, width: "70%" }} />
                  <div style={{ ...S.skeleton, width: "90%", marginTop: 10, opacity: 0.85 }} />
                </div>
              </div>
            </div>
          </div>

          <div style={S.mainGrid}>
            <div style={S.card}>
              <div style={S.cardBody}>
                <div style={{ ...S.skeleton, width: "40%" }} />
                <div style={{ ...S.skeleton, width: "90%", marginTop: 12 }} />
                <div style={{ ...S.skeleton, width: "82%", marginTop: 10, opacity: 0.8 }} />
              </div>
            </div>

            <div style={S.card}>
              <div style={S.cardBody}>
                <div style={{ ...S.skeleton, width: "45%" }} />
                <div style={{ ...S.skeleton, width: "92%", marginTop: 12 }} />
                <div style={{ ...S.skeleton, width: "88%", marginTop: 10, opacity: 0.8 }} />
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>
        {`
          @keyframes fadeUp {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @media (max-width: 980px) {
            .profile-main-grid {
              grid-template-columns: 1fr !important;
            }

            .profile-info-grid,
            .profile-password-row {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>

      <div style={S.page}>
        <div style={S.hero}>
          <div style={S.heroGlow} />

          <div style={S.heroRow}>
            <div style={S.heroLeft}>
              <div style={S.avatar}>{initials}</div>

              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <Sparkles size={18} color="#eab308" />
                  <div style={S.heroName}>{fullName}</div>
                </div>

                <div style={S.heroEmail}>{me?.email}</div>

                <div style={S.badgeRow}>
                  <div style={S.badge("#eff6ff", "#bfdbfe", "#1d4ed8")}>
                    <BadgeCheck size={15} />
                    {roleLabel(me?.role)}
                  </div>

                  <div
                    style={S.badge(
                      me?.is_active ? "#ecfdf5" : "#fff1f2",
                      me?.is_active ? "#bbf7d0" : "#fecaca",
                      me?.is_active ? "#166534" : "#9f1239"
                    )}
                  >
                    <ShieldCheck size={15} />
                    {me?.is_active ? "Compte actif" : "Compte désactivé"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-main-grid" style={S.mainGrid}>
          <div style={{ display: "grid", gap: 18 }}>
            <div style={S.card}>
              <div style={S.cardBody}>
                <div style={S.title}>
                  <User2 size={18} />
                  Informations du profil
                </div>

                <div style={S.sub}>
                  Ces informations sont gérées par l’administration. Pour toute modification, contacte un administrateur.
                </div>

                <div style={S.infoList}>
                  <InfoLine icon={<Mail size={16} />} label="Email" value={me?.email} />
                  <InfoLine icon={<Phone size={16} />} label="Téléphone" value={me?.phone || "—"} />
                  <InfoLine icon={<MapPin size={16} />} label="Adresse" value={me?.address || "—"} />
                </div>
              </div>
            </div>

            <div style={S.card}>
              <div style={S.cardBody}>
                <div style={S.title}>
                  <Briefcase size={18} />
                  Détails du compte
                </div>

                <div className="profile-info-grid" style={S.grid}>
                  <InfoBox icon={<Briefcase size={16} />} label="Compétence" value={me?.competence || "—"} />
                  <InfoBox icon={<Scale size={16} />} label="Statut juridique" value={me?.statut_juridique || "—"} />
                  <InfoBox icon={<BadgeCheck size={16} />} label="Rôle" value={roleLabel(me?.role)} />
                  <InfoBox
                    icon={<CalendarDays size={16} />}
                    label="Créé le"
                    value={me?.created_at ? new Date(me.created_at).toLocaleString() : "—"}
                    small="Date de création du compte"
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={S.card}>
            <div style={S.cardBody}>
              <div style={S.title}>
                <Lock size={18} />
                Sécurité
              </div>

              <div style={S.sub}>
                Change ton mot de passe pour protéger ton compte. Utilise au moins 8 caractères et garde-le confidentiel.
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: 14,
                  borderRadius: 16,
                  background: "#f8fafc",
                  border: "1px solid #e8eef8",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                <CheckCircle2 size={18} color="#16a34a" style={{ marginTop: 1 }} />
                <div style={{ fontSize: 13, color: "#475569", fontWeight: 700, lineHeight: 1.6 }}>
                  Astuce sécurité : évite d’utiliser le même mot de passe sur plusieurs plateformes.
                </div>
              </div>

              {msg.text ? <div style={{ marginTop: 14, ...S.alert(msg.type) }}>{msg.text}</div> : null}

              <form style={S.form} onSubmit={submitPassword}>
                <div style={S.inputWrap}>
                  <input
                    style={S.input}
                    type={showCurrent ? "text" : "password"}
                    placeholder="Mot de passe actuel"
                    value={current_password}
                    onChange={(e) => setCurrent(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    style={S.eyeBtn}
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label="Afficher ou masquer le mot de passe actuel"
                  >
                    {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="profile-password-row" style={S.row}>
                  <div style={S.inputWrap}>
                    <input
                      style={S.input}
                      type={showNew ? "text" : "password"}
                      placeholder="Nouveau mot de passe"
                      value={new_password}
                      onChange={(e) => setNew(e.target.value)}
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      style={S.eyeBtn}
                      onClick={() => setShowNew((v) => !v)}
                      aria-label="Afficher ou masquer le nouveau mot de passe"
                    >
                      {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  <div style={S.inputWrap}>
                    <input
                      style={S.input}
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirmer le nouveau"
                      value={new_password_confirmation}
                      onChange={(e) => setConfirm(e.target.value)}
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      style={S.eyeBtn}
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label="Afficher ou masquer la confirmation du mot de passe"
                    >
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  style={S.btn}
                  type="submit"
                  disabled={saving}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <ShieldCheck size={18} />
                  {saving ? "Enregistrement..." : "Mettre à jour le mot de passe"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function InfoLine({ icon, label, value }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 13px",
        borderRadius: 16,
        border: "1px solid #e8eef8",
        background: "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
        boxShadow: "0 8px 20px rgba(15,23,42,0.03)",
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 14,
          background: "#eef2ff",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 900, color: "#334155" }}>{label}</div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 900,
            color: "#0f172a",
            marginTop: 4,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

function InfoBox({ icon, label, value, small }) {
  return (
    <div
      style={{
        border: "1px solid #e8eef8",
        borderRadius: 18,
        padding: 14,
        background: "white",
        boxShadow: "0 8px 22px rgba(15,23,42,0.04)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 13,
            background: "#eef2ff",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>

        <div style={{ fontSize: 12, fontWeight: 900, color: "#334155" }}>{label}</div>
      </div>

      <div style={{ marginTop: 12, fontSize: 14, fontWeight: 950, color: "#0f172a" }}>
        {value}
      </div>

      {small ? (
        <div style={{ marginTop: 6, fontSize: 12, color: "#64748b", fontWeight: 600 }}>
          {small}
        </div>
      ) : null}
    </div>
  );
}