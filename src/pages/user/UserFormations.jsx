import { useEffect, useState } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import { Calendar, MapPin, Check, X, Loader2, ClipboardList, Clock } from "lucide-react";

export default function UserFormations() {
  const [activeTab, setActiveTab] = useState("invitations"); // invitations or history
  const [invitations, setInvitations] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const resInv = await api.get("/formations/my-invitations");
      setInvitations(resInv.data || []);
      
      const resHist = await api.get("/formations/my-history");
      setHistory(resHist.data || []);
    } catch (e) {
      setError("Erreur lors du chargement des formations.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Auto-refresh every 15 seconds to sync admin changes in near real-time
    const interval = setInterval(() => {
      if (!document.hidden) {
        loadData(true);
      }
    }, 15000);

    // Refresh when user refocuses the page
    const onFocus = () => {
      loadData(true);
    };

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const handleResponse = async (attendanceId, status) => {
    setActionLoadingId(attendanceId);
    setError("");
    setMessage("");
    try {
      await api.post(`/formations/invitations/${attendanceId}/respond`, { status });
      setMessage(status === "accepted" ? "Vous avez accepté l'invitation avec succès !" : "Vous avez décliné l'invitation.");
      setTimeout(() => setMessage(""), 4000);
      await loadData();
    } catch (e) {
      setError("Erreur lors de la réponse à l'invitation.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleMarkPresence = async (attendanceId) => {
    setActionLoadingId(attendanceId);
    setError("");
    setMessage("");
    try {
      const res = await api.post(`/formations/invitations/${attendanceId}/mark-presence`);
      setMessage(res.data.message || "Votre présence a été enregistrée avec succès !");
      setTimeout(() => setMessage(""), 4000);
      await loadData();
    } catch (e) {
      setError(e?.response?.data?.message || "Erreur lors de l'enregistrement de la présence.");
      setTimeout(() => setError(""), 4000);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Custom colors matching FabLab IDS guidelines
  const colors = {
    primary: "#0054A6",
    accent: "#F39200",
    text: "#0f172a",
    textSoft: "#64748b",
    bg: "#f8fafc",
    border: "#e2e8f0"
  };

  const isTodayOrFuture = (dateStr) => {
    if (!dateStr) return false;
    const scheduled = new Date(dateStr);
    const today = new Date();
    const scheduledDateOnly = new Date(scheduled.getFullYear(), scheduled.getMonth(), scheduled.getDate());
    const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return scheduledDateOnly >= todayDateOnly;
  };

  // Filter lists based on invitation status and scheduled date
  const pendingInvitations = invitations;
  
  const upcomingFormations = history.filter(h => 
    h.invitation_status === "accepted" && 
    (h.formation?.status === "postponed" || (h.formation?.status === "active" && isTodayOrFuture(h.formation?.scheduled_at)))
  );

  const pastHistory = history.filter(h => 
    h.invitation_status === "declined" || 
    h.formation?.status === "cancelled" || 
    (h.formation?.status === "active" && !isTodayOrFuture(h.formation?.scheduled_at))
  );

  return (
    <UserLayout title="Mes Formations" subtitle="Consultez vos invitations aux ateliers de formation et votre historique de présence">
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

        {/* Loading Spinner */}
        {loading ? (
          <div style={{ display: "grid", placeItems: "center", padding: 100 }}>
            <Loader2 size={40} style={{ animation: "spin 1s linear infinite", color: colors.primary }} />
            <div style={{ marginTop: 12, fontSize: 14, color: colors.textSoft, fontWeight: 700 }}>Chargement des formations...</div>
          </div>
        ) : (
          <>
            {/* Custom tabs */}
            <div style={{ display: "flex", borderBottom: `2px solid ${colors.border}`, paddingBottom: 0, flexWrap: "wrap", gap: 10 }}>
              <button
                onClick={() => setActiveTab("invitations")}
                style={{
                  padding: "12px 24px", background: "none", border: "none", cursor: "pointer",
                  fontSize: 15, fontWeight: 800, color: activeTab === "invitations" ? colors.primary : colors.textSoft,
                  borderBottom: activeTab === "invitations" ? `3px solid ${colors.primary}` : "3px solid transparent",
                  transition: "all 150ms", marginBottom: -2
                }}
              >
                Invitations en attente ({pendingInvitations.length})
              </button>
              <button
                onClick={() => setActiveTab("upcoming")}
                style={{
                  padding: "12px 24px", background: "none", border: "none", cursor: "pointer",
                  fontSize: 15, fontWeight: 800, color: activeTab === "upcoming" ? colors.primary : colors.textSoft,
                  borderBottom: activeTab === "upcoming" ? `3px solid ${colors.primary}` : "3px solid transparent",
                  transition: "all 150ms", marginBottom: -2
                }}
              >
                Formations planifiées ({upcomingFormations.length})
              </button>
              <button
                onClick={() => setActiveTab("history")}
                style={{
                  padding: "12px 24px", background: "none", border: "none", cursor: "pointer",
                  fontSize: 15, fontWeight: 800, color: activeTab === "history" ? colors.primary : colors.textSoft,
                  borderBottom: activeTab === "history" ? `3px solid ${colors.primary}` : "3px solid transparent",
                  transition: "all 150ms", marginBottom: -2
                }}
              >
                Historique & Présences ({pastHistory.length})
              </button>
            </div>

            {/* Tab contents */}
            <div style={{ marginTop: 10 }}>
            {activeTab === "invitations" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                {pendingInvitations.length === 0 ? (
                  <div style={{ padding: 40, textAlign: "center", background: "white", borderRadius: 16, border: `1px solid ${colors.border}`, color: colors.textSoft }}>
                    <ClipboardList size={40} style={{ marginBottom: 10, opacity: 0.5 }} />
                    <div>Vous n'avez aucune invitation en attente.</div>
                  </div>
                ) : (
                  pendingInvitations.map((inv) => {
                    const dateStr = inv.formation?.scheduled_at ? new Date(inv.formation.scheduled_at).toLocaleDateString("fr-FR", {
                      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
                    }) : "";
                    return (
                      <div 
                        key={inv.id}
                        style={{
                          padding: 20, background: "white", borderRadius: 16, border: `1px solid ${colors.border}`,
                          boxShadow: "0 4px 6px rgba(15,23,42,0.02)", display: "flex", justifyContent: "space-between",
                          alignItems: "center", flexWrap: "wrap", gap: 16
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 280 }}>
                          <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 800, color: colors.text, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            {inv.formation?.title}
                            {inv.formation?.status === "postponed" && (
                              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 12, background: "#fef3c7", color: "#d97706", fontWeight: 900 }}>
                                Reportée
                              </span>
                            )}
                          </h3>
                          <p style={{ margin: "0 0 12px", fontSize: 13, color: colors.textSoft }}>{inv.formation?.description || "Aucune description."}</p>
                          
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: colors.textSoft, fontWeight: 700 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <Calendar size={13} color={colors.accent} /> {dateStr}
                            </div>
                            {inv.formation?.location && (
                              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <MapPin size={13} color={colors.primary} /> {inv.formation.location}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            onClick={() => handleResponse(inv.id, "accepted")}
                            disabled={actionLoadingId === inv.id}
                            style={{
                              padding: "10px 16px", background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0",
                              borderRadius: 10, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                              fontSize: 13
                            }}
                          >
                            {actionLoadingId === inv.id ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Check size={14} />}
                            Confirmer
                          </button>
                          <button
                            onClick={() => handleResponse(inv.id, "declined")}
                            disabled={actionLoadingId === inv.id}
                            style={{
                              padding: "10px 16px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #fecaca",
                              borderRadius: 10, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                              fontSize: 13
                            }}
                          >
                            <X size={14} /> Décliner
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "upcoming" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                {upcomingFormations.length === 0 ? (
                  <div style={{ padding: 40, textAlign: "center", background: "white", borderRadius: 16, border: `1px solid ${colors.border}`, color: colors.textSoft }}>
                    <Calendar size={40} style={{ marginBottom: 10, opacity: 0.5 }} />
                    <div>Vous n'avez aucune formation planifiée à venir.</div>
                  </div>
                ) : (
                  upcomingFormations.map((hist) => {
                    const dateStr = hist.formation?.scheduled_at ? new Date(hist.formation.scheduled_at).toLocaleDateString("fr-FR", {
                      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
                    }) : "";
                    const isPostponed = hist.formation?.status === "postponed";
                    return (
                      <div 
                        key={hist.id}
                        style={{
                          padding: 20, background: "white", borderRadius: 16, border: `1px solid ${colors.border}`,
                          boxShadow: "0 4px 6px rgba(15,23,42,0.02)", display: "flex", justifyContent: "space-between",
                          alignItems: "center", flexWrap: "wrap", gap: 16
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 280 }}>
                          <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 800, color: colors.text, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            {hist.formation?.title}
                            {isPostponed && (
                              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 12, background: "#fef3c7", color: "#d97706", fontWeight: 900 }}>
                                Reportée
                              </span>
                            )}
                          </h3>
                          <p style={{ margin: "0 0 12px", fontSize: 13, color: colors.textSoft }}>{hist.formation?.description || "Aucune description."}</p>
                          
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: colors.textSoft, fontWeight: 700 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <Calendar size={13} color={colors.accent} /> {dateStr}
                            </div>
                            {hist.formation?.location && (
                              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <MapPin size={13} color={colors.primary} /> {hist.formation.location}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Status Badges */}
                        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                          {isPostponed ? (
                            <div style={{ padding: "6px 12px", borderRadius: 20, background: "#fef3c7", color: "#d97706", fontSize: 12, fontWeight: 900 }}>
                              Reportée
                            </div>
                          ) : (() => {
                            const scheduled = new Date(hist.formation?.scheduled_at);
                            const today = new Date();
                            const isToday = hist.formation?.scheduled_at && 
                              scheduled.getFullYear() === today.getFullYear() &&
                              scheduled.getMonth() === today.getMonth() &&
                              scheduled.getDate() === today.getDate();

                            if (isToday) {
                              if (hist.formation?.attendance_validated) {
                                if (hist.attendance_status === "present") {
                                  return (
                                    <div style={{ padding: "6px 12px", borderRadius: 20, background: "#dcfce7", color: "#15803d", fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", gap: 5 }}>
                                      <Check size={13} /> Présent (Validé)
                                    </div>
                                  );
                                } else {
                                  return (
                                    <div style={{ padding: "6px 12px", borderRadius: 20, background: "#fee2e2", color: "#b91c1c", fontSize: 12, fontWeight: 900 }}>
                                      Absent (Validé)
                                    </div>
                                  );
                                }
                              }

                              if (hist.attendance_status === "pending") {
                                return (
                                  <button
                                    onClick={() => handleMarkPresence(hist.id)}
                                    disabled={actionLoadingId === hist.id}
                                    style={{
                                      padding: "8px 14px",
                                      background: "#16a34a",
                                      color: "white",
                                      border: "none",
                                      borderRadius: 10,
                                      fontWeight: 800,
                                      cursor: "pointer",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 6,
                                      fontSize: 12,
                                      boxShadow: "0 2px 6px rgba(22, 163, 74, 0.25)",
                                      transition: "all 0.2s"
                                    }}
                                  >
                                    {actionLoadingId === hist.id ? (
                                      <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                                    ) : (
                                      <Check size={13} />
                                    )}
                                    Marquer ma présence
                                  </button>
                                );
                              } else if (hist.attendance_status === "present") {
                                return (
                                  <div style={{ padding: "6px 12px", borderRadius: 20, background: "#dcfce7", color: "#15803d", fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", gap: 5 }}>
                                    <Check size={13} /> Présent (Émargé)
                                  </div>
                                );
                              } else {
                                return (
                                  <div style={{ padding: "6px 12px", borderRadius: 20, background: "#fee2e2", color: "#b91c1c", fontSize: 12, fontWeight: 900 }}>
                                    Absent
                                  </div>
                                );
                              }
                            } else {
                              return (
                                <div style={{ padding: "6px 12px", borderRadius: 20, background: "#dcfce7", color: "#16a34a", fontSize: 12, fontWeight: 900 }}>
                                  Confirmée / À venir
                                </div>
                              );
                            }
                          })()}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "history" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                {pastHistory.length === 0 ? (
                  <div style={{ padding: 40, textAlign: "center", background: "white", borderRadius: 16, border: `1px solid ${colors.border}`, color: colors.textSoft }}>
                    <Clock size={40} style={{ marginBottom: 10, opacity: 0.5 }} />
                    <div>Vous n'avez pas encore d'historique de formation.</div>
                  </div>
                ) : (
                  pastHistory.map((hist) => {
                    const dateStr = hist.formation?.scheduled_at ? new Date(hist.formation.scheduled_at).toLocaleDateString("fr-FR", {
                      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
                    }) : "";
                    const isCancelled = hist.formation?.status === "cancelled";
                    const isPostponed = hist.formation?.status === "postponed";

                    const rsvpColor = 
                      isCancelled ? "#dc2626" :
                      isPostponed ? "#d97706" :
                      hist.invitation_status === "accepted" ? "#16a34a" : "#dc2626";

                    const rsvpText = 
                      isCancelled ? "Annulé" :
                      isPostponed ? "Reporté" :
                      hist.invitation_status === "accepted" ? "Confirmé" : "Refusé";

                    const presenceColor = 
                      isCancelled ? "#dc2626" :
                      isPostponed ? "#d97706" :
                      hist.attendance_status === "present" ? "#16a34a" :
                      hist.attendance_status === "absent" ? "#dc2626" : "#eab308";

                    const presenceText = 
                      isCancelled ? "Atelier annulé" :
                      isPostponed ? "Atelier reporté" :
                      hist.attendance_status === "present" ? "Présent" :
                      hist.attendance_status === "absent" ? "Absent" : "En attente d'émargement";

                    return (
                      <div 
                        key={hist.id}
                        style={{
                          padding: 20, background: "white", borderRadius: 16, border: `1px solid ${colors.border}`,
                          boxShadow: "0 4px 6px rgba(15,23,42,0.02)", display: "flex", justifyContent: "space-between",
                          alignItems: "center", flexWrap: "wrap", gap: 16,
                          opacity: isCancelled ? 0.75 : 1
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 280 }}>
                          <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 800, color: colors.text, textDecoration: isCancelled ? "line-through" : "none" }}>{hist.formation?.title}</h3>
                          <p style={{ margin: "0 0 12px", fontSize: 13, color: colors.textSoft }}>{hist.formation?.description || "Aucune description."}</p>
                          
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: colors.textSoft, fontWeight: 700 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <Calendar size={13} color={colors.accent} /> {dateStr}
                            </div>
                            {hist.formation?.location && (
                              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <MapPin size={13} color={colors.primary} /> {hist.formation.location}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Status Badges */}
                        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                          <div style={{ fontSize: 12, fontWeight: 800 }}>
                            Invitation: <span style={{ color: rsvpColor }}>{rsvpText}</span>
                          </div>
                          <div style={{ padding: "6px 12px", borderRadius: 20, background: presenceColor + "20", color: presenceColor, fontSize: 12, fontWeight: 900 }}>
                            {presenceText}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
            </div>
          </>
        )}

      </div>
    </UserLayout>
  );
}
