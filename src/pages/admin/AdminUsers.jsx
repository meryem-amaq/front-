import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import { logout } from "../../auth/auth";
import { useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout";
import {
  Users, Shield, UserCheck, UserX, Plus, Search,
  Mail, Trash2, X, RefreshCcw,
} from "lucide-react";

export default function AdminUsers() {
  const [users,        setUsers]        = useState([]);
  const [msg,          setMsg]          = useState("");
  const [err,          setErr]          = useState("");
  const navigate = useNavigate();

  const [openCreate,   setOpenCreate]   = useState(false);
  const [q,            setQ]            = useState("");
  const [roleFilter,   setRoleFilter]   = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [form, setForm] = useState({
    first_name: "", last_name: "", address: "",
    email: "", phone: "", role: "user",
  });

  const load = async () => {
    const res = await api.get("/admin/users");
    setUsers(res.data);
  };

  useEffect(() => {
    load().catch((e) => setErr(e?.response?.data?.message || "Erreur"));
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    setMsg(""); setErr("");
    try {
      await api.post("/admin/users", form);
      setForm({ first_name: "", last_name: "", address: "", email: "", phone: "", role: "user" });
      await load();
      setMsg("Utilisateur créé (email envoyé)");
      setOpenCreate(false);
    } catch (e) { setErr(e?.response?.data?.message || "Erreur création"); }
  };

  const toggleActive = async (id) => {
    setMsg(""); setErr("");
    try { await api.patch(`/admin/users/${id}/toggle-active`); await load(); setMsg("Statut modifié"); }
    catch (e) { setErr(e?.response?.data?.message || "Erreur toggle"); }
  };

  const resetPassword = async (id) => {
    setMsg(""); setErr("");
    try { await api.post(`/admin/users/${id}/reset-password`); setMsg("Mot de passe réinitialisé (email envoyé)"); }
    catch (e) { setErr(e?.response?.data?.message || "Erreur reset"); }
  };

  // ── NEW: delete user ──────────────────────────────────────────────────────
  const deleteUser = async (id, name) => {
    if (!window.confirm(`Supprimer définitivement "${name}" ?\n\nCette action est irréversible.`)) return;
    setMsg(""); setErr("");
    try { await api.delete(`/admin/users/${id}`); await load(); setMsg("Utilisateur supprimé"); }
    catch (e) { setErr(e?.response?.data?.message || "Erreur suppression"); }
  };

  const stats = useMemo(() => {
    const total    = users.length;
    const admins   = users.filter((u) => u.role === "admin").length;
    const active   = users.filter((u) => !!u.is_active).length;
    const inactive = total - active;
    return { total, admins, active, inactive };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = q.trim().toLowerCase();
    return users.filter((u) => {
      const fullName = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
      const email    = (u.email || "").toLowerCase();
      const matchesQuery  = !query || fullName.includes(query) || email.includes(query);
      const matchesRole   = !roleFilter   || u.role === roleFilter;
      const matchesStatus = !statusFilter
        || (statusFilter === "active"   && !!u.is_active)
        || (statusFilter === "inactive" && !u.is_active);
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, q, roleFilter, statusFilter]);

  const firstLetter = (u) => (u.first_name || u.email || "U").trim()[0]?.toUpperCase() || "U";

  // ── Avatar color per user ─────────────────────────────────────────────────
  const AVATAR_COLORS = [
    ["#eff6ff", "#1d4ed8"], ["#f0fdf4", "#16a34a"], ["#fff7ed", "#ea580c"],
    ["#fdf4ff", "#9333ea"], ["#ecfdf5", "#059669"],
  ];
  const avatarColors = (id) => AVATAR_COLORS[id % AVATAR_COLORS.length];

  const S = {
    alert: (v) => ({
      marginBottom: 14, padding: 12, borderRadius: 12, fontWeight: 800,
      border:     v === "ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
      background: v === "ok" ? "#ecfdf5"           : "#fff1f2",
      color:      v === "ok" ? "#166534"            : "#be123c",
    }),
    headerRow: {
      display: "flex", alignItems: "flex-start",
      justifyContent: "space-between", gap: 12, marginBottom: 20,
    },
    btnPrimary: {
      border: "none", background: "#2563eb", color: "white",
      padding: "10px 18px", borderRadius: 12, cursor: "pointer",
      fontWeight: 800, display: "inline-flex", alignItems: "center",
      gap: 8, whiteSpace: "nowrap", fontSize: 14,
      boxShadow: "0 8px 20px rgba(37,99,235,0.22)",
    },
    grid4: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 },
    statCard: {
      background: "white", borderRadius: 14, border: "1px solid #e8eef8",
      padding: "16px 20px", display: "flex", justifyContent: "space-between",
      alignItems: "center", boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
    },
    iconBox: (bg) => ({ width: 44, height: 44, borderRadius: 12, background: bg, display: "grid", placeItems: "center" }),
    card: {
      background: "white", borderRadius: 14, border: "1px solid #e8eef8",
      padding: 18, boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
    },
    toolbar: {
      display: "grid", gridTemplateColumns: "1fr 180px 180px",
      gap: 12, alignItems: "center", marginBottom: 14,
    },
    searchWrap: {
      display: "flex", alignItems: "center", gap: 10,
      border: "1px solid #e5e7eb", borderRadius: 10,
      padding: "10px 12px", background: "white",
    },
    input:  { border: "none", outline: "none", width: "100%", fontWeight: 600, color: "#0f172a" },
    select: { border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 12px", outline: "none", fontWeight: 700, background: "white", color: "#0f172a" },
    tableWrap: { overflow: "auto", border: "1px solid #e8eef8", borderRadius: 14 },
    table: { width: "100%", borderCollapse: "collapse", background: "white", minWidth: 960 },
    th: {
      textAlign: "left", fontSize: 12, color: "#64748b", fontWeight: 900,
      padding: "12px 14px", background: "#f8fafc", borderBottom: "1px solid #e8eef8",
    },
    td: { padding: "13px 14px", color: "#0f172a", fontWeight: 700, verticalAlign: "middle", whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
    // Action buttons
    actionBtn: {
      border: "1px solid #e5e7eb", background: "white", padding: "7px 12px",
      borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12,
      display: "inline-flex", alignItems: "center", gap: 6, transition: "all 100ms",
    },
    actionBtnWarn: {
      border: "1px solid #fed7aa", background: "#fff7ed", color: "#c2410c",
      padding: "7px 12px", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12,
      display: "inline-flex", alignItems: "center", gap: 6, transition: "all 100ms",
    },
    actionBtnDanger: {
      border: "1px solid #fecaca", background: "#fff1f2", color: "#dc2626",
      padding: "7px 10px", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12,
      display: "inline-flex", alignItems: "center", gap: 5, transition: "all 100ms",
    },
    // Modal
    overlay: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.50)", display: "grid", placeItems: "center", zIndex: 200, padding: 16 },
    modal: { width: "min(720px,100%)", background: "white", borderRadius: 18, border: "1px solid #e8eef8", boxShadow: "0 24px 64px rgba(15,23,42,0.22)", overflow: "hidden" },
    modalHead: { padding: "18px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" },
    modalBody: { padding: "20px 20px" },
    modalGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
    field: { display: "grid", gap: 6 },
    label: { fontSize: 12, fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 },
    input2: { border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "10px 13px", outline: "none", fontWeight: 600, fontSize: 14 },
    modalFooter: { padding: "14px 20px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end", gap: 10 },
    btnGhost: { border: "1px solid #e5e7eb", background: "white", padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontWeight: 700 },
  };

  return (
    <AdminLayout title="Gestion des Utilisateurs" subtitle="Gérez les comptes et les permissions des membres">

      <div style={S.headerRow}>
        <div />
        <button style={S.btnPrimary} onClick={() => setOpenCreate(true)}>
          <Plus size={16} /> Nouvel utilisateur
        </button>
      </div>

      {msg && <div style={S.alert("ok")}>{msg}</div>}
      {err && <div style={S.alert("err")}>{err}</div>}

      {/* Stats */}
      <div style={S.grid4}>
        {[
          { label: "Total",    value: stats.total,    sub: "utilisateurs",      color: "#64748b", bg: "#f1f5f9", icon: Users      },
          { label: "Admins",   value: stats.admins,   sub: "administrateurs",   color: "#2563eb", bg: "#eff6ff", icon: Shield     },
          { label: "Actifs",   value: stats.active,   sub: "comptes actifs",    color: "#16a34a", bg: "#ecfdf5", icon: UserCheck  },
          { label: "Inactifs", value: stats.inactive, sub: "comptes désactivés",color: "#be123c", bg: "#fff1f2", icon: UserX      },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={S.statCard}>
              <div>
                <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: s.color, lineHeight: 1, marginTop: 4 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3, fontWeight: 600 }}>{s.sub}</div>
              </div>
              <div style={S.iconBox(s.bg)}><Icon size={20} color={s.color} /></div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div style={S.card}>
        <div style={{ fontSize: 18, fontWeight: 900, color: "#0f172a", marginBottom: 4 }}>Liste des utilisateurs</div>
        <div style={{ color: "#64748b", fontWeight: 600, marginBottom: 16, fontSize: 13 }}>Recherchez et filtrez les membres du FabLab</div>

        <div style={S.toolbar}>
          <div style={S.searchWrap}>
            <Search size={16} color="#94a3b8" />
            <input style={S.input} placeholder="Rechercher par nom ou email..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select style={S.select} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">Tous les rôles</option>
            <option value="admin">Admin</option>
            <option value="user">Utilisateur</option>
          </select>
          <select style={S.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>

        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Utilisateur</th>
                <th style={S.th}>Rôle</th>
                <th style={S.th}>Statut</th>
                <th style={S.th}>Activation</th>
                <th style={S.th}>Reset MDP</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((u) => {
                const isActive = !!u.is_active;
                const [avatarBg, avatarColor] = avatarColors(u.id);
                const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email;

                return (
                  <tr
                    key={u.id}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#fafbff")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
                  >
                    {/* User cell */}
                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: 999,
                          background: avatarBg, color: avatarColor,
                          display: "grid", placeItems: "center",
                          fontWeight: 900, fontSize: 15, flexShrink: 0,
                          border: `1px solid ${avatarColor}22`,
                        }}>
                          {firstLetter(u)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: "#0f172a" }}>{fullName}</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 12, fontWeight: 600, marginTop: 2 }}>
                            <Mail size={12} /> {u.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td style={S.td}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800,
                        border:     u.role === "admin" ? "1px solid #bfdbfe" : "1px solid #e5e7eb",
                        background: u.role === "admin" ? "#eff6ff"           : "#f8fafc",
                        color:      u.role === "admin" ? "#1d4ed8"           : "#475569",
                      }}>
                        {u.role === "admin" ? <Shield size={11} /> : <Users size={11} />}
                        {u.role === "admin" ? "Admin" : "Utilisateur"}
                      </span>
                    </td>

                    {/* Status */}
                    <td style={S.td}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800,
                        border:     isActive ? "1px solid #bbf7d0" : "1px solid #fecaca",
                        background: isActive ? "#ecfdf5"           : "#fff1f2",
                        color:      isActive ? "#16a34a"            : "#dc2626",
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: 999, background: isActive ? "#22c55e" : "#ef4444", display: "inline-block" }} />
                        {isActive ? "Actif" : "Inactif"}
                      </span>
                    </td>

                    {/* Toggle active */}
                    <td style={S.td}>
                      <button
                        style={S.actionBtn}
                        onClick={() => toggleActive(u.id)}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#2563eb"; e.currentTarget.style.color = "#2563eb"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#0f172a"; }}
                      >
                        {isActive ? <UserX size={13} /> : <UserCheck size={13} />}
                        {isActive ? "Désactiver" : "Activer"}
                      </button>
                    </td>

                    {/* Reset password */}
                    <td style={S.td}>
                      <button
                        style={S.actionBtnWarn}
                        onClick={() => resetPassword(u.id)}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#ffedd5")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "#fff7ed")}
                      >
                        <RefreshCcw size={13} /> Reset
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td style={{ ...S.td, color: "#94a3b8", textAlign: "center", padding: 32 }} colSpan={6}>
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal create user ─────────────────────────────── */}
      {openCreate && (
        <div style={S.overlay} onMouseDown={() => setOpenCreate(false)}>
          <div style={S.modal} onMouseDown={(e) => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div style={{ fontWeight: 900, fontSize: 18, color: "#0f172a" }}>Nouvel utilisateur</div>
              <button style={{ border: "1px solid #e5e7eb", background: "white", padding: 6, borderRadius: 8, cursor: "pointer" }} onClick={() => setOpenCreate(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={createUser}>
              <div style={S.modalBody}>
                <div style={S.modalGrid}>
                  <div style={S.field}>
                    <label style={S.label}>Prénom</label>
                    <input style={S.input2} value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="Prénom" required
                      onFocus={(e) => (e.target.style.borderColor = "#2563eb")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div style={S.field}>
                    <label style={S.label}>Nom</label>
                    <input style={S.input2} value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Nom" required
                      onFocus={(e) => (e.target.style.borderColor = "#2563eb")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div style={S.field}>
                    <label style={S.label}>Email</label>
                    <input style={S.input2} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@exemple.com" required
                      onFocus={(e) => (e.target.style.borderColor = "#2563eb")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div style={S.field}>
                    <label style={S.label}>Téléphone</label>
                    <input style={S.input2} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="06..."
                      onFocus={(e) => (e.target.style.borderColor = "#2563eb")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div style={{ ...S.field, gridColumn: "1/-1" }}>
                    <label style={S.label}>Adresse</label>
                    <input style={S.input2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Adresse"
                      onFocus={(e) => (e.target.style.borderColor = "#2563eb")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div style={{ ...S.field, gridColumn: "1/-1" }}>
                    <label style={S.label}>Rôle</label>
                    <select style={{ ...S.input2, background: "white", cursor: "pointer" }} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      <option value="user">Utilisateur</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", gridColumn: "1/-1", fontWeight: 600, background: "#f8fafc", borderRadius: 8, padding: "10px 12px", border: "1px solid #e8eef8" }}>
                    Le mot de passe sera généré automatiquement et envoyé par email.
                  </div>
                </div>
              </div>

              <div style={S.modalFooter}>
                <button type="button" style={S.btnGhost} onClick={() => setOpenCreate(false)}>Annuler</button>
                <button type="submit" style={S.btnPrimary}><Plus size={16} /> Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}