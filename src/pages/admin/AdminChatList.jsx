import { useEffect, useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import api from "../../api/axios";
import { Users, MessageCircle, Search, Mail, Shield, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminChatList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [openingId, setOpeningId] = useState(null);
  const [q, setQ] = useState("");

  // Nouveaux états de filtrage
  const [roleFilter, setRoleFilter] = useState("all");
  const [subFilter, setSubFilter] = useState("person"); // "person" or "group"

  // Modals visibility
  const [openEmailModal, setOpenEmailModal] = useState(false);
  const [openGroupModal, setOpenGroupModal] = useState(false);

  // Direct Email states
  const [emailMode, setEmailMode] = useState("all");
  const [emailSearch, setEmailSearch] = useState("");
  const [selectedEmailUsers, setSelectedEmailUsers] = useState([]);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState("");
  const [emailError, setEmailError] = useState("");
  const [customGroups, setCustomGroups] = useState([]);

  // Group creation states
  const [groupName, setGroupName] = useState("");
  const [groupSearch, setGroupSearch] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [groupSuccess, setGroupSuccess] = useState("");
  const [groupError, setGroupError] = useState("");

  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get("/admin/chat/users");
      setUsers(res.data || []);

      try {
        const cgRes = await api.get("/admin/chat/custom-groups");
        setCustomGroups(cgRes.data || []);
      } catch (cgErr) {
        // quiet fail
      }
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur chargement utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Filtrer les correspondants pour l'e-mail direct
  const filteredEmailUsers = useMemo(() => {
    return users.filter((u) => {
      if (u.role === "group" || (u.email && u.email.endsWith("@group.local"))) return false;
      const full = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
      const em = (u.email || "").toLowerCase();
      const s = emailSearch.toLowerCase();
      return !s || full.includes(s) || em.includes(s);
    });
  }, [users, emailSearch]);

  const open = async (u) => {
    setErr("");
    setOpeningId(u.id);
    try {
      let res;
      if (u.is_group) {
        res = await api.post(`/admin/chat/group/conversation`);
      } else {
        res = await api.post(`/admin/chat/users/${u.id}/conversation`);
      }
      const convId = res.data?.id;
      if (!convId) throw new Error("Conversation introuvable.");
      navigate(`/admin/chat/${convId}`);
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Impossible d'ouvrir la conversation");
    } finally {
      setOpeningId(null);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (selectedEmailUsers.length === 0) {
      setEmailError("Veuillez sélectionner au moins un utilisateur.");
      return;
    }
    if (!emailSubject.trim() || !emailMessage.trim()) {
      setEmailError("Le sujet et le message sont requis.");
      return;
    }

    setSendingEmail(true);
    setEmailError("");
    setEmailSuccess("");

    try {
      await api.post("/admin/chat/send-direct-email", {
        user_ids: selectedEmailUsers,
        subject: emailSubject.trim(),
        message: emailMessage.trim(),
      });

      setEmailSuccess("Email envoyé avec succès !");
      setEmailSubject("");
      setEmailMessage("");
      setSelectedEmailUsers([]);
      setTimeout(() => {
        setOpenEmailModal(false);
        setEmailSuccess("");
      }, 1500);
    } catch (err2) {
      setEmailError(err2?.response?.data?.message || "Erreur lors de l'envoi de l'email.");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setGroupError("Le nom du groupe est requis.");
      return;
    }
    if (selectedMembers.length === 0) {
      setGroupError("Veuillez sélectionner au moins un membre.");
      return;
    }

    setCreatingGroup(true);
    setGroupError("");
    setGroupSuccess("");

    try {
      await api.post("/admin/chat/custom-groups", {
        name: groupName.trim(),
        members: selectedMembers,
      });

      setGroupSuccess("Groupe créé avec succès !");
      setGroupName("");
      setSelectedMembers([]);
      load(); // Reload user/group list!
      setTimeout(() => {
        setOpenGroupModal(false);
        setGroupSuccess("");
      }, 1500);
    } catch (err2) {
      setGroupError(err2?.response?.data?.message || "Erreur lors de la création du groupe.");
    } finally {
      setCreatingGroup(false);
    }
  };

  const filtered = useMemo(() => {
    let result = users;

    // Filtre par rôle
    if (roleFilter !== "all") {
      if (roleFilter === "user") {
        if (subFilter === "group") {
          result = result.filter((u) => u.role === "group");
        } else {
          result = result.filter((u) => u.role === "user");
        }
      } else {
        result = result.filter((u) => u.role === roleFilter);
      }
    }

    // Filtre par recherche textuelle
    const s = q.trim().toLowerCase();
    if (s) {
      result = result.filter((u) => {
        const full = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
        const email = (u.email || "").toLowerCase();
        return full.includes(s) || email.includes(s);
      });
    }

    return result;
  }, [users, q, roleFilter, subFilter]);

  // Ajouter l'item de Discussion Générale (Groupe) au début
  const listItems = useMemo(() => {
    const s = q.trim().toLowerCase();
    const matchesGroup = !s || "discussion générale groupe chat".includes(s);
    const roleMatches = roleFilter === "all" || roleFilter === "group" || (roleFilter === "user" && subFilter === "group");

    const groupItem = {
      id: "group",
      first_name: "Discussion",
      last_name: "Générale",
      email: "groupe@fablab.local",
      role: "group",
      is_group: true,
      is_active: true,
    };

    if (matchesGroup && roleMatches) {
      return [groupItem, ...filtered];
    }
    return filtered;
  }, [filtered, q, roleFilter, subFilter]);

  const initials = (u) => {
    if (u.is_group) return "DG";
    const f = (u?.first_name || "").trim();
    const l = (u?.last_name || "").trim();
    const a = f ? f[0] : "";
    const b = l ? l[0] : "";
    const out = (a + b).toUpperCase();
    return out || "U";
  };

  const S = {
    wrap: {
      display: "grid",
      gap: 14,
    },
    headerCard: {
      background: "linear-gradient(135deg, rgba(30,64,175,0.06) 0%, rgba(37,99,235,0.06) 100%)",
      border: "1px solid #e8eef8",
      borderRadius: 18,
      padding: 18,
      boxShadow: "0 10px 30px rgba(15,23,42,0.04)",
      display: "flex",
      flexDirection: "column",
      gap: 16,
    },
    topRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap",
    },
    titleLine: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontWeight: 950,
      color: "#0f172a",
      letterSpacing: -0.2,
    },
    pill: {
      fontSize: 12,
      fontWeight: 900,
      padding: "6px 10px",
      borderRadius: 999,
      border: "1px solid #dbeafe",
      background: "rgba(255,255,255,0.8)",
      color: "#1e40af",
      whiteSpace: "nowrap",
    },
    controlsRow: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      flexWrap: "wrap",
      width: "100%",
    },
    searchWrap: {
      position: "relative",
      flex: 2,
      minWidth: 260,
    },
    searchIcon: {
      position: "absolute",
      left: 12,
      top: "50%",
      transform: "translateY(-50%)",
      color: "#64748b",
      opacity: 0.9,
    },
    search: {
      width: "100%",
      height: 42,
      borderRadius: 14,
      border: "1px solid #e8eef8",
      background: "rgba(255,255,255,0.9)",
      padding: "0 12px 0 38px",
      outline: "none",
      fontWeight: 800,
      color: "#0f172a",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
    },
    filterSelect: {
      height: 42,
      borderRadius: 14,
      border: "1px solid #e8eef8",
      background: "white",
      padding: "0 12px",
      fontSize: 13,
      fontWeight: 850,
      color: "#334155",
      outline: "none",
      cursor: "pointer",
      minWidth: 150,
    },
    card: {
      background: "white",
      border: "1px solid #e8eef8",
      borderRadius: 18,
      overflow: "hidden",
      boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
    },
    listHead: {
      padding: 14,
      borderBottom: "1px solid #eef2ff",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    listTitle: { fontWeight: 950, color: "#0f172a" },
    listSub: { fontSize: 12, fontWeight: 800, color: "#64748b" },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
      gap: 12,
      padding: 14,
    },
    item: (isGroup) => ({
      border: isGroup ? "1px solid #fed7aa" : "1px solid #eef2ff",
      borderRadius: 16,
      padding: 12,
      display: "flex",
      gap: 12,
      alignItems: "center",
      justifyContent: "space-between",
      background: isGroup 
        ? "linear-gradient(180deg, #fffbeb 0%, #fff7ed 100%)" 
        : "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
      boxShadow: "0 8px 18px rgba(15,23,42,0.03)",
      cursor: "pointer",
      transition: "transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease",
    }),
    itemHover: {
      transform: "translateY(-2px)",
      boxShadow: "0 14px 26px rgba(15,23,42,0.08)",
      borderColor: "#3b82f6",
    },
    left: { display: "flex", gap: 12, alignItems: "center", minWidth: 0, flex: 1 },
    avatar: (isGroup) => ({
      width: 44,
      height: 44,
      borderRadius: 999,
      display: "grid",
      placeItems: "center",
      fontWeight: 950,
      color: "white",
      background: isGroup 
        ? "linear-gradient(135deg, #ea580c 0%, #f97316 100%)" 
        : "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
      boxShadow: isGroup 
        ? "0 10px 20px rgba(249,115,22,0.22)" 
        : "0 10px 20px rgba(37,99,235,0.20)",
      flex: "0 0 auto",
    }),
    name: {
      fontWeight: 950,
      color: "#0f172a",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    roleBadge: (role) => ({
      fontSize: 10,
      fontWeight: 900,
      padding: "2px 6px",
      borderRadius: 4,
      marginLeft: 8,
      textTransform: "uppercase",
      background: role === "admin" ? "#fee2e2" : role === "group" ? "#ffedd5" : "#e0f2fe",
      color: role === "admin" ? "#991b1b" : role === "group" ? "#c2410c" : "#0369a1",
    }),
    statusBadge: (active) => ({
      fontSize: 10,
      fontWeight: 900,
      padding: "2px 6px",
      borderRadius: 4,
      marginLeft: 6,
      background: active ? "#dcfce7" : "#f1f5f9",
      color: active ? "#15803d" : "#475569",
    }),
    emailRow: {
      marginTop: 4,
      fontSize: 12,
      fontWeight: 800,
      color: "#64748b",
      display: "flex",
      alignItems: "center",
      gap: 6,
      minWidth: 0,
    },
    btn: (disabled, isGroup) => ({
      height: 38,
      borderRadius: 12,
      border: "none",
      cursor: disabled ? "not-allowed" : "pointer",
      fontWeight: 950,
      padding: "0 12px",
      color: "white",
      background: disabled 
        ? "#cbd5e1" 
        : isGroup 
        ? "linear-gradient(135deg, #ea580c 0%, #f97316 100%)" 
        : "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
      boxShadow: disabled 
        ? "none" 
        : isGroup 
        ? "0 8px 14px rgba(249,115,22,0.2)" 
        : "0 8px 14px rgba(37,99,235,0.18)",
    }),
    empty: {
      padding: 24,
      color: "#64748b",
      fontWeight: 900,
      textAlign: "center",
    },
    error: {
      marginBottom: 12,
      padding: 12,
      borderRadius: 14,
      border: "1px solid #fecaca",
      background: "#fff1f2",
      color: "#be123c",
      fontWeight: 950,
    },
  };

  const [hovered, setHovered] = useState(null);

  return (
    <AdminLayout title="Messagerie" subtitle="Gérez vos discussions directes ou accédez au groupe général">
      {err ? <div style={S.error}>{err}</div> : null}

      <div style={S.wrap}>
        {/* Header + Search + Filters */}
        <div style={S.headerCard}>
          <div style={S.topRow}>
            <div style={S.titleLine}>
              <Users size={20} />
              <span>Messagerie Interne</span>
              <span style={S.pill}>{users.length} membres</span>
            </div>

            {/* Modals trigger buttons */}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  setOpenEmailModal(true);
                  setEmailMode("all");
                  const allIds = users.filter(u => u.role !== "group" && !u.email.endsWith("@group.local")).map(u => u.id);
                  setSelectedEmailUsers(allIds);
                }}
                style={{
                  padding: "8px 14px",
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontWeight: 900,
                  fontSize: 13,
                  cursor: "pointer",
                  background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  boxShadow: "0 4px 10px rgba(37,99,235,0.2)",
                }}
              >
                <Mail size={15} />
                Envoyer Direct Email
              </button>
              <button
                type="button"
                onClick={() => setOpenGroupModal(true)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontWeight: 900,
                  fontSize: 13,
                  cursor: "pointer",
                  background: "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  boxShadow: "0 4px 10px rgba(249,115,22,0.2)",
                }}
              >
                <Users size={15} />
                Créer un Groupe
              </button>
            </div>
          </div>

          <div style={S.controlsRow}>
            {/* Search */}
            <div style={S.searchWrap}>
              <Search size={16} style={S.searchIcon} />
              <input
                style={S.search}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher par nom, prénom ou email…"
              />
            </div>

            {/* Filter */}
            <select
              style={S.filterSelect}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">Tous les utilisateurs</option>
              <option value="group">Groupes créés</option>
              <option value="user">Membres (Incubés)</option>
              <option value="admin">Administrateurs</option>
            </select>
          </div>

          {/* Sub-Filter for Incubated Members */}
          {roleFilter === "user" && (
            <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setSubFilter("person")}
                style={{
                  padding: "0 16px",
                  height: 36,
                  borderRadius: 8,
                  border: subFilter === "person" ? "1px solid #2563eb" : "1px solid #cbd5e1",
                  background: subFilter === "person" ? "#eff6ff" : "white",
                  color: subFilter === "person" ? "#2563eb" : "#475569",
                  fontWeight: 800,
                  fontSize: 12,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  transition: "all 0.2s"
                }}
              >
                <User size={13} />
                Par personne
              </button>
              <button
                type="button"
                onClick={() => setSubFilter("group")}
                style={{
                  padding: "0 16px",
                  height: 36,
                  borderRadius: 8,
                  border: subFilter === "group" ? "1px solid #2563eb" : "1px solid #cbd5e1",
                  background: subFilter === "group" ? "#eff6ff" : "white",
                  color: subFilter === "group" ? "#2563eb" : "#475569",
                  fontWeight: 800,
                  fontSize: 12,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  transition: "all 0.2s"
                }}
              >
                <Users size={13} />
                Par groupe
              </button>
            </div>
          )}
        </div>

        {/* List */}
        <div style={S.card}>
          <div style={S.listHead}>
            <div>
              <div style={S.listTitle}>Membres & Groupes</div>
              <div style={S.listSub}>
                {loading ? "Chargement…" : `${listItems.length} résultat(s)`}
              </div>
            </div>
          </div>

          {loading ? (
            <div style={S.empty}>Chargement des utilisateurs…</div>
          ) : listItems.length === 0 ? (
            <div style={S.empty}>Aucun utilisateur ou groupe trouvé.</div>
          ) : (
            <div style={S.grid}>
              {listItems.map((u) => {
                const isOpening = openingId === u.id;
                const isGroup = !!u.is_group || (u.email && u.email.endsWith("@group.local"));
                const isHovered = hovered === u.id;
                
                const itemStyle = isHovered 
                  ? { ...S.item(isGroup), ...S.itemHover } 
                  : S.item(isGroup);

                const isActive = u.is_active === true || u.is_active === 1 || u.is_active === "1";

                return (
                  <div
                    key={u.id}
                    style={itemStyle}
                    onMouseEnter={() => setHovered(u.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => open(u)}
                    role="button"
                    tabIndex={0}
                  >
                    <div style={S.left}>
                      <div style={S.avatar(isGroup)}>{initials(u)}</div>

                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 4 }}>
                          <span style={S.name}>
                            {u.first_name} {u.last_name}
                          </span>
                          <span style={S.roleBadge(u.role)}>{u.role}</span>
                          {!isGroup && (
                            <span style={S.statusBadge(isActive)}>
                              {isActive ? "actif" : "suspendu"}
                            </span>
                          )}
                        </div>
                        <div style={S.emailRow}>
                          <Mail size={13} style={{ flexShrink: 0 }} />
                          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {u.email}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      style={S.btn(isOpening, isGroup)}
                      disabled={isOpening}
                      onClick={(e) => {
                        e.stopPropagation();
                        open(u);
                      }}
                    >
                      <MessageCircle size={15} />
                      {isOpening ? "Ouverture…" : "Parler"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Direct Email Modal (Matches User Screenshot precisely) */}
      {openEmailModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.3)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: "white", borderRadius: 24, border: "1px solid #cbd5e1", width: "100%", maxWidth: 640, padding: 24, boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)" }}>
            <h3 style={{ fontSize: 18, fontWeight: 950, color: "#0f172a", marginBottom: 16 }}>Envoyer un E-mail</h3>
            
            {emailError && <div style={S.error}>{emailError}</div>}
            {emailSuccess && <div style={{ marginBottom: 12, padding: 12, borderRadius: 14, border: "1px solid #bbf7d0", background: "#f0fdf4", color: "#166534", fontWeight: 950 }}>{emailSuccess}</div>}
            
            <form onSubmit={handleSendEmail}>
              {/* SELECTION DES DESTINATAIRES */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#475569", textTransform: "uppercase", marginBottom: 8 }}>Type de destinataires</label>
                
                {/* Segmented Mode Selector */}
                <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode("all");
                      const allIds = users.filter(u => u.role !== "group" && !u.email.endsWith("@group.local")).map(u => u.id);
                      setSelectedEmailUsers(allIds);
                    }}
                    style={{
                      flex: 1,
                      height: 38,
                      borderRadius: 10,
                      border: emailMode === "all" ? "1px solid #2563eb" : "1px solid #cbd5e1",
                      background: emailMode === "all" ? "#eff6ff" : "white",
                      color: emailMode === "all" ? "#2563eb" : "#475569",
                      fontWeight: 900,
                      fontSize: 12,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      transition: "all 120ms ease"
                    }}
                  >
                    🌍 Tout le monde
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode("group");
                      setSelectedEmailUsers([]);
                    }}
                    style={{
                      flex: 1,
                      height: 38,
                      borderRadius: 10,
                      border: emailMode === "group" ? "1px solid #ea580c" : "1px solid #cbd5e1",
                      background: emailMode === "group" ? "#fff7ed" : "white",
                      color: emailMode === "group" ? "#ea580c" : "#475569",
                      fontWeight: 900,
                      fontSize: 12,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      transition: "all 120ms ease"
                    }}
                  >
                    👥 Par Groupes
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode("specific");
                      setSelectedEmailUsers([]);
                    }}
                    style={{
                      flex: 1,
                      height: 38,
                      borderRadius: 10,
                      border: emailMode === "specific" ? "1px solid #16a34a" : "1px solid #cbd5e1",
                      background: emailMode === "specific" ? "#f0fdf4" : "white",
                      color: emailMode === "specific" ? "#16a34a" : "#475569",
                      fontWeight: 900,
                      fontSize: 12,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      transition: "all 120ms ease"
                    }}
                  >
                    👤 Personnes spécifiques
                  </button>
                </div>

                {/* Sub-panel depending on selected mode */}
                <div style={{ minHeight: 120, border: "1px solid #cbd5e1", borderRadius: 12, padding: 14, background: "#f8fafc" }}>
                  {emailMode === "all" && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#166534", fontWeight: 850, fontSize: 13 }}>
                      <span style={{ fontSize: 18 }}>🌍</span>
                      <div>
                        L'e-mail sera envoyé à <strong>tous les membres</strong> ({users.filter(u => u.role !== "group" && !u.email.endsWith("@group.local")).length} personnes).
                      </div>
                    </div>
                  )}

                  {emailMode === "group" && (
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 955, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Sélectionner les groupes</div>
                      {customGroups.length === 0 ? (
                        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>Aucun groupe disponible.</div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {customGroups.map((cg) => {
                            const isGroupFullyChecked = Array.isArray(cg.members) && cg.members.length > 0 && cg.members.every(id => selectedEmailUsers.includes(id));
                            return (
                              <label key={`cg-${cg.id}`} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 13, fontWeight: 850, color: "#ea580c" }}>
                                <input
                                  type="checkbox"
                                  checked={isGroupFullyChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedEmailUsers((prev) => {
                                        const next = [...prev];
                                        cg.members.forEach(id => {
                                          if (!next.includes(id)) next.push(id);
                                        });
                                        return next;
                                      });
                                    } else {
                                      setSelectedEmailUsers((prev) => prev.filter(id => !cg.members.includes(id)));
                                    }
                                  }}
                                  style={{ width: 16, height: 16 }}
                                />
                                <span>👥 {cg.name} ({cg.members?.length || 0} membres)</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {emailMode === "specific" && (
                    <div>
                      {/* Search Bar */}
                      <div style={{ position: "relative", marginBottom: 12 }}>
                        <input
                          type="text"
                          value={emailSearch}
                          onChange={(e) => setEmailSearch(e.target.value)}
                          placeholder="Rechercher un membre à ajouter..."
                          style={{ width: "100%", height: 38, borderRadius: 8, border: "1px solid #cbd5e1", padding: "0 10px", outline: "none", fontWeight: 800, fontSize: 13 }}
                        />
                        {emailSearch.trim() && (
                          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, maxHeight: 150, overflowY: "auto", border: "1px solid #cbd5e1", borderRadius: 8, background: "white", zIndex: 100, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", marginTop: 4 }}>
                            {users
                              .filter(u => {
                                if (u.role === "group" || u.email.endsWith("@group.local")) return false;
                                if (selectedEmailUsers.includes(u.id)) return false;
                                const full = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
                                const em = (u.email || "").toLowerCase();
                                const s = emailSearch.toLowerCase();
                                return full.includes(s) || em.includes(s);
                              })
                              .map((u) => (
                                <div
                                  key={u.id}
                                  onClick={() => {
                                    setSelectedEmailUsers(prev => [...prev, u.id]);
                                    setEmailSearch("");
                                  }}
                                  style={{ padding: "8px 12px", cursor: "pointer", fontSize: 13, fontWeight: 800, color: "#334155", borderBottom: "1px solid #f1f5f9" }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = "#f1f5f9"}
                                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                                >
                                  👤 {u.first_name} {u.last_name} ({u.email})
                                </div>
                              ))
                            }
                          </div>
                        )}
                      </div>

                      {/* Selected Tags list */}
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 955, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                          Destinataires sélectionnés ({selectedEmailUsers.length})
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 40 }}>
                          {selectedEmailUsers.length === 0 ? (
                            <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 800 }}>Aucun membre sélectionné. Recherchez-les ci-dessus pour les ajouter.</span>
                          ) : (
                            selectedEmailUsers.map(id => {
                              const u = users.find(user => user.id === id);
                              if (!u) return null;
                              return (
                                <div key={id} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: "#dcfce7", border: "1px solid #bbf7d0", color: "#166534", fontSize: 12, fontWeight: 900 }}>
                                  <span>{u.first_name} {u.last_name}</span>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedEmailUsers(prev => prev.filter(item => item !== id))}
                                    style={{ border: "none", background: "none", color: "#166534", cursor: "pointer", fontWeight: 900, fontSize: 11, padding: 0 }}
                                  >
                                    ✕
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SUJET */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>SUJET</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Sujet..."
                  style={{ width: "100%", height: 42, borderRadius: 10, border: "1px solid #cbd5e1", padding: "0 12px", outline: "none", fontWeight: 800, fontSize: 14 }}
                />
              </div>

              {/* MESSAGE */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>MESSAGE</label>
                <textarea
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Message..."
                  style={{ width: "100%", minHeight: 120, borderRadius: 10, border: "1px solid #cbd5e1", padding: "12px", outline: "none", fontWeight: 800, fontSize: 14, resize: "vertical", fontFamily: "inherit" }}
                />
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setOpenEmailModal(false)}
                  style={{
                    height: 42,
                    padding: "0 22px",
                    borderRadius: 12,
                    border: "1px solid #cbd5e1",
                    background: "white",
                    fontWeight: 950,
                    color: "#0f172a",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={sendingEmail}
                  style={{
                    height: 42,
                    padding: "0 22px",
                    borderRadius: 12,
                    border: "none",
                    background: "#0250a3",
                    fontWeight: 950,
                    color: "white",
                    cursor: "pointer",
                    fontSize: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 4px 10px rgba(2,80,163,0.2)",
                  }}
                >
                  {sendingEmail ? "Envoi..." : "Envoyer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Group Creation Modal */}
      {openGroupModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.3)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 1000, padding: 16 }}>
          <div style={{ background: "white", borderRadius: 24, border: "1px solid #cbd5e1", width: "100%", maxWidth: 540, padding: 24, boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)" }}>
            <h3 style={{ fontSize: 18, fontWeight: 950, color: "#0f172a", marginBottom: 16 }}>Créer un Groupe de discussion</h3>
            
            {groupError && <div style={S.error}>{groupError}</div>}
            {groupSuccess && <div style={{ marginBottom: 12, padding: 12, borderRadius: 14, border: "1px solid #bbf7d0", background: "#f0fdf4", color: "#166534", fontWeight: 950 }}>{groupSuccess}</div>}
            
            <form onSubmit={handleCreateGroup}>
              {/* NOM DU GROUPE */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>NOM DU GROUPE</label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Ex: Projet X, Equipe Design..."
                  style={{ width: "100%", height: 42, borderRadius: 10, border: "1px solid #cbd5e1", padding: "0 12px", outline: "none", fontWeight: 800, fontSize: 14 }}
                />
              </div>

              {/* RECHERCHE DES MEMBRES */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>RECHERCHER DES MEMBRES</label>
                <input
                  type="text"
                  value={groupSearch}
                  onChange={(e) => setGroupSearch(e.target.value)}
                  placeholder="Filtrer la liste des membres..."
                  style={{ width: "100%", height: 42, borderRadius: 10, border: "1px solid #cbd5e1", padding: "0 12px", outline: "none", fontWeight: 800, fontSize: 14 }}
                />
              </div>

              {/* SELECTION DES MEMBRES */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>MEMBRES À AJOUTER</label>
                <div style={{ maxHeight: 180, overflowY: "auto", border: "1px solid #cbd5e1", borderRadius: 10, padding: 10, background: "#f8fafc" }}>
                  {users
                    .filter((u) => {
                      if (u.role === "group" || (u.email && u.email.endsWith("@group.local"))) return false;
                      const full = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
                      const em = (u.email || "").toLowerCase();
                      const s = groupSearch.toLowerCase();
                      return !s || full.includes(s) || em.includes(s);
                    })
                    .map((u) => {
                      const isChecked = selectedMembers.includes(u.id);
                      return (
                        <label key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", cursor: "pointer", fontSize: 13, fontWeight: 800, color: "#334155" }}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              if (isChecked) {
                                setSelectedMembers((prev) => prev.filter((id) => id !== u.id));
                              } else {
                                setSelectedMembers((prev) => [...prev, u.id]);
                              }
                            }}
                            style={{ width: 16, height: 16 }}
                          />
                          <span>{u.first_name} {u.last_name} ({u.role === 'admin' ? 'Admin' : 'Incubé'})</span>
                        </label>
                      );
                    })}
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setOpenGroupModal(false)}
                  style={{
                    height: 42,
                    padding: "0 22px",
                    borderRadius: 12,
                    border: "1px solid #cbd5e1",
                    background: "white",
                    fontWeight: 950,
                    color: "#0f172a",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={creatingGroup}
                  style={{
                    height: 42,
                    padding: "0 22px",
                    borderRadius: 12,
                    border: "none",
                    background: "#f97316",
                    fontWeight: 950,
                    color: "white",
                    cursor: "pointer",
                    fontSize: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 4px 10px rgba(249,115,22,0.2)",
                  }}
                >
                  {creatingGroup ? "Création..." : "+ Créer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}