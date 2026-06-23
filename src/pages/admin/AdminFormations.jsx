import { useEffect, useState, useMemo } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Plus, Calendar, MapPin, Users, Check, X,
  Trash2, Edit3, Loader2, Search, ClipboardList, CheckSquare, Square, CheckCircle2, Lock
} from "lucide-react";

export default function AdminFormations() {
  const [formations, setFormations] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [formationDetails, setFormationDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);

  // Search & Filter
  const [userSearch, setUserSearch] = useState("");
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Status & Tabs state
  const [formStatus, setFormStatus] = useState("active");
  const [activeTab, setActiveTab] = useState("all");

  const filteredFormations = useMemo(() => {
    const now = new Date();
    if (activeTab === "all") return formations;
    if (activeTab === "planned") {
      return formations.filter(f => f.status === "active" && new Date(f.scheduled_at) >= now);
    }
    if (activeTab === "history") {
      return formations.filter(f => f.status === "active" && new Date(f.scheduled_at) < now);
    }
    return formations.filter(f => f.status === activeTab);
  }, [formations, activeTab]);

  // Load Formations and Users
  const loadData = async () => {
    try {
      const resFormations = await api.get("/admin/formations");
      setFormations(resFormations.data || []);
      
      const resUsers = await api.get("/admin/users");
      const activeUsers = (resUsers.data || []).filter(u => u.is_active && u.role !== "admin");
      setUsers(activeUsers);
    } catch (e) {
      setError("Erreur lors du chargement des données.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        // Silently reload the left list
        api.get("/admin/formations").then(resFormations => {
          setFormations(resFormations.data || []);
        }).catch(() => {});

        // Silently reload the details of the active formation if one is selected
        if (selectedFormation) {
          api.get(`/admin/formations/${selectedFormation.id}`).then(resDetails => {
            setFormationDetails(resDetails.data);
          }).catch(() => {});
        }
      }
    }, 10000); // refresh every 10 seconds

    return () => clearInterval(interval);
  }, [selectedFormation]);

  // Fetch formation details
  const loadFormationDetails = async (id) => {
    setDetailsLoading(true);
    try {
      const res = await api.get(`/admin/formations/${id}`);
      setFormationDetails(res.data);
    } catch (e) {
      setError("Erreur lors du chargement des détails de la formation.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSelectFormation = (f) => {
    setSelectedFormation(f);
    loadFormationDetails(f.id);
  };

  // Create Formation
  const handleCreateFormation = async (e) => {
    e.preventDefault();
    if (selectedUserIds.length === 0) {
      setError("Veuillez sélectionner au moins un participant.");
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.post("/admin/formations", {
        title: formTitle,
        description: formDescription,
        scheduled_at: `${formDate}T${formTime}`,
        location: formLocation,
        user_ids: selectedUserIds
      });
      setMessage("La formation a été planifiée et les e-mails d'invitation ont été envoyés.");
      setShowAddModal(false);
      // Reset form
      setFormTitle("");
      setFormDescription("");
      setFormDate("");
      setFormTime("");
      setFormLocation("");
      setSelectedUserIds([]);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la création de la formation.");
    } finally {
      setLoading(false);
    }
  };

  // Edit Formation
  const handleOpenEdit = (f) => {
    setSelectedFormation(f);
    setFormTitle(f.title);
    setFormDescription(f.description || "");
    if (f.scheduled_at) {
      const d = new Date(f.scheduled_at);
      const dateStr = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const timeStr = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      setFormDate(dateStr);
      setFormTime(timeStr);
    } else {
      setFormDate("");
      setFormTime("");
    }
    setFormLocation(f.location || "");
    setFormStatus(f.status || "active");
    setShowEditModal(true);
  };

  const handleUpdateFormation = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.put(`/admin/formations/${selectedFormation.id}`, {
        title: formTitle,
        description: formDescription,
        scheduled_at: `${formDate}T${formTime}`,
        location: formLocation,
        status: formStatus
      });
      setMessage("Formation modifiée avec succès.");
      setShowEditModal(false);
      await loadData();
      if (selectedFormation) {
        await loadFormationDetails(selectedFormation.id);
      }
    } catch (err) {
      setError("Erreur lors de la modification.");
    } finally {
      setLoading(false);
    }
  };

  // Delete Formation
  const handleDeleteFormation = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler cette formation ?")) return;
    setLoading(true);
    try {
      await api.delete(`/admin/formations/${id}`);
      setMessage("Formation annulée.");
      setSelectedFormation(null);
      setFormationDetails(null);
      await loadData();
    } catch (err) {
      setError("Erreur lors de l'annulation.");
    } finally {
      setLoading(false);
    }
  };

  // Save Attendances
  const handleSaveAttendance = async () => {
    if (!formationDetails) return;
    setSavingAttendance(true);
    setError("");
    setMessage("");
    try {
      const attendancesPayload = formationDetails.attendances.map(a => ({
        user_id: a.user_id,
        attendance_status: a.attendance_status
      }));
      await api.post(`/admin/formations/${formationDetails.formation.id}/attendance`, {
        attendances: attendancesPayload,
        lock: true
      });
      setMessage("Présences enregistrées et feuille d'émargement verrouillée.");
      setTimeout(() => setMessage(""), 3000);
      await loadFormationDetails(formationDetails.formation.id);
      await loadData();
    } catch (err) {
      setError("Erreur lors de l'enregistrement des présences.");
    } finally {
      setSavingAttendance(false);
    }
  };

  // Update local attendance status in state and persist instantly to database
  const handleLocalAttendanceChange = async (userId, newStatus) => {
    if (!formationDetails) return;

    // 1. Update React state immediately for responsive UI
    setFormationDetails(prev => ({
      ...prev,
      attendances: prev.attendances.map(a => 
        a.user_id === userId ? { ...a, attendance_status: newStatus } : a
      )
    }));

    // 2. Persist to database in background
    try {
      const updatedPayload = formationDetails.attendances.map(a => ({
        user_id: a.user_id,
        attendance_status: a.user_id === userId ? newStatus : a.attendance_status
      }));

      await api.post(`/admin/formations/${formationDetails.formation.id}/attendance`, {
        attendances: updatedPayload
      });

      // Silently refresh details and left list to update counts
      api.get(`/admin/formations/${formationDetails.formation.id}`).then(resDetails => {
        setFormationDetails(resDetails.data);
      }).catch(() => {});
      
      api.get("/admin/formations").then(resFormations => {
        setFormations(resFormations.data || []);
      }).catch(() => {});
    } catch (err) {
      setError("Erreur lors de la sauvegarde automatique du statut de présence.");
      setTimeout(() => setError(""), 3000);
    }
  };

  // Invite more people modal
  const handleInviteMore = async (e) => {
    e.preventDefault();
    if (selectedUserIds.length === 0) return;
    setLoading(true);
    setError("");
    try {
      await api.post(`/admin/formations/${selectedFormation.id}/invite`, {
        user_ids: selectedUserIds
      });
      setMessage("Invitations envoyées avec succès.");
      setShowInviteModal(false);
      setSelectedUserIds([]);
      await loadFormationDetails(selectedFormation.id);
    } catch (err) {
      setError("Erreur lors de l'envoi des invitations.");
    } finally {
      setLoading(false);
    }
  };

  // Users who are not yet invited to the selected formation
  const nonInvitedUsers = useMemo(() => {
    if (!formationDetails || !users) return [];
    const invitedUserIds = formationDetails.attendances.map(a => a.user_id);
    return users.filter(u => !invitedUserIds.includes(u.id));
  }, [formationDetails, users]);

  // Filters
  const filteredUsersForInvite = users.filter(u => 
    `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredNonInvitedUsers = nonInvitedUsers.filter(u => 
    `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredAttendances = useMemo(() => {
    if (!formationDetails?.attendances) return [];
    return formationDetails.attendances.filter(a => 
      `${a.user?.first_name} ${a.user?.last_name} ${a.user?.email}`.toLowerCase().includes(attendanceSearch.toLowerCase())
    );
  }, [formationDetails, attendanceSearch]);

  const toggleUserSelection = (userId) => {
    setSelectedUserIds(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const selectAllUsers = (usersList) => {
    const listIds = usersList.map(u => u.id);
    const allSelected = listIds.every(id => selectedUserIds.includes(id));
    if (allSelected) {
      setSelectedUserIds(prev => prev.filter(id => !listIds.includes(id)));
    } else {
      setSelectedUserIds(prev => [...new Set([...prev, ...listIds])]);
    }
  };

  // Custom Colors
  const colors = {
    primary: "#0054A6",
    accent: "#F39200",
    text: "#0f172a",
    textSoft: "#64748b",
    bg: "#f8fafc",
    cardBg: "#ffffff",
    border: "#e2e8f0"
  };

  return (
    <AdminLayout title="Formations & Présences" subtitle="Gérez les sessions de formation, invitez les incubés et validez les présences">
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        
        {/* Messages */}
        {message && (
          <div style={{ padding: 12, borderRadius: 10, background: "#ecfdf5", border: "1px solid #bbf7d0", color: "#166534", fontWeight: 700, fontSize: 14 }}>
            {message}
          </div>
        )}
        {error && (
          <div style={{ padding: 12, borderRadius: 10, background: "#fff1f2", border: "1px solid #fecaca", color: "#be123c", fontWeight: 700, fontSize: 14 }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: colors.text }}>Sessions de Formation</h2>
          <button 
            onClick={() => {
              setSelectedUserIds([]);
              setShowAddModal(true);
            }}
            style={{
              padding: "10px 16px", background: colors.primary, color: "white", border: "none", borderRadius: 10,
              fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
              boxShadow: "0 4px 12px rgba(0, 84, 166, 0.2)"
            }}
          >
            <Plus size={16} /> Planifier une formation
          </button>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div style={{ display: "grid", placeItems: "center", padding: 100 }}>
            <Loader2 size={40} style={{ animation: "spin 1s linear infinite", color: colors.primary }} />
            <div style={{ marginTop: 12, fontSize: 14, color: colors.textSoft, fontWeight: 700 }}>Chargement des formations...</div>
          </div>
        ) : (
          <>
                    <div style={{ display: "flex", gap: 10, borderBottom: `1px solid ${colors.border}`, paddingBottom: 12 }}>
              {[
                { id: "all", label: "Toutes" },
                { id: "planned", label: "Planifiées" },
                { id: "history", label: "Historique / Terminées" },
                { id: "postponed", label: "Reportées" },
                { id: "cancelled", label: "Annulées" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: "8px 16px",
                    background: activeTab === tab.id ? colors.primary : "transparent",
                    color: activeTab === tab.id ? "white" : colors.textSoft,
                    border: "none",
                    borderRadius: 8,
                    fontWeight: 800,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 150ms",
                    boxShadow: activeTab === tab.id ? "0 2px 6px rgba(0, 84, 166, 0.15)" : "none"
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Main Grid: Formations list + Detail Panel */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
            
            {/* List of Formations */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {filteredFormations.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", background: "white", borderRadius: 16, border: `1px solid ${colors.border}`, color: colors.textSoft }}>
                  <ClipboardList size={40} style={{ marginBottom: 10, opacity: 0.5 }} />
                  <div>Aucune formation planifiée pour le moment.</div>
                </div>
              ) : (
                filteredFormations.map((f) => {
                  const isSelected = selectedFormation?.id === f.id;
                  const dateStr = new Date(f.scheduled_at).toLocaleDateString("fr-FR", {
                    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
                  });

                  const now = new Date();
                  const isPast = new Date(f.scheduled_at) < now;

                  let statusColor = "#dc2626";
                  let statusLabel = "Annulée";

                  if (f.status === "active") {
                    if (isPast) {
                      statusColor = "#3b82f6";
                      statusLabel = "Terminée";
                    } else {
                      statusColor = "#16a34a";
                      statusLabel = "Active";
                    }
                  } else if (f.status === "postponed") {
                    statusColor = "#d97706";
                    statusLabel = "Reportée";
                  }

                  return (
                    <div 
                      key={f.id} 
                      onClick={() => handleSelectFormation(f)}
                      style={{
                        padding: 20, background: isSelected ? "#f0f7ff" : "white",
                        borderRadius: 16, border: isSelected ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                        cursor: "pointer", transition: "all 150ms",
                        boxShadow: "0 4px 6px rgba(15,23,42,0.02)"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 10 }}>
                        <div>
                          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: colors.text, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            {f.title}
                            <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 12, background: statusColor + "15", color: statusColor, fontWeight: 900 }}>
                              {statusLabel}
                            </span>
                          </h3>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          {!isPast && f.status !== "cancelled" && (
                            <>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleOpenEdit(f); }}
                                style={{ padding: 6, background: "#f1f5f9", border: "none", borderRadius: 8, cursor: "pointer", color: colors.textSoft }}
                                title="Modifier"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleDeleteFormation(f.id); }}
                                style={{ padding: 6, background: "#fff1f2", border: "none", borderRadius: 8, cursor: "pointer", color: "#be123c" }}
                                title="Annuler la formation"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <p style={{ margin: "0 0 14px", fontSize: 13, color: colors.textSoft, lineClamp: 2, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {f.description || "Aucune description."}
                      </p>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: colors.textSoft, fontWeight: 700 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Calendar size={13} color={colors.accent} /> {dateStr}
                        </div>
                        {f.location && (
                          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                            <MapPin size={13} color={colors.primary} /> {f.location}
                          </div>
                        )}
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Users size={13} /> {f.total_invited || 0} Invités ({f.total_accepted || 0} confirmés, {f.total_present || 0} présents)
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Attendance & Detail Panel */}
            <div style={{ background: "white", borderRadius: 16, border: `1px solid ${colors.border}`, padding: 24, minHeight: 300, boxShadow: "0 4px 6px rgba(15,23,42,0.02)" }}>
              {!selectedFormation ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", minHeight: 250, color: colors.textSoft }}>
                  <ClipboardList size={48} style={{ opacity: 0.3, marginBottom: 12 }} />
                  <div>Sélectionnez une formation pour gérer la feuille de présence.</div>
                </div>
              ) : detailsLoading ? (
                <div style={{ display: "grid", placeItems: "center", height: "100%", minHeight: 250 }}>
                  <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: colors.primary }} />
                </div>
              ) : formationDetails ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 900, color: colors.text }}>{formationDetails.formation.title}</h3>
                    <div style={{ fontSize: 13, color: colors.textSoft }}>
                      Le {new Date(formationDetails.formation.scheduled_at).toLocaleString("fr-FR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                      {formationDetails.formation.location && ` à ${formationDetails.formation.location}`}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 10 }}>
                    {!(new Date(formationDetails.formation.scheduled_at) < new Date()) && formationDetails.formation.status !== "cancelled" && !formationDetails.formation.attendance_validated && (
                      <button 
                        onClick={() => {
                          setSelectedUserIds([]);
                          setShowInviteModal(true);
                        }}
                        style={{
                          padding: "8px 12px", background: "#f1f5f9", border: `1px solid ${colors.border}`, borderRadius: 8,
                          fontSize: 12, fontWeight: 800, cursor: "pointer", color: colors.text
                        }}
                      >
                        Inviter d'autres personnes
                      </button>
                    )}
                    {formationDetails.formation.attendance_validated ? (
                      <div style={{ padding: "8px 14px", background: "#dcfce7", color: "#15803d", borderRadius: 10, fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", gap: 6, border: "1px solid #bbf7d0" }}>
                        <Lock size={13} /> Présences Validées & Verrouillées
                      </div>
                    ) : (
                      formationDetails.formation.status !== "cancelled" && (
                        <button 
                          onClick={handleSaveAttendance}
                          disabled={savingAttendance}
                          style={{
                            padding: "8px 12px", 
                            background: message === "Présences enregistrées et feuille d'émargement verrouillée." 
                              ? "#16a34a" 
                              : error === "Erreur lors de l'enregistrement des présences." 
                                ? "#dc2626" 
                                : colors.primary, 
                            color: "white", 
                            border: "none", 
                            borderRadius: 8,
                            fontSize: 12, 
                            fontWeight: 800, 
                            cursor: "pointer", 
                            display: "flex", 
                            alignItems: "center", 
                            gap: 6,
                            boxShadow: message === "Présences enregistrées et feuille d'émargement verrouillée."
                              ? "0 2px 6px rgba(22, 163, 74, 0.15)"
                              : error === "Erreur lors de l'enregistrement des présences."
                                ? "0 2px 6px rgba(220, 38, 38, 0.15)"
                                : "0 2px 6px rgba(0, 84, 166, 0.15)",
                            transition: "all 200ms ease"
                          }}
                        >
                          {message === "Présences enregistrées et feuille d'émargement verrouillée." ? (
                            <CheckCircle2 size={13} />
                          ) : error === "Erreur lors de l'enregistrement des présences." ? (
                            <X size={13} />
                          ) : savingAttendance ? (
                            <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                          ) : (
                            <Check size={13} />
                          )}
                          {message === "Présences enregistrées et feuille d'émargement verrouillée." 
                            ? "Présences validées !" 
                            : error === "Erreur lors de l'enregistrement des présences." 
                              ? "Erreur d'enregistrement !" 
                              : "Valider & Verrouiller la présence"}
                        </button>
                      )
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "8px 12px" }}>
                    <Search size={14} color={colors.textSoft} />
                    <input 
                      type="text" 
                      placeholder="Filtrer les participants..." 
                      value={attendanceSearch}
                      onChange={(e) => setAttendanceSearch(e.target.value)}
                      style={{ border: "none", outline: "none", width: "100%", fontSize: 13 }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 350, overflowY: "auto" }}>
                    {filteredAttendances.length === 0 ? (
                      <div style={{ textSilent: true, textAlign: "center", padding: 20, color: colors.textSoft }}>
                        Aucun participant trouvé.
                      </div>
                    ) : (
                      filteredAttendances.map((a) => {
                        const rsvpColor = 
                          a.invitation_status === "accepted" ? "#16a34a" :
                          a.invitation_status === "declined" ? "#dc2626" : "#eab308";
                        
                        const rsvpText = 
                          a.invitation_status === "accepted" ? "Confirmé" :
                          a.invitation_status === "declined" ? "Refusé" : "En attente";
                        
                        const isCancelled = formationDetails.formation.status === "cancelled";
                        const isReadOnly = isCancelled || formationDetails.formation.attendance_validated;

                        return (
                          <div 
                            key={a.id}
                            style={{
                              display: "flex", justifyContent: "space-between", alignItems: "center",
                              padding: "10px 14px", border: `1px solid ${colors.border}`, borderRadius: 10,
                              background: colors.bg
                            }}
                          >
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 800, color: colors.text }}>
                                {a.user?.first_name} {a.user?.last_name}
                              </div>
                              <div style={{ fontSize: 11, color: colors.textSoft }}>
                                {a.user?.email} • Invitation: <span style={{ color: rsvpColor, fontWeight: 800 }}>{rsvpText}</span>
                              </div>
                            </div>

                            {/* Presence selection toggles or Read-only badge */}
                            {isReadOnly ? (
                              <div style={{ display: "flex", gap: 4 }}>
                                {a.attendance_status === "present" && (
                                  <span style={{ padding: "4px 10px", borderRadius: 12, background: "#dcfce7", color: "#15803d", fontSize: 11, fontWeight: 900 }}>
                                    Présent
                                  </span>
                                )}
                                {a.attendance_status === "absent" && (
                                  <span style={{ padding: "4px 10px", borderRadius: 12, background: "#fee2e2", color: "#b91c1c", fontSize: 11, fontWeight: 900 }}>
                                    Absent
                                  </span>
                                )}
                                {a.attendance_status === "pending" && (
                                  <span style={{ padding: "4px 10px", borderRadius: 12, background: "#f1f5f9", color: "#64748b", fontSize: 11, fontWeight: 900 }}>
                                    Non marqué
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div style={{ display: "flex", gap: 4 }}>
                                <button
                                  onClick={() => handleLocalAttendanceChange(a.user_id, "present")}
                                  style={{
                                    padding: "4px 8px", borderRadius: 6, fontSize: 11, fontWeight: 800, cursor: "pointer",
                                    border: a.attendance_status === "present" ? "1px solid #16a34a" : `1px solid ${colors.border}`,
                                    background: a.attendance_status === "present" ? "#dcfce7" : "white",
                                    color: a.attendance_status === "present" ? "#15803d" : colors.textSoft
                                  }}
                                >
                                  Présent
                                </button>
                                <button
                                  onClick={() => handleLocalAttendanceChange(a.user_id, "absent")}
                                  style={{
                                    padding: "4px 8px", borderRadius: 6, fontSize: 11, fontWeight: 800, cursor: "pointer",
                                    border: a.attendance_status === "absent" ? "1px solid #dc2626" : `1px solid ${colors.border}`,
                                    background: a.attendance_status === "absent" ? "#fee2e2" : "white",
                                    color: a.attendance_status === "absent" ? "#b91c1c" : colors.textSoft
                                  }}
                                >
                                  Absent
                                </button>
                                <button
                                  onClick={() => handleLocalAttendanceChange(a.user_id, "pending")}
                                  style={{
                                    padding: "4px 8px", borderRadius: 6, fontSize: 11, fontWeight: 800, cursor: "pointer",
                                    border: a.attendance_status === "pending" ? "1px solid #eab308" : `1px solid ${colors.border}`,
                                    background: a.attendance_status === "pending" ? "#fef9c3" : "white",
                                    color: a.attendance_status === "pending" ? "#a16207" : colors.textSoft
                                  }}
                                >
                                  ?
                                </button>
                               </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </>
      )}

      </div>

      {/* Modal: Planifier Formation */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <div style={{ background: "white", borderRadius: 20, width: "100%", maxWidth: 600, padding: 24, maxHeight: "90vh", overflowY: "auto", border: `1px solid ${colors.border}`, boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: colors.text }}>Planifier une formation</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: colors.textSoft }}><X size={20} /></button>
            </div>

            <form onSubmit={handleCreateFormation} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Titre de la formation *</label>
                <input 
                  type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="ex: Introduction à l'impression 3D"
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Description</label>
                <textarea 
                  value={formDescription} onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Objectifs, prérequis..." rows={3}
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14, resize: "vertical" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Date *</label>
                  <input 
                    type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)}
                    style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Heure *</label>
                  <input 
                    type="time" required value={formTime} onChange={(e) => setFormTime(e.target.value)}
                    style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Lieu / Salle</label>
                <input 
                  type="text" value={formLocation} onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="ex: Atelier principal"
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                />
              </div>

              {/* User Selection List */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Sélectionner les Incubés à inviter * ({selectedUserIds.length} sélectionnés)</label>
                  <button 
                    type="button" 
                    onClick={() => selectAllUsers(filteredUsersForInvite)}
                    style={{ background: "none", border: "none", color: colors.primary, fontWeight: 800, fontSize: 11, cursor: "pointer" }}
                  >
                    Tout sélectionner / Désélectionner
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "6px 10px", marginBottom: 10 }}>
                  <Search size={13} color={colors.textSoft} />
                  <input 
                    type="text" placeholder="Rechercher des incubés..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
                    style={{ border: "none", outline: "none", width: "100%", fontSize: 12 }}
                  />
                </div>

                <div style={{ maxHeight: 180, overflowY: "auto", border: `1px solid ${colors.border}`, borderRadius: 10, padding: 10 }}>
                  {filteredUsersForInvite.length === 0 ? (
                    <div style={{ fontSize: 12, color: colors.textSoft, textAlign: "center", padding: 10 }}>Aucun incubé trouvé.</div>
                  ) : (
                    filteredUsersForInvite.map((u) => {
                      const isSelected = selectedUserIds.includes(u.id);
                      return (
                        <div 
                          key={u.id}
                          onClick={() => toggleUserSelection(u.id)}
                          style={{
                            display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8,
                            cursor: "pointer", background: isSelected ? "#f0f7ff" : "transparent"
                          }}
                        >
                          {isSelected ? <CheckSquare size={16} color={colors.primary} /> : <Square size={16} color={colors.textSoft} />}
                          <span style={{ fontSize: 13, fontWeight: 700, color: colors.text }}>{u.first_name} {u.last_name}</span>
                          <span style={{ fontSize: 11, color: colors.textSoft }}>({u.email})</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10 }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: "10px 16px", background: "white", border: `1px solid ${colors.border}`, borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>
                  Annuler
                </button>
                <button type="submit" style={{ padding: "10px 16px", background: colors.primary, color: "white", border: "none", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>
                  Créer et Envoyer les invitations
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Modifier Formation */}
      {showEditModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <div style={{ background: "white", borderRadius: 20, width: "100%", maxWidth: 500, padding: 24, border: `1px solid ${colors.border}`, boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: colors.text }}>Modifier la formation</h3>
              <button onClick={() => setShowEditModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: colors.textSoft }}><X size={20} /></button>
            </div>

            <form onSubmit={handleUpdateFormation} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Titre *</label>
                <input 
                  type="text" required value={formTitle} onChange={(e) => setFormTitle(e.target.value)}
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Description</label>
                <textarea 
                  value={formDescription} onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14, resize: "vertical" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Date *</label>
                  <input 
                    type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)}
                    style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Heure *</label>
                  <input 
                    type="time" required value={formTime} onChange={(e) => setFormTime(e.target.value)}
                    style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Lieu</label>
                <input 
                  type="text" value={formLocation} onChange={(e) => setFormLocation(e.target.value)}
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Statut</label>
                <select 
                  value={formStatus} onChange={(e) => setFormStatus(e.target.value)}
                  style={{ width: "100%", padding: 10, border: `1px solid ${colors.border}`, borderRadius: 10, marginTop: 4, outline: "none", fontSize: 14, background: "white" }}
                >
                  <option value="active">Active</option>
                  <option value="postponed">Reportée (Postponed)</option>
                  <option value="cancelled">Annulée (Cancelled)</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10 }}>
                <button type="button" onClick={() => setShowEditModal(false)} style={{ padding: "10px 16px", background: "white", border: `1px solid ${colors.border}`, borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>
                  Annuler
                </button>
                <button type="submit" style={{ padding: "10px 16px", background: colors.primary, color: "white", border: "none", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Inviter d'autres personnes */}
      {showInviteModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <div style={{ background: "white", borderRadius: 20, width: "100%", maxWidth: 500, padding: 24, border: `1px solid ${colors.border}`, boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: colors.text }}>Inviter d'autres personnes</h3>
              <button onClick={() => setShowInviteModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: colors.textSoft }}><X size={20} /></button>
            </div>

            <form onSubmit={handleInviteMore} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 800, color: colors.textSoft, textTransform: "uppercase" }}>Sélectionner les Incubés à inviter * ({selectedUserIds.length} sélectionnés)</label>
                  <button 
                    type="button" 
                    onClick={() => selectAllUsers(filteredNonInvitedUsers)}
                    style={{ background: "none", border: "none", color: colors.primary, fontWeight: 800, fontSize: 11, cursor: "pointer" }}
                  >
                    Tout sélectionner / Désélectionner
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "6px 10px", marginBottom: 10 }}>
                  <Search size={13} color={colors.textSoft} />
                  <input 
                    type="text" placeholder="Rechercher..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
                    style={{ border: "none", outline: "none", width: "100%", fontSize: 12 }}
                  />
                </div>

                <div style={{ maxHeight: 220, overflowY: "auto", border: `1px solid ${colors.border}`, borderRadius: 10, padding: 10 }}>
                  {filteredNonInvitedUsers.length === 0 ? (
                    <div style={{ fontSize: 12, color: colors.textSoft, textAlign: "center", padding: 10 }}>Tout le monde a déjà été invité à cet atelier.</div>
                  ) : (
                    filteredNonInvitedUsers.map((u) => {
                      const isSelected = selectedUserIds.includes(u.id);
                      return (
                        <div 
                          key={u.id}
                          onClick={() => toggleUserSelection(u.id)}
                          style={{
                            display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8,
                            cursor: "pointer", background: isSelected ? "#f0f7ff" : "transparent"
                          }}
                        >
                          {isSelected ? <CheckSquare size={16} color={colors.primary} /> : <Square size={16} color={colors.textSoft} />}
                          <span style={{ fontSize: 13, fontWeight: 700, color: colors.text }}>{u.first_name} {u.last_name}</span>
                          <span style={{ fontSize: 11, color: colors.textSoft }}>({u.email})</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10 }}>
                <button type="button" onClick={() => setShowInviteModal(false)} style={{ padding: "10px 16px", background: "white", border: `1px solid ${colors.border}`, borderRadius: 10, fontWeight: 800, cursor: "pointer" }}>
                  Annuler
                </button>
                <button type="submit" disabled={selectedUserIds.length === 0} style={{ padding: "10px 16px", background: colors.primary, color: "white", border: "none", borderRadius: 10, fontWeight: 800, cursor: "pointer", opacity: selectedUserIds.length === 0 ? 0.5 : 1 }}>
                  Envoyer les invitations
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
