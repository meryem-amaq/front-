// src/pages/admin/AdminUsers.jsx
// ✅ Endpoints corrects + CRUD complet (create/update/toggle/reset/delete)
// ✅ competence + statut_juridique enregistrés (noms DB: competence, statut_juridique)

import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Users,
  Shield,
  UserCheck,
  UserX,
  Plus,
  Search,
  Mail,
  X,
  RefreshCcw,
  Pencil,
  Trash2,
  Check,
} from "lucide-react";

const USERS_ENDPOINT = "/admin/users";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [openCreate, setOpenCreate] = useState(false);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    address: "",
    email: "",
    phone: "",
    competence: "",
    statut_juridique: "",
    role: "user",
    is_active: true,
  });

  // ── Edit state ────────────────────────────────────────────────────────────
  const [openEdit, setOpenEdit] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    competence: "",
    statut_juridique: "",
    role: "user",
    is_active: true,
    approval_status: "approved",
  });
  const [editSaving, setEditSaving] = useState(false);

  const load = async () => {
    const res = await api.get(USERS_ENDPOINT);
    setUsers(res.data);
  };

  useEffect(() => {
    load().catch((e) => setErr(e?.response?.data?.message || "Erreur"));
  }, []);

  // ── CREATE ────────────────────────────────────────────────────────────────
  const createUser = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      competence: form.competence.trim() || null,
      statut_juridique: form.statut_juridique.trim() || null,
      role: form.role,
      is_active: !!form.is_active,
    };

    try {
      await api.post(USERS_ENDPOINT, payload);

      setForm({
        first_name: "",
        last_name: "",
        address: "",
        email: "",
        phone: "",
        competence: "",
        statut_juridique: "",
        role: "user",
        is_active: true,
      });

      await load();
      setMsg("Utilisateur créé ✓ (email envoyé)");
      setOpenCreate(false);
    } catch (e2) {
      const errors = e2?.response?.data?.errors;
      setErr(
        errors
          ? Object.values(errors).flat().join(" — ")
          : e2?.response?.data?.message || "Erreur création"
      );
    }
  };

  // ── OPEN EDIT ─────────────────────────────────────────────────────────────
  const openEditModal = (u) => {
    setEditUser(u);
    setEditForm({
      first_name: u.first_name || "",
      last_name: u.last_name || "",
      email: u.email || "",
      phone: u.phone || "",
      address: u.address || "",
      competence: u.competence || "",
      statut_juridique: u.statut_juridique || "",
      role: u.role || "user",
      is_active: !!u.is_active,
      approval_status: u.approval_status || "approved",
    });
    setOpenEdit(true);
  };

  // ── UPDATE ────────────────────────────────────────────────────────────────
  const saveEdit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setEditSaving(true);

    const payload = {
      first_name: editForm.first_name.trim(),
      last_name: editForm.last_name.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim() || null,
      address: editForm.address.trim() || null,
      competence: editForm.competence.trim() || null,
      statut_juridique: editForm.statut_juridique.trim() || null,
      role: editForm.role,
      is_active: !!editForm.is_active,
      approval_status: editForm.approval_status,
    };

    try {
      await api.put(`${USERS_ENDPOINT}/${editUser.id}`, payload);
      await load();
      setMsg("Utilisateur modifié ✓");
      setOpenEdit(false);
    } catch (e2) {
      const errors = e2?.response?.data?.errors;
      setErr(
        errors
          ? Object.values(errors).flat().join(" — ")
          : e2?.response?.data?.message || "Erreur modification"
      );
    } finally {
      setEditSaving(false);
    }
  };

  const toggleActive = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`${USERS_ENDPOINT}/${id}/toggle-active`);
      await load();
      setMsg("Statut modifié");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur toggle");
    }
  };

  const approveUser = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`${USERS_ENDPOINT}/${id}/approve`);
      await load();
      setMsg("Utilisateur approuvé ✓ (e-mail de confirmation envoyé)");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur approbation");
    }
  };

  const rejectUser = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.patch(`${USERS_ENDPOINT}/${id}/reject`);
      await load();
      setMsg("Utilisateur rejeté ✓ (e-mail de notification envoyé)");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur de rejet");
    }
  };

  const resetPassword = async (id) => {
    setMsg("");
    setErr("");
    try {
      await api.post(`${USERS_ENDPOINT}/${id}/reset-password`);
      setMsg("Mot de passe réinitialisé (email envoyé)");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur reset");
    }
  };

  // ✅ DELETE
  const deleteUser = async (u) => {
    setMsg("");
    setErr("");

    const fullName =
      `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email;

    if (!window.confirm(`Supprimer définitivement : ${fullName} ?`)) return;

    try {
      await api.delete(`${USERS_ENDPOINT}/${u.id}`);
      await load();
      setMsg("Utilisateur supprimé ✓");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur suppression");
    }
  };

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === "admin").length;
    const active = users.filter((u) => !!u.is_active).length;
    const pending = users.filter((u) => u.approval_status === "pending").length;
    const rejected = users.filter((u) => u.approval_status === "rejected").length;
    return { total, admins, active, pending, rejected };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = q.trim().toLowerCase();
    return users.filter((u) => {
      const fullName = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
      const email = (u.email || "").toLowerCase();
      const matchesQuery = !query || fullName.includes(query) || email.includes(query);
      const matchesRole = !roleFilter || u.role === roleFilter;
      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active" && !!u.is_active) ||
        (statusFilter === "inactive" && !u.is_active);
      const matchesApproval = !approvalFilter || u.approval_status === approvalFilter;
      return matchesQuery && matchesRole && matchesStatus && matchesApproval;
    });
  }, [users, q, roleFilter, statusFilter, approvalFilter]);

  const firstLetter = (u) =>
    (u.first_name || u.email || "U").trim()[0]?.toUpperCase() || "U";

  const AVATAR_COLORS = [
    ["#eff6ff", "#1d4ed8"],
    ["#f0fdf4", "#16a34a"],
    ["#fff7ed", "#ea580c"],
    ["#fdf4ff", "#9333ea"],
    ["#ecfdf5", "#059669"],
  ];
  const avatarColors = (id) => AVATAR_COLORS[id % AVATAR_COLORS.length];

  const S = {
    alert: (v) => ({
      marginBottom: 14,
      padding: 12,
      borderRadius: 12,
      fontWeight: 800,
      border: v === "ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
      background: v === "ok" ? "#ecfdf5" : "#fff1f2",
      color: v === "ok" ? "#166534" : "#be123c",
    }),
    headerRow: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 20,
    },
    btnPrimary: {
      border: "none",
      background: "#2563eb",
      color: "white",
      padding: "10px 18px",
      borderRadius: 12,
      cursor: "pointer",
      fontWeight: 800,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      whiteSpace: "nowrap",
      fontSize: 14,
      boxShadow: "0 8px 20px rgba(37,99,235,0.22)",
    },
    gridBox: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 20 },
    statCard: {
      background: "white",
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: "16px 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
    },
    iconBox: (bg) => ({ width: 44, height: 44, borderRadius: 12, background: bg, display: "grid", placeItems: "center" }),
    card: { background: "white", borderRadius: 14, border: "1px solid #e8eef8", padding: 18, boxShadow: "0 1px 2px rgba(15,23,42,0.04)" },
    toolbar: { display: "grid", gridTemplateColumns: "1fr 160px 160px 160px", gap: 12, alignItems: "center", marginBottom: 14 },
    searchWrap: { display: "flex", alignItems: "center", gap: 10, border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 12px", background: "white" },
    input: { border: "none", outline: "none", width: "100%", fontWeight: 600, color: "#0f172a" },
    select: { border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 12px", outline: "none", fontWeight: 700, background: "white", color: "#0f172a" },
    tableWrap: { overflow: "auto", border: "1px solid #e8eef8", borderRadius: 14 },
    table: { width: "100%", borderCollapse: "collapse", background: "white", minWidth: 1120 },
    th: { textAlign: "left", fontSize: 12, color: "#64748b", fontWeight: 900, padding: "12px 14px", background: "#f8fafc", borderBottom: "1px solid #e8eef8" },
    td: { padding: "13px 14px", color: "#0f172a", fontWeight: 700, verticalAlign: "middle", whiteSpace: "nowrap", borderBottom: "1px solid #f1f5f9" },
    actionBtnEdit: { border: "1px solid #bfdbfe", background: "#eff6ff", color: "#1d4ed8", padding: "7px 12px", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6 },
    actionBtn: { border: "1px solid #e5e7eb", background: "white", padding: "7px 12px", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6 },
    actionBtnWarn: { border: "1px solid #fed7aa", background: "#fff7ed", color: "#c2410c", padding: "7px 12px", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6 },
    actionBtnDanger: { border: "1px solid #fecaca", background: "#fff1f2", color: "#be123c", padding: "7px 12px", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6 },
    overlay: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.50)", display: "grid", placeItems: "center", zIndex: 200, padding: 16 },
    modalSm: { width: "min(720px,100%)", background: "white", borderRadius: 18, border: "1px solid #e8eef8", boxShadow: "0 24px 64px rgba(15,23,42,0.22)", overflow: "hidden" },
    modalHead: { padding: "18px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" },
    modalBody: { padding: "20px 20px" },
    modalGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
    field: { display: "grid", gap: 6 },
    label: { fontSize: 12, fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.4 },
    input2: { border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "10px 13px", outline: "none", fontWeight: 600, fontSize: 14, fontFamily: "inherit" },
    modalFooter: { padding: "14px 20px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end", gap: 10 },
    btnGhost: { border: "1px solid #e5e7eb", background: "white", padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontWeight: 700 },
  };

  const fo = (e) => (e.target.style.borderColor = "#2563eb");
  const bl = (e) => (e.target.style.borderColor = "#e5e7eb");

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

      <div style={S.gridBox}>
        {[
          { label: "Total", value: stats.total, color: "#64748b", bg: "#f1f5f9", icon: Users },
          { label: "Admins", value: stats.admins, color: "#2563eb", bg: "#eff6ff", icon: Shield },
          { label: "Actifs", value: stats.active, color: "#16a34a", bg: "#ecfdf5", icon: UserCheck },
          { label: "En attente", value: stats.pending, color: "#ea580c", bg: "#fff7ed", icon: RefreshCcw },
          { label: "Rejetés", value: stats.rejected, color: "#be123c", bg: "#fff1f2", icon: UserX },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} style={S.statCard}>
              <div>
                <div style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: s.color, lineHeight: 1, marginTop: 4 }}>{s.value}</div>
              </div>
              <div style={S.iconBox(s.bg)}><Icon size={20} color={s.color} /></div>
            </div>
          );
        })}
      </div>

      <div style={S.card}>
        <div style={{ fontSize: 18, fontWeight: 900, color: "#0f172a", marginBottom: 4 }}>Liste des utilisateurs</div>

        <div style={S.toolbar}>
          <div style={S.searchWrap}>
            <Search size={16} color="#94a3b8" />
            <input
              style={S.input}
              placeholder="Rechercher par nom ou email..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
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
          <select style={S.select} value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)}>
            <option value="">Approbation (Tous)</option>
            <option value="approved">Approuvé</option>
            <option value="pending">En attente</option>
            <option value="rejected">Rejeté</option>
          </select>
        </div>

        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Utilisateur</th>
                <th style={S.th}>Rôle</th>
                <th style={S.th}>Approbation</th>
                <th style={S.th}>Statut Compte</th>
                <th style={S.th}>Modifier</th>
                <th style={S.th}>Reset MDP</th>
                <th style={S.th}>Supprimer</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((u) => {
                const isActive = !!u.is_active;
                const [avatarBg, avatarColor] = avatarColors(u.id);
                const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.email;

                return (
                  <tr key={u.id}>
                    <td style={S.td}>
                       <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 999,
                            background: avatarBg,
                            color: avatarColor,
                            display: "grid",
                            placeItems: "center",
                            fontWeight: 900,
                            fontSize: 15,
                            flexShrink: 0,
                          }}
                        >
                          {firstLetter(u)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800 }}>{fullName}</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#64748b", fontSize: 12, fontWeight: 600, marginTop: 2 }}>
                            <Mail size={12} /> {u.email}
                            {!u.email_verified_at && (
                              <span style={{ color: "#ef4444", background: "#fef2f2", padding: "1px 6px", borderRadius: 4, fontSize: 10, fontWeight: 700 }}>Non vérifié</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={S.td}>{u.role}</td>
                    
                    <td style={S.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {u.approval_status === "approved" && (
                          <>
                            <span style={{ background: "#dcfce7", color: "#15803d", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>Approuvé</span>
                            <button
                              onClick={() => rejectUser(u.id)}
                              style={{ ...S.actionBtnDanger, padding: "4px 8px", fontSize: 11 }}
                              type="button"
                              title="Rejeter l'utilisateur"
                            >
                              <X size={11} /> Rejeter
                            </button>
                          </>
                        )}
                        {u.approval_status === "rejected" && (
                          <>
                            <span style={{ background: "#fee2e2", color: "#b91c1c", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>Rejeté</span>
                            <button
                              onClick={() => approveUser(u.id)}
                              style={{ ...S.actionBtn, background: "#10b981", color: "white", borderColor: "#10b981", padding: "4px 8px", fontSize: 11 }}
                              type="button"
                              title="Approuver l'utilisateur"
                            >
                              <Check size={11} /> Approuver
                            </button>
                          </>
                        )}
                        {(u.approval_status === "pending" || !u.approval_status) && (
                          <>
                            <span style={{ background: "#fef3c7", color: "#d97706", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>En attente</span>
                            <button
                              onClick={() => approveUser(u.id)}
                              style={{ ...S.actionBtn, background: "#10b981", color: "white", borderColor: "#10b981", padding: "4px 8px", fontSize: 11 }}
                              type="button"
                            >
                              <Check size={11} /> Approuver
                            </button>
                            <button
                              onClick={() => rejectUser(u.id)}
                              style={{ ...S.actionBtnDanger, padding: "4px 8px", fontSize: 11 }}
                              type="button"
                            >
                              <X size={11} /> Rejeter
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                    <td style={S.td}>
                      {u.approval_status === "pending" || !u.approval_status ? (
                        <span style={{ background: "#f1f5f9", color: "#64748b", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>Validation En Attente</span>
                      ) : u.approval_status === "rejected" ? (
                        <span style={{ background: "#fee2e2", color: "#be123c", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>Accès Refusé</span>
                      ) : isActive ? (
                        <span style={{ background: "#dcfce7", color: "#15803d", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>Actif</span>
                      ) : (
                        <span style={{ background: "#f1f5f9", color: "#64748b", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>Suspendu</span>
                      )}
                    </td>

                    <td style={S.td}>
                      <button style={S.actionBtnEdit} onClick={() => openEditModal(u)} type="button">
                        <Pencil size={13} /> Modifier
                      </button>
                    </td>

                    <td style={S.td}>
                      <button style={S.actionBtnWarn} onClick={() => resetPassword(u.id)} type="button">
                        <RefreshCcw size={13} /> Reset
                      </button>
                    </td>

                    <td style={S.td}>
                      <button style={S.actionBtnDanger} onClick={() => deleteUser(u)} type="button">
                        <Trash2 size={13} /> Supprimer
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td style={{ ...S.td, color: "#94a3b8", textAlign: "center", padding: 32 }} colSpan={7}>
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal Modifier ───────────────────────────────────── */}
      {openEdit && (
        <div style={S.overlay} onMouseDown={() => !editSaving && setOpenEdit(false)}>
          <div style={S.modalSm} onMouseDown={(e) => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>Modifier l'utilisateur</div>
              <button
                style={{ border: "1px solid #e5e7eb", background: "white", padding: 6, borderRadius: 8, cursor: "pointer" }}
                onClick={() => setOpenEdit(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={saveEdit}>
              <div style={S.modalBody}>
                <div style={{ display: "grid", gap: 14 }}>
                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Prénom</label>
                      <input style={S.input2} value={editForm.first_name} onChange={(e) => setEditForm((p) => ({ ...p, first_name: e.target.value }))} required onFocus={fo} onBlur={bl} />
                    </div>
                    <div style={S.field}>
                      <label style={S.label}>Nom</label>
                      <input style={S.input2} value={editForm.last_name} onChange={(e) => setEditForm((p) => ({ ...p, last_name: e.target.value }))} required onFocus={fo} onBlur={bl} />
                    </div>
                  </div>

                  <div style={S.field}>
                    <label style={S.label}>Email</label>
                    <input style={S.input2} type="email" value={editForm.email} onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))} required onFocus={fo} onBlur={bl} />
                  </div>

                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Téléphone</label>
                      <input style={S.input2} value={editForm.phone} onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                    <div style={S.field}>
                      <label style={S.label}>Adresse</label>
                      <input style={S.input2} value={editForm.address} onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                  </div>

                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Compétence</label>
                      <input style={S.input2} value={editForm.competence} onChange={(e) => setEditForm((p) => ({ ...p, competence: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                    <div style={S.field}>
                      <label style={S.label}>Statut juridique</label>
                      <input style={S.input2} value={editForm.statut_juridique} onChange={(e) => setEditForm((p) => ({ ...p, statut_juridique: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                  </div>

                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Rôle</label>
                      <select style={{ ...S.input2, background: "white" }} value={editForm.role} onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value }))}>
                        <option value="user">Utilisateur</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>

                    <div style={S.field}>
                      <label style={S.label}>Statut du compte</label>
                      <select
                        style={{ ...S.input2, background: "white" }}
                        value={editForm.is_active ? "1" : "0"}
                        onChange={(e) => setEditForm((p) => ({ ...p, is_active: e.target.value === "1" }))}
                      >
                        <option value="1">Actif</option>
                        <option value="0">Inactif</option>
                      </select>
                    </div>
                  </div>

                  <div style={S.field}>
                    <label style={S.label}>État d'approbation</label>
                    <select
                      style={{ ...S.input2, background: "white" }}
                      value={editForm.approval_status || "approved"}
                      onChange={(e) => setEditForm((p) => ({ ...p, approval_status: e.target.value }))}
                    >
                      <option value="approved">Approuvé</option>
                      <option value="pending">En attente</option>
                      <option value="rejected">Rejeté</option>
                    </select>
                  </div>
                </div>
              </div>

              <div style={S.modalFooter}>
                <button type="button" style={S.btnGhost} onClick={() => setOpenEdit(false)} disabled={editSaving}>
                  Annuler
                </button>
                <button type="submit" style={S.btnPrimary} disabled={editSaving}>
                  {editSaving ? "Sauvegarde…" : (
                    <>
                      <Pencil size={14} /> Enregistrer
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal Créer ───────────────────────────────────────── */}
      {openCreate && (
        <div style={S.overlay} onMouseDown={() => setOpenCreate(false)}>
          <div style={S.modalSm} onMouseDown={(e) => e.stopPropagation()}>
            <div style={S.modalHead}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>Nouvel utilisateur</div>
              <button
                style={{ border: "1px solid #e5e7eb", background: "white", padding: 6, borderRadius: 8, cursor: "pointer" }}
                onClick={() => setOpenCreate(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={createUser}>
              <div style={S.modalBody}>
                <div style={{ display: "grid", gap: 14 }}>
                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Prénom</label>
                      <input style={S.input2} value={form.first_name} onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))} required onFocus={fo} onBlur={bl} />
                    </div>
                    <div style={S.field}>
                      <label style={S.label}>Nom</label>
                      <input style={S.input2} value={form.last_name} onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))} required onFocus={fo} onBlur={bl} />
                    </div>
                  </div>

                  <div style={S.field}>
                    <label style={S.label}>Email</label>
                    <input style={S.input2} type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required onFocus={fo} onBlur={bl} />
                  </div>

                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Téléphone</label>
                      <input style={S.input2} value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                    <div style={S.field}>
                      <label style={S.label}>Adresse</label>
                      <input style={S.input2} value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                  </div>

                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Compétence</label>
                      <input style={S.input2} value={form.competence} onChange={(e) => setForm((p) => ({ ...p, competence: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                    <div style={S.field}>
                      <label style={S.label}>Statut juridique</label>
                      <input style={S.input2} value={form.statut_juridique} onChange={(e) => setForm((p) => ({ ...p, statut_juridique: e.target.value }))} onFocus={fo} onBlur={bl} />
                    </div>
                  </div>

                  <div style={S.modalGrid}>
                    <div style={S.field}>
                      <label style={S.label}>Rôle</label>
                      <select style={{ ...S.input2, background: "white" }} value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
                        <option value="user">Utilisateur</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>

                    <div style={S.field}>
                      <label style={S.label}>Statut du compte</label>
                      <select
                        style={{ ...S.input2, background: "white" }}
                        value={form.is_active ? "1" : "0"}
                        onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.value === "1" }))}
                      >
                        <option value="1">Actif</option>
                        <option value="0">Inactif</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div style={S.modalFooter}>
                <button type="button" style={S.btnGhost} onClick={() => setOpenCreate(false)}>
                  Annuler
                </button>
                <button type="submit" style={S.btnPrimary}>
                  <Plus size={16} /> Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}