// src/pages/admin/AdminWorkshop.jsx
import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";

import AdminLayout from "./AdminLayout";
import { Plus, X, CalendarDays, Tag, Users, AlignLeft, Loader2, Pencil, Trash2 } from "lucide-react";

const COLORS = {
  green:  { dot: "#22c55e", ring: "rgba(34,197,94,0.18)",   topBorder: "#22c55e", badgeBg: "#dcfce7", badgeText: "#166534", badgeBorder: "#bbf7d0" },
  blue:   { dot: "#3b82f6", ring: "rgba(59,130,246,0.18)",  topBorder: "#3b82f6", badgeBg: "#dbeafe", badgeText: "#1d4ed8", badgeBorder: "#bfdbfe" },
  yellow: { dot: "#eab308", ring: "rgba(234,179,8,0.18)",   topBorder: "#eab308", badgeBg: "#fef9c3", badgeText: "#854d0e", badgeBorder: "#fde68a" },
  orange: { dot: "#f97316", ring: "rgba(249,115,22,0.18)",  topBorder: "#f97316", badgeBg: "#ffedd5", badgeText: "#9a3412", badgeBorder: "#fed7aa" },
  indigo: { dot: "#3d3e77", ring: "rgba(99,102,241,0.18)",  topBorder: "#6366f1", badgeBg: "#e0e7ff", badgeText: "#3730a3", badgeBorder: "#c7d2fe" },
  red:    { dot: "#ef4444", ring: "rgba(239,68,68,0.18)",   topBorder: "#ef4444", badgeBg: "#fee2e2", badgeText: "#991b1b", badgeBorder: "#fecaca" },
  purple: { dot: "#a855f7", ring: "rgba(168,85,247,0.18)",  topBorder: "#a855f7", badgeBg: "#f3e8ff", badgeText: "#6b21a8", badgeBorder: "#e9d5ff" },
};

// ── Données statiques (toujours affichées) ───────────────────
const DEFAULT_ITEMS = [
  { id: "s1", side: "left",  color: "green",  period: "DÉC 2023 - JANV 2024", badge: "Promo 1 : 52 Incubés",      title: "Ateliers de Découverte",       desc: "Organisation de 2 séances par semaine pour des groupes de 4 personnes. L'objectif : faire découvrir les technologies et initier à la culture Makers et au \"Do It Yourself\"." },
  { id: "s2", side: "right", color: "blue",   period: "T1 - 2024",             badge: "15 Incubés",                 title: "Accompagnement Individuel",    desc: "Un suivi hebdomadaire personnalisé sur le terrain pour aider chaque porteur de projet à finaliser son premier prototype concret." },
  { id: "s3", side: "left",  color: "yellow", period: "T2 - 2024",             badge: "Process pour Prototypage",   title: "Processus de Conception",      desc: "Faisabilité de l'idée → Formation technologies → Orientation technique → Machines numériques → Modélisation 2D/3D → Prototypage électronique → Atelier IOT → Prototypage rapide → Validation technique" },
  { id: "s4", side: "right", color: "orange", period: "T3 - 2024",             badge: "Autonomie & Production",     title: "Optimisation des Ressources",  desc: "Accès libre-service encadré pour la production en mini-série des commandes des clients des incubés, avec système de quotas afin d'assurer une gestion équitable des machines." },
  { id: "s5", side: "left",  color: "blue",   period: "T4 - 2024",             badge: "Promotion FABLAB IDS",       title: "Partenariats Pédagogiques",    desc: "Organisation d'ateliers stratégiques pour les bénéficiaires des formations institutionnelles en collaboration avec GIZ, OFPPT et ESSEC." },
  { id: "s6", side: "right", color: "green",  period: "T1 - T2 2025",          badge: "Ingénierie & Fiabilisation", title: "Espace de Fabrication Fiable", desc: "Structuration du workflow de production par zones spécialisées : DATA HUB, VR/CAD, 3D PRINTING, PCB DESIGN, TEST ZONE et CNC ZONE." },
  { id: "s7", side: "left",  color: "purple", period: "T3 - 2025",             badge: "Infrastructure Open Source", title: "Instauration APPLAB",          desc: "Mise en place d'un serveur Linux (Debian) pour l'hébergement des applications web des incubés et la gestion locale du FabLab." },
  { id: "s8", side: "right", color: "orange", period: "T4 - 2025",             badge: "IA & Automation",            title: "Smart Lab : Intégration IA",   desc: "Conception d'un workflow d'automatisation via n8n et des agents IA locaux avec l'appui des stagiaires en Intelligence Artificielle." },
  { id: "s9", side: "left",  color: "red",    period: "T1 - 2026",             badge: "Promo 2 : 48 Incubés",       title: "Convergence MAKERSPACE",       desc: "Accueil de la nouvelle promotion et intégration des bénéficiaires des formations Génération IA et IoT dans l'écosystème entrepreneurial de l'IDS." },
];

function normalize(item, index) {
  return {
    id:     "db_" + item.id,
    dbId:   item.id,
    side:   item.side ?? ((DEFAULT_ITEMS.length + index) % 2 === 0 ? "left" : "right"),
    color:  item.couleur     ?? "blue",
    period: item.periode     ?? "",
    badge:  item.badge       ?? "",
    title:  item.titre       ?? "",
    desc:   item.description ?? "",
  };
}

// ── Composants ───────────────────────────────────────────────
function Pill({ children, color }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: 900, border: `1px solid ${color.badgeBorder}`, background: color.badgeBg, color: color.badgeText, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div onMouseDown={onClose} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(15,23,42,0.45)", display: "grid", placeItems: "center", padding: 16 }}>
      <div onMouseDown={(e) => e.stopPropagation()} style={{ width: "min(840px,100%)", background: "white", borderRadius: 16, border: "1px solid #e8eef8", boxShadow: "0 24px 70px rgba(15,23,42,0.28)", overflow: "hidden" }}>
        <div style={{ padding: 16, borderBottom: "1px solid #eef2ff", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 1000, color: "#0f172a" }}>{title}</h3>
          <button onClick={onClose} style={{ width: 38, height: 38, borderRadius: 12, border: "1px solid #e5e7eb", background: "white", cursor: "pointer", display: "grid", placeItems: "center" }}><X size={18} /></button>
        </div>
        <div style={{ padding: 16 }}>{children}</div>
      </div>
    </div>
  );
}

// ── Color Picker Dot ─────────────────────────────────────────
function ColorPicker({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {Object.entries(COLORS).map(([key, c]) => (
        <button
          key={key}
          type="button"
          title={key}
          onClick={() => onChange(key)}
          style={{
            width: 22, height: 22, borderRadius: 999,
            background: c.dot,
            border: value === key ? "3px solid #0f172a" : "2px solid transparent",
            outline: value === key ? `2px solid ${c.dot}` : "none",
            cursor: "pointer", padding: 0, transition: "all 0.15s",
          }}
        />
      ))}
    </div>
  );
}

// ── Admin Action Buttons (Edit + Delete + Color) ─────────────
function AdminActions({ item, isStatic, onEdit, onDelete, onColorChange }) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14, paddingTop: 12, borderTop: "1px dashed #e2e8f0" }}>
      {/* Edit */}
      <button
        onClick={() => onEdit(item)}
        title="Modifier"
        style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, border: "1px solid #bfdbfe", background: "#eff6ff", color: "#1d4ed8", fontWeight: 800, fontSize: 12, cursor: "pointer" }}
      >
        <Pencil size={13} /> Modifier
      </button>

      {/* Color */}
      <div style={{ position: "relative" }}>
        <button
          onClick={() => setShowColorPicker(p => !p)}
          title="Changer la couleur"
          style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, border: "1px solid #e9d5ff", background: "#faf5ff", color: "#6b21a8", fontWeight: 800, fontSize: 12, cursor: "pointer" }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 999, background: (COLORS[item.color] || COLORS.blue).dot, display: "inline-block" }} />
          Couleur
        </button>
        {showColorPicker && (
          <div style={{ position: "absolute", bottom: "calc(100% + 6px)", left: 0, zIndex: 20, background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
            <ColorPicker
              value={item.color}
              onChange={(col) => { onColorChange(item, col); setShowColorPicker(false); }}
            />
          </div>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(item)}
        title="Supprimer"
        style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, border: "1px solid #fecaca", background: "#fff1f2", color: "#be123c", fontWeight: 800, fontSize: 12, cursor: "pointer", marginLeft: "auto" }}
      >
        <Trash2 size={13} /> Supprimer
      </button>
    </div>
  );
}

function TimelineCard({ item, isStatic, onEdit, onDelete, onColorChange }) {
  const color = COLORS[item.color] || COLORS.blue;
  return (
    <div style={{ background: "white", borderRadius: 16, border: "1px solid #e8eef8", boxShadow: "0 1px 2px rgba(15,23,42,0.04)", overflow: "hidden" }}>
      <div style={{ height: 4, background: color.topBorder }} />
      <div style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 14 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 1000, letterSpacing: 0.6, color: color.topBorder }}>{item.period}</div>
            <div style={{ marginTop: 10 }}>{item.badge ? <Pill color={color}>{item.badge}</Pill> : null}</div>
          </div>
          <div style={{ width: 44, height: 44, borderRadius: 16, border: "1px solid #e8eef8", background: "#f8fafc", display: "grid", placeItems: "center" }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: color.dot }} />
          </div>
        </div>
        <h3 style={{ margin: "14px 0 0 0", fontSize: 20, fontWeight: 1000, color: "#0f172a" }}>{item.title}</h3>
        <p style={{ margin: "10px 0 0 0", color: "#64748b", fontWeight: 700, lineHeight: 1.6 }}>{item.desc}</p>

        {/* Admin actions */}
        <AdminActions
          item={item}
          isStatic={isStatic}
          onEdit={onEdit}
          onDelete={onDelete}
          onColorChange={onColorChange}
        />
      </div>
    </div>
  );
}

// ── Page principale ──────────────────────────────────────────
export default function AdminWorkshop() {
  const [dbItems,       setDbItems]       = useState([]);
  const [staticColMap,  setStaticColMap]  = useState(Object.fromEntries(DEFAULT_ITEMS.map(i => [i.id, i.color])));
  const [hiddenStatics, setHiddenStatics] = useState([]); // ids des statiques masqués localement
  const [loading,       setLoading]       = useState(true);
  const [err,           setErr]           = useState("");
  const [msg,           setMsg]           = useState("");
  const [openAdd,       setOpenAdd]       = useState(false);
  const [saving,        setSaving]        = useState(false);

  // Edit state
  const [editItem,      setEditItem]      = useState(null); // item being edited
  const [openEdit,      setOpenEdit]      = useState(false);
  const [editForm,      setEditForm]      = useState({ periode: "", badge: "", titre: "", description: "", couleur: "blue" });
  const [editSaving,    setEditSaving]    = useState(false);

  // Delete confirm state
  const [deleteItem,    setDeleteItem]    = useState(null);
  const [openDelete,    setOpenDelete]    = useState(false);
  const [deleting,      setDeleting]      = useState(false);

  const [form, setForm] = useState({
    periode: "", badge: "", titre: "", description: "", couleur: "blue",
  });

  const staticItems = useMemo(() => DEFAULT_ITEMS
    .filter(it => !hiddenStatics.includes(it.id))
    .map(it => ({
      ...it,
      color: staticColMap[it.id] ?? it.color,
      isStatic: true,
    })), [staticColMap, hiddenStatics]);

  const allItems = useMemo(() => (
    [...staticItems, ...dbItems.map(normalize)]
  ), [staticItems, dbItems]);

  // ── GET /admin/chronogramme ──
  const load = async () => {
    const res  = await api.get("/admin/chronogramme");
    const data = Array.isArray(res.data) ? res.data : (res.data.data ?? []);
    setDbItems(data);
  };

  useEffect(() => {
    load()
      .catch(() => setDbItems([]))
      .finally(() => setLoading(false));
  }, []);

  // ── POST /admin/chronogramme ──
  const addItem = async (e) => {
    e.preventDefault();
    setMsg(""); setErr("");
    setSaving(true);
    try {
      await api.post("/admin/chronogramme", {
        periode:     form.periode.trim(),
        titre:       form.titre.trim(),
        description: form.description.trim() || null,
        badge:       form.badge.trim() || null,
        couleur:     form.couleur,
        position:    allItems.length + 1,
        is_active:   true,
      });
      await load();
      setMsg("Atelier ajouté avec succès");
      setForm({ periode: "", badge: "", titre: "", description: "", couleur: "blue" });
      setOpenAdd(false);
    } catch (e) {
      const errors = e?.response?.data?.errors;
      setErr(errors
        ? Object.values(errors).flat().join(" — ")
        : (e?.response?.data?.message || "Erreur lors de l'ajout"));
    } finally {
      setSaving(false);
    }
  };

  // ── Open Edit Modal ──
  const handleEdit = (item) => {
    setEditItem(item);
    setEditForm({
      periode:     item.period,
      badge:       item.badge,
      titre:       item.title,
      description: item.desc,
      couleur:     item.color,
    });
    setOpenEdit(true);
  };

  // ── PUT /admin/chronogramme/:id ──
  const saveEdit = async (e) => {
    e.preventDefault();
    setMsg(""); setErr("");
    setEditSaving(true);
    try {
      if (editItem.isStatic) {
        // Static items: update color locally only (no BDD)
        setStaticColMap(prev => ({ ...prev, [editItem.id]: editForm.couleur }));
        // For other fields of static items, we just update them locally too
        // (They are defined in code, so we'd need a workaround — here we only persist color)
        setMsg("Couleur mise à jour (élément statique)");
      } else {
        await api.put(`/admin/chronogramme/${editItem.dbId}`, {
          periode:     editForm.periode.trim(),
          titre:       editForm.titre.trim(),
          description: editForm.description.trim() || null,
          badge:       editForm.badge.trim() || null,
          couleur:     editForm.couleur,
        });
        await load();
        setMsg("Atelier modifié avec succès");
      }
      setOpenEdit(false);
    } catch (e) {
      const errors = e?.response?.data?.errors;
      setErr(errors
        ? Object.values(errors).flat().join(" — ")
        : (e?.response?.data?.message || "Erreur lors de la modification"));
    } finally {
      setEditSaving(false);
    }
  };

  // ── DELETE /admin/chronogramme/:id ──
  const confirmDelete = (item) => {
    setDeleteItem(item);
    setOpenDelete(true);
  };

  const doDelete = async () => {
    if (!deleteItem) return;
    setMsg(""); setErr("");
    setDeleting(true);
    try {
      if (deleteItem.isStatic) {
        // Masquer localement (disparaît jusqu'au rechargement de la page)
        setHiddenStatics(prev => [...prev, deleteItem.id]);
        setMsg("Élément masqué (statique — reviendra au rechargement)");
        setOpenDelete(false);
      } else {
        await api.delete(`/admin/chronogramme/${deleteItem.dbId}`);
        await load();
        setMsg("Atelier supprimé avec succès");
        setOpenDelete(false);
      }
    } catch (e) {
      setErr(e?.response?.data?.message || "Erreur lors de la suppression");
    } finally {
      setDeleting(false);
    }
  };

  // ── Color Change (quick, from card dot picker) ──
  const handleColorChange = async (item, newColor) => {
    if (item.isStatic) {
      setStaticColMap(prev => ({ ...prev, [item.id]: newColor }));
      return;
    }
    try {
      await api.put(`/admin/chronogramme/${item.dbId}`, { couleur: newColor });
      await load();
    } catch {
      setErr("Erreur lors du changement de couleur");
    }
  };

  const alertStyle = (v) => ({
    marginBottom: 14, padding: 12, borderRadius: 12, fontWeight: 800,
    border:     v === "ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
    background: v === "ok" ? "#ecfdf5"           : "#fff1f2",
    color:      v === "ok" ? "#166534"            : "#be123c",
  });

  const FormFields = ({ values, setValues }) => (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <label style={{ display: "grid", gap: 6 }}>
          <span style={F.label}>Période</span>
          <div style={F.inputWrap}><CalendarDays size={16} color="#94a3b8" /><input style={F.input} placeholder="ex: T2 - 2024" required value={values.periode} onChange={(e) => setValues(p => ({ ...p, periode: e.target.value }))} /></div>
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span style={F.label}>Couleur</span>
          <div style={{ ...F.inputWrap, flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
            <select style={{ ...F.input, border: "none" }} value={values.couleur} onChange={(e) => setValues(p => ({ ...p, couleur: e.target.value }))}>
              <option value="green">Vert</option><option value="blue">Bleu</option>
              <option value="yellow">Jaune</option><option value="orange">Orange</option>
              <option value="red">Rouge</option><option value="purple">Violet</option>
              <option value="indigo">Indigo</option>
            </select>
            <ColorPicker value={values.couleur} onChange={(col) => setValues(p => ({ ...p, couleur: col }))} />
          </div>
        </label>
      </div>
      <label style={{ display: "grid", gap: 6 }}>
        <span style={F.label}>Badge (optionnel)</span>
        <div style={F.inputWrap}><Users size={16} color="#94a3b8" /><input style={F.input} placeholder="ex: 15 Incubés" value={values.badge} onChange={(e) => setValues(p => ({ ...p, badge: e.target.value }))} /></div>
      </label>
      <label style={{ display: "grid", gap: 6 }}>
        <span style={F.label}>Titre</span>
        <div style={F.inputWrap}><Tag size={16} color="#94a3b8" /><input style={F.input} placeholder="ex: Processus de Conception" required value={values.titre} onChange={(e) => setValues(p => ({ ...p, titre: e.target.value }))} /></div>
      </label>
      <label style={{ display: "grid", gap: 6 }}>
        <span style={F.label}>Description</span>
        <div style={{ ...F.inputWrap, alignItems: "flex-start" }}><AlignLeft size={16} color="#94a3b8" style={{ marginTop: 2 }} /><textarea style={{ ...F.input, minHeight: 120, resize: "vertical" }} placeholder="Texte…" value={values.description} onChange={(e) => setValues(p => ({ ...p, description: e.target.value }))} /></div>
      </label>
    </div>
  );

  return (
    <AdminLayout title="" subtitle="">
      {/* Header */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", gap: 16, marginBottom: 18 }}>
        <div style={{ textAlign: "center" }}>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 1100, color: "#0f172a", letterSpacing: 0.6 }}>
            CHRONOGRAMME DE DÉVELOPPEMENT
          </h1>
          <div style={{ marginTop: 6, fontWeight: 1000, letterSpacing: 2, color: "#0f172a", fontSize: 12 }}>FABLAB IDS</div>
        </div>
        <button onClick={() => setOpenAdd(true)} style={{ border: "1px solid #2563eb", background: "#2563eb", color: "white", padding: "10px 14px", borderRadius: 12, cursor: "pointer", fontWeight: 1000, display: "inline-flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(37,99,235,0.20)" }}>
          <Plus size={18} /> Ajouter
        </button>
      </div>

      {msg && <div style={alertStyle("ok")}>{msg}</div>}
      {err && <div style={alertStyle("err")}>{err}</div>}

      {loading && (
        <div style={{ display: "grid", placeItems: "center", padding: 30, color: "#94a3b8" }}>
          <Loader2 size={26} style={{ animation: "spin 1s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}

      {/* Timeline */}
      <div style={{ position: "relative", paddingTop: 8 }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 3, transform: "translateX(-50%)", background: "#e2e8f0", borderRadius: 999 }} />
        <div style={{ display: "grid", gap: 22 }}>
          {allItems.map((it) => {
            const color = COLORS[it.color] || COLORS.blue;
            const left  = it.side === "left";
            return (
              <div key={it.id} style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 60px 1fr", alignItems: "start", gap: 0 }}>
                <div style={{ paddingRight: 24 }}>
                  {left ? (
                    <TimelineCard
                      item={it}
                      isStatic={!!it.isStatic}
                      onEdit={handleEdit}
                      onDelete={confirmDelete}
                      onColorChange={handleColorChange}
                    />
                  ) : null}
                </div>
                <div style={{ display: "grid", placeItems: "start center", paddingTop: 28 }}>
                  <div style={{ width: 14, height: 14, borderRadius: 999, background: color.dot, position: "relative", zIndex: 2 }} />
                  <div style={{ width: 38, height: 38, borderRadius: 999, background: color.ring, marginTop: -26 }} />
                </div>
                <div style={{ paddingLeft: 24 }}>
                  {!left ? (
                    <TimelineCard
                      item={it}
                      isStatic={!!it.isStatic}
                      onEdit={handleEdit}
                      onDelete={confirmDelete}
                      onColorChange={handleColorChange}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Modal Ajout ── */}
      <Modal open={openAdd} onClose={() => !saving && setOpenAdd(false)} title="Ajouter un atelier">
        <form onSubmit={addItem} style={{ display: "grid", gap: 12 }}>
          <FormFields values={form} setValues={setForm} />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
            <button type="button" onClick={() => setOpenAdd(false)} style={F.btnGhost} disabled={saving}>Annuler</button>
            <button type="submit" style={F.btnPrimary} disabled={saving}>
              {saving
                ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Envoi…</>
                : <><Plus size={18} /> Ajouter</>}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal Édition ── */}
      <Modal open={openEdit} onClose={() => !editSaving && setOpenEdit(false)} title={`Modifier : ${editItem?.title ?? ""}`}>
        <form onSubmit={saveEdit} style={{ display: "grid", gap: 12 }}>
          {editItem?.isStatic && (
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "#fef9c3", border: "1px solid #fde68a", color: "#854d0e", fontWeight: 800, fontSize: 13 }}>
              ⚠️ Cet élément est statique. Seule la couleur sera persistée — les autres champs reviendront au rechargement.
            </div>
          )}
          <FormFields values={editForm} setValues={setEditForm} />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
            <button type="button" onClick={() => setOpenEdit(false)} style={F.btnGhost} disabled={editSaving}>Annuler</button>
            <button type="submit" style={F.btnPrimary} disabled={editSaving}>
              {editSaving
                ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Sauvegarde…</>
                : <><Pencil size={16} /> Sauvegarder</>}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal Confirmation Suppression ── */}
      <Modal open={openDelete} onClose={() => !deleting && setOpenDelete(false)} title="Confirmer la suppression">
        <div style={{ display: "grid", gap: 16 }}>
          {deleteItem?.isStatic && (
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "#fef9c3", border: "1px solid #fde68a", color: "#854d0e", fontWeight: 800, fontSize: 13 }}>
              ⚠️ Cet élément est statique. Il sera masqué jusqu'au prochain rechargement de la page.
            </div>
          )}
          <p style={{ margin: 0, color: "#64748b", fontWeight: 700 }}>
            Voulez-vous vraiment supprimer <strong style={{ color: "#0f172a" }}>"{deleteItem?.title}"</strong> ?{!deleteItem?.isStatic && " Cette action est irréversible."}
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button onClick={() => setOpenDelete(false)} style={F.btnGhost} disabled={deleting}>Annuler</button>
            <button onClick={doDelete} disabled={deleting} style={{ border: "1px solid #fecaca", background: "#be123c", color: "white", padding: "10px 14px", borderRadius: 12, cursor: "pointer", fontWeight: 1000, display: "inline-flex", alignItems: "center", gap: 10 }}>
              {deleting
                ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Suppression…</>
                : <><Trash2 size={16} /> Supprimer</>}
            </button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}

const F = {
  label:     { fontSize: 12, fontWeight: 1000, color: "#64748b" },
  inputWrap: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 12, background: "white" },
  input:     { width: "100%", border: "none", outline: "none", fontWeight: 800, color: "#0f172a", background: "transparent" },
  select:    { width: "100%", border: "1px solid #e5e7eb", borderRadius: 12, padding: "10px 12px", outline: "none", fontWeight: 900, background: "white", color: "#0f172a" },
  btnGhost:  { border: "1px solid #e5e7eb", background: "white", padding: "10px 12px", borderRadius: 12, cursor: "pointer", fontWeight: 1000 },
  btnPrimary:{ border: "1px solid #2563eb", background: "#2563eb", color: "white", padding: "10px 14px", borderRadius: 12, cursor: "pointer", fontWeight: 1000, display: "inline-flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(37,99,235,0.20)" },
};