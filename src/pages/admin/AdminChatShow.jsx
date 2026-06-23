import { useEffect, useMemo, useRef, useState } from "react";
import AdminLayout from "./AdminLayout";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import {
  Send,
  Paperclip,
  FileText,
  Image as ImageIcon,
  X,
  Mail,
  Shield,
  Users,
} from "lucide-react";

export default function AdminChatShow() {
  const { id } = useParams();

  const [conv, setConv] = useState(null);
  const [loading, setLoading] = useState(true);

  const [body, setBody] = useState("");
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [sendEmail, setSendEmail] = useState(false);

  const [blobUrls, setBlobUrls] = useState({}); // { [attachmentId]: blobUrl }

  const bottomRef = useRef(null);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get(`/admin/chat/conversations/${id}`);
      setConv(res.data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur chat");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conv]);

  // cleanup blob urls
  useEffect(() => {
    return () => {
      Object.values(blobUrls).forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...picked]);
    e.target.value = ""; // permet de re-sélectionner le même fichier
  };

  const removePicked = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const toApiPath = (fullUrlOrPath) => {
    if (!fullUrlOrPath) return "";
    let p = fullUrlOrPath;

    if (p.startsWith("http")) {
      try {
        p = new URL(p).pathname;
      } catch {
        return "";
      }
    }

    if (p.startsWith("/api/")) p = p.replace(/^\/api/, "");

    if (!p.startsWith("/")) p = `/${p}`;
    return p;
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

    try {
      const form = new FormData();
      if (body.trim()) form.append("body", body.trim());
      if (sendEmail) form.append("send_email", "1");
      files.forEach((f) => form.append("attachments[]", f));

      const res = await api.post(`/admin/chat/conversations/${id}/messages`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setConv((prev) => ({
        ...prev,
        messages: [...(prev?.messages || []), res.data.data],
        last_message_at: new Date().toISOString(),
      }));

      setBody("");
      setFiles([]);
      setSendEmail(false);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Impossible d'envoyer");
    } finally {
      setSending(false);
    }
  };

  const user = conv?.user;
  const isGroup = user?.email === "group@fablab.local" || user?.role === "group" || (user?.email && user.email.endsWith("@group.local"));

  const initials = () => {
    if (user?.email === "group@fablab.local") return "DG";
    const a = (user?.first_name || "").trim()[0] || "";
    const b = (user?.last_name || "").trim()[0] || "";
    return (a + b).toUpperCase() || "GP";
  };

  const formatDay = (d) =>
    new Date(d).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const groupedMessages = useMemo(() => {
    const ms = conv?.messages || [];
    const groups = [];
    let currentKey = null;
    let bucket = null;

    ms.forEach((m) => {
      const dayKey = new Date(m.created_at).toDateString();
      if (dayKey !== currentKey) {
        currentKey = dayKey;
        bucket = { dayKey, dateLabel: formatDay(m.created_at), items: [] };
        groups.push(bucket);
      }
      bucket.items.push(m);
    });

    return groups;
  }, [conv]);

  const S = {
    page: { display: "grid", gap: 14 },
    hero: {
      background: isGroup 
        ? "linear-gradient(135deg, rgba(234,88,12,0.10) 0%, rgba(249,115,22,0.10) 100%)"
        : "linear-gradient(135deg, rgba(30,64,175,0.10) 0%, rgba(37,99,235,0.10) 100%)",
      border: isGroup ? "1px solid #ffedd5" : "1px solid #e8eef8",
      borderRadius: 18,
      padding: 14,
      boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    profile: { display: "flex", alignItems: "center", gap: 12, minWidth: 0 },
    avatar: {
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
        ? "0 10px 20px rgba(249,115,22,0.25)"
        : "0 10px 20px rgba(37,99,235,0.25)",
      flex: "0 0 auto",
    },
    title: {
      fontWeight: 950,
      color: "#0f172a",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      maxWidth: 520,
    },
    subRow: {
      marginTop: 4,
      display: "flex",
      gap: 10,
      alignItems: "center",
      color: "#64748b",
      fontWeight: 850,
      fontSize: 12,
      flexWrap: "wrap",
    },
    pill: (accent = false) => ({
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 10px",
      borderRadius: 999,
      border: accent ? "1px solid #fed7aa" : "1px solid #dbeafe",
      background: "rgba(255,255,255,0.8)",
      color: accent ? "#ea580c" : "#1e40af",
      fontSize: 12,
      fontWeight: 900,
      whiteSpace: "nowrap",
    }),
    status: {
      fontSize: 12,
      fontWeight: 900,
      color: loading ? "#64748b" : isGroup ? "#ea580c" : "#16a34a",
      background: "rgba(255,255,255,0.8)",
      border: "1px solid #e8eef8",
      padding: "6px 10px",
      borderRadius: 999,
      whiteSpace: "nowrap",
    },

    card: {
      background: "white",
      border: "1px solid #e8eef8",
      borderRadius: 18,
      overflow: "hidden",
      boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
      display: "grid",
      gridTemplateRows: "1fr auto",
      minHeight: "70vh",
    },
    body: { padding: 14, background: "#f8fafc", overflow: "auto" },

    daySep: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      margin: "12px 0",
      color: "#64748b",
      fontWeight: 900,
      fontSize: 12,
    },
    dayLine: { height: 1, background: "#e8eef8", flex: 1 },

    bubbleRow: (mine) => ({
      display: "flex",
      justifyContent: mine ? "flex-end" : "flex-start",
      marginBottom: 10,
    }),
    bubble: (mine) => ({
      maxWidth: "72%",
      borderRadius: 18,
      padding: "10px 12px",
      background: mine
        ? "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)"
        : "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
      color: mine ? "white" : "#0f172a",
      border: mine ? "none" : "1px solid #e8eef8",
      boxShadow: "0 10px 20px rgba(15,23,42,0.06)",
      fontWeight: 750,
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
    }),
    meta: { marginTop: 6, fontSize: 11, opacity: 0.85, fontWeight: 900 },

    attachments: { marginTop: 10, display: "grid", gap: 8 },
    attach: (mine) => ({
      display: "flex",
      gap: 10,
      alignItems: "flex-start",
      padding: "10px 10px",
      borderRadius: 14,
      border: mine ? "1px solid rgba(255,255,255,0.25)" : "1px solid #e8eef8",
      background: mine ? "rgba(255,255,255,0.12)" : "#fff",
    }),
    img: {
      width: 180,
      borderRadius: 14,
      border: "1px solid rgba(0,0,0,0.08)",
      display: "block",
      cursor: "pointer",
    },
    fileBtn: (mine) => ({
      border: "none",
      background: "transparent",
      padding: 0,
      cursor: "pointer",
      fontWeight: 950,
      textAlign: "left",
      color: mine ? "white" : "#1e40af",
    }),
    hint: { fontSize: 11, opacity: 0.85, fontWeight: 850, marginTop: 4 },

    foot: { padding: 14, borderTop: "1px solid #e8eef8", background: "white" },
    form: { display: "grid", gridTemplateColumns: "1fr auto auto", gap: 10, alignItems: "center" },
    input: {
      height: 46,
      borderRadius: 14,
      border: "1px solid #e8eef8",
      padding: "0 12px",
      fontWeight: 900,
      outline: "none",
      background: "#fff",
    },
    btn: (disabled) => ({
      height: 46,
      borderRadius: 14,
      border: "none",
      cursor: disabled ? "not-allowed" : "pointer",
      fontWeight: 950,
      padding: "0 14px",
      color: "white",
      background: disabled ? "#cbd5e1" : "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      opacity: disabled ? 0.7 : 1,
      whiteSpace: "nowrap",
      boxShadow: "0 10px 18px rgba(37,99,235,0.22)",
    }),
    clip: {
      height: 46,
      borderRadius: 14,
      border: "1px solid #e8eef8",
      background: "white",
      cursor: "pointer",
      padding: "0 12px",
      fontWeight: 950,
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      color: "#0f172a",
      whiteSpace: "nowrap",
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

    pickedWrap: {
      marginTop: 10,
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
    },
    chip: {
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      border: "1px solid #e8eef8",
      background: "#f8fafc",
      borderRadius: 999,
      padding: "8px 10px",
      fontWeight: 900,
      color: "#0f172a",
      fontSize: 12,
    },
    chipX: {
      border: "none",
      background: "transparent",
      cursor: "pointer",
      padding: 0,
      display: "grid",
      placeItems: "center",
      color: "#64748b",
    },
  };

  return (
    <AdminLayout
      title="Messagerie"
      subtitle={isGroup ? "Discussion Générale (Tous les membres)" : user ? `Conversation avec ${user.first_name} ${user.last_name}` : "Conversation"}
    >
      {err ? <div style={S.error}>{err}</div> : null}

      {/* Header pro */}
      <div style={S.page}>
        <div style={S.hero}>
          <div style={S.profile}>
            <div style={S.avatar}>{initials()}</div>
            <div style={{ minWidth: 0 }}>
              <div style={S.title}>
                {user?.email === "group@fablab.local" 
                  ? "Discussion Générale" 
                  : user?.role === "group" 
                  ? `${user?.first_name} (Groupe)` 
                  : user ? `${user.first_name} ${user.last_name}` : "Conversation"}
              </div>

              {user && (
                <div style={S.subRow}>
                  {isGroup ? (
                    <>
                      <span style={S.pill(true)}>
                        <Users size={14} /> {user.role === 'group' ? 'Groupe Privé' : 'Canal Public'}
                      </span>
                      <span style={S.pill(true)}>
                        {user.role === 'group' ? `Membres` : `Email : ${user.email}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span style={S.pill(false)}>
                        <Mail size={14} /> {user.email}
                      </span>
                      <span style={S.pill(false)}>
                        <Shield size={14} /> Rôle : {user.role}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div style={S.status}>{loading ? "Chargement…" : isGroup ? "Canal Actif" : "En ligne"}</div>
        </div>

        {/* Chat card */}
        <div style={S.card}>
          <div style={S.body}>
            {loading ? (
              <div style={{ color: "#64748b", fontWeight: 900 }}>Chargement…</div>
            ) : (conv?.messages || []).length === 0 ? (
              <div style={{ color: "#64748b", fontWeight: 900 }}>Aucun message.</div>
            ) : (
              groupedMessages.map((g) => (
                <div key={g.dayKey}>
                  <div style={S.daySep}>
                    <div style={S.dayLine} />
                    <div>{g.dateLabel}</div>
                    <div style={S.dayLine} />
                  </div>

                  {g.items.map((m) => {
                    const mine = m.sender?.role === "admin";
                    const senderName = m.sender 
                      ? `${m.sender.first_name} ${m.sender.last_name} (${m.sender.role === "admin" ? "Admin" : "Incubé"})` 
                      : "Utilisateur inconnu";
                    
                    return (
                      <div key={m.id} style={S.bubbleRow(mine)}>
                        <div style={S.bubble(mine)}>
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

                                      <div style={S.hint}>
                                        {isPdf ? "PDF" : isImg ? "Image" : a.mime} •{" "}
                                        {(a.size / 1024).toFixed(0)} KB
                                      </div>

                                      {isImg && (
                                        <div style={{ marginTop: 10 }}>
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
                                              style={S.clip}
                                              onClick={() => getBlobUrl(a)}
                                            >
                                              <ImageIcon size={16} />
                                              Charger aperçu
                                            </button>
                                          )}
                                        </div>
                                      )}

                                      {!isImg && (
                                        <button
                                          type="button"
                                          style={{ ...S.clip, marginTop: 10, height: 40 }}
                                          onClick={() => openAttachment(a)}
                                        >
                                          <FileText size={16} />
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
                            {senderName} • {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}

            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <div style={S.foot}>
            <form style={S.form} onSubmit={send}>
              <input
                style={S.input}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Écrire un message…"
              />

              <label style={S.clip} title="Joindre un fichier">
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

              <button style={S.btn(sending)} type="submit" disabled={sending}>
                <Send size={16} /> {sending ? "Envoi…" : "Envoyer"}
              </button>
            </form>

            {/* Selected files chips */}
            {files.length > 0 && (
              <div style={S.pickedWrap}>
                {files.map((f, idx) => (
                  <div key={`${f.name}-${idx}`} style={S.chip}>
                    {f.type?.startsWith("image/") ? <ImageIcon size={14} /> : <FileText size={14} />}
                    <span style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {f.name}
                    </span>
                    <button type="button" style={S.chipX} onClick={() => removePicked(idx)} title="Retirer">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Option Envoyer par email */}
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 10 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#64748b", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  style={{ cursor: "pointer", width: 15, height: 15 }}
                />
                <Mail size={14} style={{ color: "#2563eb" }} /> 
                <span>Envoyer également une copie par Email aux destinataires</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}