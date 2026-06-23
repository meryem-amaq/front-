// src/pages/user/UserChat.jsx
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import UserLayout from "./UserLayout";
import api from "../../api/axios";
import {
  Send,
  Paperclip,
  FileText,
  Image as ImageIcon,
  RefreshCcw,
  Sparkles,
  MessageCircle,
  ShieldCheck,
  X,
  Mail,
  Users as UsersIcon,
} from "lucide-react";

export default function UserChat() {
  const [conv, setConv] = useState(null);
  const [loading, setLoading] = useState(true);

  const [body, setBody] = useState("");
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [sendEmail, setSendEmail] = useState(false);

  // Type de chat : "private" (avec l'admin) ou "group" (général/custom groups)
  const [chatType, setChatType] = useState("private");

  const [myGroups, setMyGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);

  const [blobUrls, setBlobUrls] = useState({});
  const [previewUrls, setPreviewUrls] = useState([]);
  const [lastSync, setLastSync] = useState(null);
  const [syncSpin, setSyncSpin] = useState(false);

  const bottomRef = useRef(null);

  const formatLastSync = (d) => {
    if (!d) return "—";
    return d.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setErr("");
    }

    try {
      const endpoint = chatType === "group" 
        ? (selectedGroupId ? `/chat/group?user_id=${selectedGroupId}` : "/chat/group") 
        : "/chat/my";
      const res = await api.get(endpoint);
      setConv(res.data);
      setLastSync(new Date());
    } catch (e) {
      if (!silent) {
        setErr(e?.response?.data?.message || "Erreur chat");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [chatType, selectedGroupId]);

  const loadMyGroups = async () => {
    try {
      const res = await api.get("/chat/my-groups");
      setMyGroups(res.data || []);
    } catch (e) {
      // quiet fail
    }
  };

  useEffect(() => {
    loadMyGroups();
  }, []);

  useEffect(() => {
    load();
  }, [load, chatType, selectedGroupId]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        setSyncSpin(true);
        load({ silent: true }).finally(() => {
          setTimeout(() => setSyncSpin(false), 500);
        });
      }
    }, 10000);

    const onFocus = () => {
      setSyncSpin(true);
      load({ silent: true }).finally(() => {
        setTimeout(() => setSyncSpin(false), 500);
      });
    };

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conv]);

  useEffect(() => {
    return () => {
      Object.values(blobUrls).forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
    };
  }, [blobUrls]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((p) => {
        try {
          URL.revokeObjectURL(p.url);
        } catch {}
      });
    };
  }, [previewUrls]);

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    setFiles(picked);

    previewUrls.forEach((p) => {
      try {
        URL.revokeObjectURL(p.url);
      } catch {}
    });

    const nextPreviews = picked
      .filter((f) => f.type?.startsWith("image/"))
      .map((f) => ({
        name: f.name,
        url: URL.createObjectURL(f),
      }));

    setPreviewUrls(nextPreviews);
  };

  const removePickedFile = (name) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
    setPreviewUrls((prev) => {
      const found = prev.find((p) => p.name === name);
      if (found) {
        try {
          URL.revokeObjectURL(found.url);
        } catch {}
      }
      return prev.filter((p) => p.name !== name);
    });
  };

  const toApiPath = (fullUrlOrPath) => {
    if (!fullUrlOrPath) return "";
    if (fullUrlOrPath.startsWith("/")) return fullUrlOrPath;

    if (fullUrlOrPath.startsWith("http")) {
      try {
        const u = new URL(fullUrlOrPath);
        return u.pathname;
      } catch {
        return "";
      }
    }

    return `/${fullUrlOrPath}`;
  };

  const getBlobUrl = async (a) => {
    if (!a?.id) throw new Error("Attachment invalide.");
    if (blobUrls[a.id]) return blobUrls[a.id];

    const path = toApiPath(a.url);
    if (!path) throw new Error("URL fichier manquante.");

    const res = await api.get(path, { responseType: "blob" });
    const url = URL.createObjectURL(res.data);

    setBlobUrls((prev) => ({ ...prev, [a.id]: url }));
    return url;
  };

  const openAttachment = async (a) => {
    setErr("");
    try {
      const blobUrl = await getBlobUrl(a);
      window.open(blobUrl, "_blank", "noopener,noreferrer");
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Impossible d'ouvrir le fichier.");
    }
  };

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim() && files.length === 0) return;

    setSending(true);
    setErr("");
    setMsg("");

    try {
      const form = new FormData();
      if (body.trim()) form.append("body", body.trim());
      if (sendEmail) form.append("send_email", "1");
      files.forEach((f) => form.append("attachments[]", f));

      let endpoint;
      if (chatType === "private") {
        endpoint = "/chat/my/messages";
      } else {
        endpoint = "/chat/group/messages";
        if (selectedGroupId) {
          form.append("group_user_id", selectedGroupId);
        }
      }

      const res = await api.post(endpoint, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setConv((prev) => ({
        ...prev,
        messages: [...(prev?.messages || []), res.data.data],
        last_message_at: new Date().toISOString(),
      }));

      setBody("");
      setFiles([]);
      previewUrls.forEach((p) => {
        try {
          URL.revokeObjectURL(p.url);
        } catch {}
      });
      setPreviewUrls([]);
      setSendEmail(false);
      setMsg("Message envoyé");
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Impossible d'envoyer");
    } finally {
      setSending(false);
    }
  };

  const meId = conv?.user_id;
  const messages = conv?.messages || [];

  const stats = useMemo(() => {
    const attachments = messages.flatMap((m) => m.attachments || []);
    return {
      messages: messages.length,
      files: attachments.length,
      images: attachments.filter((a) => a.mime?.startsWith("image/")).length,
    };
  }, [messages]);

  const S = {
    pageWrap: {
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

    heroTop: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 14,
      flexWrap: "wrap",
    },

    titleWrap: {
      minWidth: 0,
    },

    titleRow: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 6,
      flexWrap: "wrap",
    },

    title: {
      fontSize: 32,
      fontWeight: 950,
      color: "#0f172a",
      margin: 0,
      letterSpacing: -0.4,
    },

    subtitle: {
      margin: 0,
      color: "#64748b",
      fontWeight: 650,
      fontSize: 14,
    },

    syncBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 14px",
      borderRadius: 999,
      background: "#fffbea",
      border: "1px solid #fde68a",
      color: "#92400e",
      fontWeight: 800,
      fontSize: 13,
      boxShadow: "0 8px 18px rgba(250,204,21,0.12)",
    },

    stats: {
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      gap: 14,
    },

    statCard: {
      background: "white",
      border: "1px solid #e3edf4",
      borderRadius: 18,
      padding: 16,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 10px 22px rgba(15,23,42,0.04)",
      minHeight: 92,
      animation: "fadeUp .45s ease",
      transition: "transform .18s ease, box-shadow .18s ease",
    },

    statLabel: {
      fontSize: 12,
      color: "#64748b",
      fontWeight: 900,
      marginBottom: 6,
    },

    statValue: {
      fontSize: 28,
      fontWeight: 950,
      color: "#0f172a",
      lineHeight: 1,
      letterSpacing: -0.3,
    },

    iconBox: (bg, fg) => ({
      width: 42,
      height: 42,
      borderRadius: 14,
      background: bg,
      color: fg,
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
    }),

    alertOk: {
      padding: 13,
      borderRadius: 16,
      border: "1px solid #bbf7d0",
      background: "linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)",
      color: "#166534",
      fontWeight: 800,
      animation: "fadeUp .3s ease",
    },

    alertErr: {
      padding: 13,
      borderRadius: 16,
      border: "1px solid #fecaca",
      background: "#fff1f2",
      color: "#be123c",
      fontWeight: 800,
      animation: "fadeUp .3s ease",
    },

    chatCard: {
      background: "white",
      border: "1px solid #e3edf4",
      borderRadius: 24,
      overflow: "hidden",
      boxShadow: "0 14px 30px rgba(15,23,42,0.05)",
      display: "grid",
      gridTemplateRows: "auto 1fr auto",
      minHeight: "72vh",
      animation: "fadeUp .5s ease",
    },

    head: {
      padding: 16,
      borderBottom: "1px solid #e8eef8",
      fontWeight: 900,
      color: "#0f172a",
      display: "flex",
      flexDirection: "column",
      gap: 12,
      background: "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
    },

    headInner: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      flexWrap: "wrap",
      gap: 12,
    },

    headTitleWrap: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      minWidth: 0,
    },

    avatar: {
      width: 44,
      height: 44,
      borderRadius: 16,
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
    },

    headTitle: {
      fontWeight: 950,
      color: "#0f172a",
      fontSize: 17,
      marginBottom: 3,
    },

    headSub: {
      color: "#64748b",
      fontWeight: 700,
      fontSize: 12,
    },

    status: {
      fontSize: 12,
      fontWeight: 900,
      padding: "7px 11px",
      borderRadius: 999,
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      whiteSpace: "nowrap",
    },

    body: {
      padding: 16,
      background: "linear-gradient(180deg, #f8fafc 0%, #fdfefe 100%)",
      overflow: "auto",
    },

    empty: {
      color: "#64748b",
      fontWeight: 800,
      padding: 16,
      border: "1px dashed #cbd5e1",
      borderRadius: 16,
      background: "#ffffff",
    },

    bubbleRow: (mine) => ({
      display: "flex",
      justifyContent: mine ? "flex-end" : "flex-start",
      marginBottom: 12,
      animation: "fadeUp .25s ease",
    }),

    bubble: (mine) => ({
      maxWidth: "72%",
      borderRadius: 18,
      padding: "12px 14px",
      background: mine
        ? "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)"
        : "white",
      color: mine ? "white" : "#0f172a",
      border: mine ? "none" : "1px solid #e8eef8",
      boxShadow: "0 10px 20px rgba(15,23,42,0.06)",
      fontWeight: 700,
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
    }),

    meta: {
      marginTop: 8,
      fontSize: 11,
      opacity: 0.85,
      fontWeight: 800,
    },

    attachments: {
      marginTop: 10,
      display: "grid",
      gap: 8,
    },

    attach: (mine) => ({
      display: "flex",
      gap: 10,
      alignItems: "flex-start",
      padding: "9px 10px",
      borderRadius: 14,
      border: mine ? "1px solid rgba(255,255,255,0.22)" : "1px solid #e8eef8",
      background: mine ? "rgba(255,255,255,0.12)" : "#fff",
    }),

    img: {
      width: 170,
      borderRadius: 14,
      border: "1px solid rgba(0,0,0,0.08)",
      display: "block",
      cursor: "pointer",
    },

    foot: {
      padding: 16,
      borderTop: "1px solid #e8eef8",
      background: "white",
      display: "grid",
      gap: 10,
    },

    previewRow: {
      display: "flex",
      gap: 10,
      flexWrap: "wrap",
    },

    previewCard: {
      position: "relative",
      width: 88,
      height: 88,
      borderRadius: 16,
      overflow: "hidden",
      border: "1px solid #e8eef8",
      background: "#f8fafc",
      boxShadow: "0 8px 18px rgba(15,23,42,0.05)",
    },

    previewImg: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      display: "block",
    },

    removeBtn: {
      position: "absolute",
      top: 6,
      right: 6,
      width: 24,
      height: 24,
      borderRadius: 999,
      border: "none",
      background: "rgba(15,23,42,0.75)",
      color: "white",
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
    },

    form: {
      display: "grid",
      gridTemplateColumns: "1fr auto auto",
      gap: 10,
      alignItems: "center",
    },

    input: {
      height: 46,
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: "0 14px",
      fontWeight: 800,
      outline: "none",
      background: "#fbfdff",
      color: "#0f172a",
    },

    sendBtn: {
      height: 46,
      borderRadius: 14,
      border: "none",
      cursor: "pointer",
      fontWeight: 900,
      padding: "0 15px",
      color: "white",
      background: chatType === "group" 
        ? "linear-gradient(135deg, #ea580c 0%, #f97316 100%)" 
        : "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      opacity: sending ? 0.7 : 1,
      whiteSpace: "nowrap",
      boxShadow: chatType === "group" 
        ? "0 10px 22px rgba(249,115,22,0.2)" 
        : "0 10px 22px rgba(37,99,235,0.2)",
      transition: "all .16s ease",
    },

    clip: {
      height: 46,
      borderRadius: 14,
      border: "1px solid #e8eef8",
      background: "white",
      cursor: "pointer",
      padding: "0 13px",
      fontWeight: 900,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      color: "#0f172a",
      whiteSpace: "nowrap",
      transition: "all .16s ease",
    },

    filesLine: {
      fontSize: 12,
      color: "#64748b",
      fontWeight: 800,
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
    },

    fileTag: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "6px 10px",
      borderRadius: 999,
      background: "#f8fafc",
      border: "1px solid #e8eef8",
      color: "#0f172a",
      fontWeight: 800,
      fontSize: 12,
    },

    fileBtn: (mine) => ({
      border: "none",
      background: "transparent",
      padding: 0,
      cursor: "pointer",
      fontWeight: 900,
      textAlign: "left",
      color: mine ? "white" : "#1e40af",
    }),

    openSmall: (mine) => ({
      marginTop: 6,
      border: mine ? "1px solid rgba(255,255,255,0.25)" : "1px solid #e8eef8",
      background: mine ? "rgba(255,255,255,0.10)" : "#f8fafc",
      color: mine ? "white" : "#0f172a",
      borderRadius: 10,
      padding: "6px 10px",
      fontWeight: 900,
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      fontSize: 12,
      width: "fit-content",
      whiteSpace: "nowrap",
    }),
  };

  return (
    <UserLayout>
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

          @keyframes spinSoft {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @media (max-width: 1000px) {
            .chat-stats {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 760px) {
            .chat-form {
              grid-template-columns: 1fr;
            }

            .chat-bubble {
              max-width: 92% !important;
            }
          }
        `}
      </style>

      <div style={S.pageWrap}>
        <div style={S.hero}>
          <div style={S.heroGlow} />

          <div style={S.heroTop}>
            <div style={S.titleWrap}>
              <div style={S.titleRow}>
                <Sparkles size={22} color="#eab308" />
                <h1 style={S.title}>Messagerie</h1>
              </div>
              <p style={S.subtitle}>
                Discutez avec l’administration, accédez au canal collectif et échangez des documents.
              </p>
            </div>

            <div style={S.syncBadge}>
              <RefreshCcw
                size={15}
                style={{
                  animation: syncSpin ? "spinSoft .8s linear" : "none",
                }}
              />
              Dernière synchronisation : {formatLastSync(lastSync)}
            </div>
          </div>
        </div>

        {msg ? <div style={S.alertOk}>{msg}</div> : null}
        {err ? <div style={S.alertErr}>{err}</div> : null}

        <div className="chat-stats" style={S.stats}>
          <div
            style={S.statCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 16px 28px rgba(15,23,42,0.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 10px 22px rgba(15,23,42,0.04)";
            }}
          >
            <div>
              <div style={S.statLabel}>Messages</div>
              <div style={S.statValue}>{stats.messages}</div>
            </div>
            <div style={S.iconBox("#eff6ff", "#2563eb")}>
              <MessageCircle size={20} />
            </div>
          </div>

          <div
            style={S.statCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 16px 28px rgba(15,23,42,0.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 10px 22px rgba(15,23,42,0.04)";
            }}
          >
            <div>
              <div style={S.statLabel}>Fichiers</div>
              <div style={S.statValue}>{stats.files}</div>
            </div>
            <div style={S.iconBox("#fff8db", "#8a5a00")}>
              <FileText size={20} />
            </div>
          </div>

          <div
            style={S.statCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 16px 28px rgba(15,23,42,0.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 10px 22px rgba(15,23,42,0.04)";
            }}
          >
            <div>
              <div style={S.statLabel}>Images</div>
              <div style={S.statValue}>{stats.images}</div>
            </div>
            <div style={S.iconBox("#ecfdf5", "#16a34a")}>
              <ImageIcon size={20} />
            </div>
          </div>
        </div>

        <div style={S.chatCard}>
          <div style={S.head}>
            <div style={{ ...S.headInner, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", flexWrap: "wrap", gap: 10 }}>
                <div style={S.headTitleWrap}>
                  <div style={{
                    ...S.avatar,
                    background: chatType === "group" 
                      ? "linear-gradient(135deg, #ffedd5 0%, #fff7ed 100%)"
                      : "linear-gradient(135deg, #fff8db 0%, #fff1b8 100%)",
                    color: chatType === "group" ? "#ea580c" : "#d4a106",
                    border: chatType === "group" ? "1px solid #ffedd5" : "1px solid #e8eef8"
                  }}>
                    {chatType === "group" ? <UsersIcon size={20} /> : <MessageCircle size={20} />}
                  </div>

                  <div>
                    <div style={S.headTitle}>
                      {chatType === "group" 
                        ? (selectedGroupId 
                            ? `${myGroups.find(g => g.id === selectedGroupId)?.first_name || "Groupe"}` 
                            : "Discussion Générale") 
                        : "Discussion Privée"}
                    </div>
                    <div style={S.headSub}>
                      {chatType === "group" 
                        ? (selectedGroupId 
                            ? "Groupe de discussion privé" 
                            : "Tous les incubés et administrateurs participent") 
                        : "Discussion directe et confidentielle avec l'administration"}
                    </div>
                  </div>
                </div>

                {/* Toggles */}
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setChatType("private")}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      fontWeight: 900,
                      fontSize: 13,
                      cursor: "pointer",
                      background: chatType === "private" ? "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)" : "white",
                      color: chatType === "private" ? "white" : "#475569",
                      boxShadow: chatType === "private" ? "0 4px 10px rgba(37,99,235,0.2)" : "none",
                    }}
                  >
                    Message Privé
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatType("group")}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      fontWeight: 900,
                      fontSize: 13,
                      cursor: "pointer",
                      background: chatType === "group" ? "linear-gradient(135deg, #ea580c 0%, #f97316 100%)" : "white",
                      color: chatType === "group" ? "white" : "#475569",
                      boxShadow: chatType === "group" ? "0 4px 10px rgba(249,115,22,0.2)" : "none",
                    }}
                  >
                    Groupes de discussion
                  </button>
                </div>
              </div>

              {/* Group Selector Pills */}
              {chatType === "group" && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, padding: "8px 0", borderTop: "1px solid #f1f5f9" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId(null)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 999,
                      border: "1px solid #fed7aa",
                      fontWeight: 900,
                      fontSize: 12,
                      cursor: "pointer",
                      background: selectedGroupId === null ? "linear-gradient(135deg, #ea580c 0%, #f97316 100%)" : "white",
                      color: selectedGroupId === null ? "white" : "#ea580c",
                      boxShadow: selectedGroupId === null ? "0 4px 10px rgba(249,115,22,0.15)" : "none",
                      transition: "all .16s ease",
                    }}
                  >
                    Général (Canal Public)
                  </button>
                  {myGroups.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGroupId(g.id)}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        border: "1px solid #fed7aa",
                        fontWeight: 900,
                        fontSize: 12,
                        cursor: "pointer",
                        background: selectedGroupId === g.id ? "linear-gradient(135deg, #ea580c 0%, #f97316 100%)" : "white",
                        color: selectedGroupId === g.id ? "white" : "#ea580c",
                        boxShadow: selectedGroupId === g.id ? "0 4px 10px rgba(249,115,22,0.15)" : "none",
                        transition: "all .16s ease",
                      }}
                    >
                      {g.first_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={S.body}>
            {loading ? (
              <div style={S.empty}>Chargement…</div>
            ) : messages.length === 0 ? (
              <div style={S.empty}>Aucun message dans cette discussion. Écrivez le premier !</div>
            ) : (
              messages.map((m) => {
                const mine = m.sender_id === meId;
                const senderName = m.sender 
                  ? `${m.sender.first_name} ${m.sender.last_name} (${m.sender.role === "admin" ? "Admin" : "Incubé"})` 
                  : "Moi";

                return (
                  <div key={m.id} style={S.bubbleRow(mine)}>
                    <div style={S.bubble(mine)} className="chat-bubble">
                      {m.body || null}

                      {m.attachments?.length > 0 && (
                        <div style={S.attachments}>
                          {m.attachments.map((a) => {
                            const isImg = a.mime?.startsWith("image/");
                            const isPdf = a.mime === "application/pdf";

                            return (
                              <div key={a.id} style={S.attach(mine)}>
                                {isImg ? <ImageIcon size={16} /> : <FileText size={16} />}

                                <div style={{ minWidth: 0, flex: 1 }}>
                                  <button
                                    type="button"
                                    onClick={() => openAttachment(a)}
                                    style={S.fileBtn(mine)}
                                    title="Ouvrir"
                                  >
                                    {a.original_name}
                                  </button>

                                  <div
                                    style={{
                                      fontSize: 11,
                                      opacity: 0.85,
                                      fontWeight: 800,
                                      marginTop: 4,
                                    }}
                                  >
                                    {isPdf ? "PDF" : isImg ? "Image" : a.mime} •{" "}
                                    {(a.size / 1024).toFixed(0)} KB
                                  </div>

                                  {isImg && (
                                    <div style={{ marginTop: 8 }}>
                                      {blobUrls[a.id] ? (
                                        <img
                                          src={blobUrls[a.id]}
                                          alt={a.original_name}
                                          style={S.img}
                                          onClick={() => openAttachment(a)}
                                        />
                                      ) : (
                                        <button
                                          type="button"
                                          style={S.openSmall(mine)}
                                          onClick={() => getBlobUrl(a)}
                                        >
                                          <ImageIcon size={14} />
                                          Charger aperçu
                                        </button>
                                      )}
                                    </div>
                                  )}

                                  {!isImg && (
                                    <button
                                      type="button"
                                      style={S.openSmall(mine)}
                                      onClick={() => openAttachment(a)}
                                    >
                                      <FileText size={14} />
                                      Ouvrir
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div style={S.meta}>
                        {mine ? "Moi" : senderName} •{" "}
                        {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <div ref={bottomRef} />
          </div>

          <div style={S.foot}>
            {previewUrls.length > 0 && (
              <div style={S.previewRow}>
                {previewUrls.map((p) => (
                  <div key={p.name} style={S.previewCard}>
                    <img src={p.url} alt={p.name} style={S.previewImg} />
                    <button
                      type="button"
                      style={S.removeBtn}
                      onClick={() => removePickedFile(p.name)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form style={S.form} className="chat-form" onSubmit={send}>
              <input
                style={S.input}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Écrire un message…"
              />

              <label style={S.clip}>
                <Paperclip size={16} />
                Fichier
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  onChange={onPickFiles}
                  style={{ display: "none" }}
                />
              </label>

              <button
                style={S.sendBtn}
                type="submit"
                disabled={sending}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = chatType === "group"
                    ? "0 14px 26px rgba(249,115,22,0.25)"
                    : "0 14px 26px rgba(37,99,235,0.25)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = chatType === "group"
                    ? "0 10px 22px rgba(249,115,22,0.16)"
                    : "0 10px 22px rgba(37,99,235,0.16)";
                }}
              >
                <Send size={16} /> {sending ? "..." : "Envoyer"}
              </button>
            </form>

            {files.length > 0 && (
              <div style={S.filesLine}>
                {files.map((f) => (
                  <span key={f.name} style={S.fileTag}>
                    <Paperclip size={12} />
                    {f.name}
                  </span>
                ))}
              </div>
            )}

            {/* Option Envoyer par email */}
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 6 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#64748b", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  style={{ cursor: "pointer", width: 15, height: 15 }}
                />
                <Mail size={14} style={{ color: "#ea580c" }} /> 
                <span>Envoyer également une copie par Email aux destinataires</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}