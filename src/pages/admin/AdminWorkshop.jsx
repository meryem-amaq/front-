import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Plus, X, CalendarDays, Tag, Users, AlignLeft,
  Loader2, Pencil, Trash2, Image as ImageIcon, AlertCircle, CheckCircle,
} from "lucide-react";

const COLORS = {
  green:  { dot:"#22c55e", ring:"rgba(34,197,94,0.18)",   topBorder:"#22c55e", badgeBg:"#dcfce7", badgeText:"#166534", badgeBorder:"#bbf7d0" },
  blue:   { dot:"#3b82f6", ring:"rgba(59,130,246,0.18)",  topBorder:"#3b82f6", badgeBg:"#dbeafe", badgeText:"#1d4ed8", badgeBorder:"#bfdbfe" },
  yellow: { dot:"#eab308", ring:"rgba(234,179,8,0.18)",   topBorder:"#eab308", badgeBg:"#fef9c3", badgeText:"#854d0e", badgeBorder:"#fde68a" },
  orange: { dot:"#f97316", ring:"rgba(249,115,22,0.18)",  topBorder:"#f97316", badgeBg:"#ffedd5", badgeText:"#9a3412", badgeBorder:"#fed7aa" },
  indigo: { dot:"#6366f1", ring:"rgba(99,102,241,0.18)",  topBorder:"#6366f1", badgeBg:"#e0e7ff", badgeText:"#3730a3", badgeBorder:"#c7d2fe" },
  red:    { dot:"#ef4444", ring:"rgba(239,68,68,0.18)",   topBorder:"#ef4444", badgeBg:"#fee2e2", badgeText:"#991b1b", badgeBorder:"#fecaca" },
  purple: { dot:"#a855f7", ring:"rgba(168,85,247,0.18)",  topBorder:"#a855f7", badgeBg:"#f3e8ff", badgeText:"#6b21a8", badgeBorder:"#e9d5ff" },
};

const EMPTY_FORM = { periode:"", badge:"", titre:"", description:"", couleur:"blue" };

// ✅ récupère origin Laravel depuis axios baseURL
const API_BASE = api?.defaults?.baseURL || "http://10.0.5.126/api";
const BACKEND_ORIGIN = new URL(API_BASE).origin;

// ✅ upload multipart via fetch (sans Content-Type manuel)
async function uploadFormData(url, fd) {
  const token = localStorage.getItem("token");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: fd,
  });

  const text = await res.text();
  let json = {};
  try { json = text ? JSON.parse(text) : {}; }
  catch { json = { message: text }; }

  if (!res.ok) throw { response: { data: json, status: res.status } };
  return json;
}

const getImgSrc = (img) => {
  if (!img) return "";
  
  let cleanPath = img;
  
  if (cleanPath.startsWith("http://localhost/storage/") || cleanPath.startsWith("http://127.0.0.1/storage/")) {
    cleanPath = cleanPath.replace("http://localhost/storage/", "")
                          .replace("http://127.0.0.1/storage/", "");
  } else if (cleanPath.startsWith("http://localhost:8000/storage/") || cleanPath.startsWith("http://127.0.0.1:8000/storage/")) {
    cleanPath = cleanPath.replace("http://localhost:8000/storage/", "")
                          .replace("http://127.0.0.1:8000/storage/", "");
  } else if (cleanPath.startsWith("http")) {
    return cleanPath;
  }
  
  if (cleanPath.startsWith("storage/")) {
    cleanPath = cleanPath.replace("storage/", "");
  } else if (cleanPath.startsWith("/storage/")) {
    cleanPath = cleanPath.replace("/storage/", "");
  }
  
  return `http://127.0.0.1:8000/storage/${cleanPath}`;
};

// ✅ transforme item backend en item front + URL image correcte
function normalize(item, index) {
  let imageUrl = null;

  if (item.photo_url && typeof item.photo_url === "string") {
    imageUrl = getImgSrc(item.photo_url);
  } else if (item.photo_path && typeof item.photo_path === "string" && item.photo_path.trim() !== "") {
    imageUrl = getImgSrc(item.photo_path);
  }

  // ✅ anti-cache (si updated_at existe c’est top)
  if (imageUrl) {
    const v = item.updated_at || item.photo_path || item.id || Date.now();
    imageUrl = `${imageUrl}${imageUrl.includes("?") ? "&" : "?"}v=${encodeURIComponent(v)}`;
  }

  return {
    id:       "db_" + item.id,
    dbId:     item.id,
    side:     index % 2 === 0 ? "left" : "right",
    color:    item.couleur     ?? "blue",
    period:   item.periode     ?? "",
    badge:    item.badge       ?? "",
    title:    item.titre       ?? "",
    desc:     item.description ?? "",
    imageUrl,
  };
}

const S = {
  wrap:       { display:"flex", alignItems:"center", gap:8, padding:"8px 11px", border:"1px solid #e5e7eb", borderRadius:10, background:"white", boxSizing:"border-box", width:"100%", overflow:"hidden" },
  inp:        { flex:"1 1 0%", minWidth:0, border:"none", outline:"none", fontWeight:700, color:"#0f172a", background:"transparent", fontSize:13, fontFamily:"inherit" },
  lbl:        { fontSize:11, fontWeight:800, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5 },
  btnPrimary: { border:"none", background:"#2563eb", color:"white", padding:"9px 16px", borderRadius:10, cursor:"pointer", fontWeight:800, display:"inline-flex", alignItems:"center", gap:7, whiteSpace:"nowrap", boxShadow:"0 4px 14px rgba(37,99,235,0.3)", fontSize:13 },
  btnGhost:   { border:"1px solid #e5e7eb", background:"white", padding:"9px 14px", borderRadius:10, cursor:"pointer", fontWeight:700, fontSize:13, color:"#374151" },
  btnDanger:  { border:"1px solid #fecaca", background:"#be123c", color:"white", padding:"9px 14px", borderRadius:10, cursor:"pointer", fontWeight:700, display:"inline-flex", alignItems:"center", gap:7, fontSize:13 },
};

function Modal({ open, onClose, title, children }) {
  return (
    <div
      onMouseDown={open ? onClose : undefined}
      style={{
        position:"fixed", inset:0, zIndex:60,
        background:"rgba(15,23,42,0.55)",
        backdropFilter:"blur(4px)",
        display:"flex", alignItems:"center", justifyContent:"center",
        padding:"16px",
        opacity:open?1:0, visibility:open?"visible":"hidden", pointerEvents:open?"auto":"none",
        transition:"opacity 200ms ease, visibility 200ms ease",
      }}
    >
      <div
        onMouseDown={(e)=>e.stopPropagation()}
        style={{
          width:"100%", maxWidth:520,
          background:"white", borderRadius:20,
          border:"1px solid #e8eef8",
          boxShadow:"0 24px 60px rgba(15,23,42,0.22)",
          display:"flex", flexDirection:"column",
          maxHeight:"90vh",
          transform:open?"translateY(0) scale(1)":"translateY(12px) scale(0.97)",
          transition:"transform 220ms cubic-bezier(.22,1,.36,1)",
        }}
      >
        <div style={{
          padding:"14px 18px",
          borderBottom:"1px solid #f1f5f9",
          display:"flex", alignItems:"center", justifyContent:"space-between",
          flexShrink:0,
        }}>
          <h3 style={{ margin:0, fontSize:15, fontWeight:800, color:"#0f172a" }}>{title}</h3>
          <button onClick={onClose} style={{
            width:30, height:30, borderRadius:8,
            border:"1px solid #e5e7eb", background:"#f8fafc",
            cursor:"pointer", display:"grid", placeItems:"center",
          }}>
            <X size={14} color="#64748b"/>
          </button>
        </div>
        <div style={{ padding:"16px 18px", overflowY:"auto", flex:1 }}>{children}</div>
      </div>
    </div>
  );
}

function ColorPicker({ value, onChange }) {
  return (
    <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
      {Object.entries(COLORS).map(([key, c]) => (
        <button key={key} type="button" onClick={()=>onChange(key)}
          style={{ width:24, height:24, borderRadius:999, background:c.dot,
            border:value===key?"3px solid #0f172a":"2px solid transparent",
            outline:value===key?`2px solid ${c.dot}`:"none",
            cursor:"pointer", padding:0, transition:"all 0.15s" }}/>
      ))}
    </div>
  );
}

function ImageUpload({ selectedFile, onFileChange, preview, onRemove }) {
  const fileRef = useRef();
  const [sizeErr, setSizeErr] = useState("");

  const processFile = (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSizeErr(`Image trop lourde (${(file.size/1024/1024).toFixed(1)} MB). Maximum : 2 MB.`);
      return;
    }
    setSizeErr("");
    const reader = new FileReader();
    reader.onload = (ev) => onFileChange(file, ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ display:"grid", gap:6 }}>
      <span style={S.lbl}>Photo (optionnel — max 2 MB)</span>

      {sizeErr && (
        <div style={{ display:"flex", alignItems:"center", gap:7, padding:"7px 10px",
          background:"#fff1f2", border:"1px solid #fecaca", borderRadius:8 }}>
          <AlertCircle size={13} color="#be123c"/>
          <span style={{ fontSize:12, color:"#be123c", fontWeight:700 }}>{sizeErr}</span>
        </div>
      )}

      {preview ? (
        <div style={{ position:"relative", borderRadius:10, overflow:"hidden", border:"1px solid #e5e7eb", height:140 }}>
          <img src={preview} alt="preview" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"flex-end", justifyContent:"flex-end", padding:8, gap:6 }}>
            <button type="button" onClick={()=>fileRef.current.click()}
              style={{ padding:"4px 10px", borderRadius:6, border:"none", background:"rgba(0,0,0,0.6)", color:"white", fontSize:11, fontWeight:700, cursor:"pointer" }}>
              Changer
            </button>
            <button type="button" onClick={()=>{ onRemove(); setSizeErr(""); }}
              style={{ padding:"4px 10px", borderRadius:6, border:"none", background:"rgba(190,18,60,0.85)", color:"white", fontSize:11, fontWeight:700, cursor:"pointer" }}>
              Supprimer
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e)=>e.preventDefault()}
          onDrop={(e)=>{ e.preventDefault(); processFile(e.dataTransfer.files?.[0]); }}
          onClick={()=>fileRef.current.click()}
          style={{ border:"2px dashed #cbd5e1", borderRadius:10, background:"#f8fafc",
            cursor:"pointer", minHeight:100, display:"flex", alignItems:"center", justifyContent:"center",
            flexDirection:"column", gap:8, padding:16 }}
        >
          <ImageIcon size={24} color="#94a3b8"/>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontSize:12, fontWeight:700, color:"#475569" }}>Cliquer ou glisser une image</div>
            <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>PNG, JPG, WEBP — max 2 MB</div>
          </div>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/jpg,image/webp"
        style={{ display:"none" }}
        onChange={(e)=>processFile(e.target.files?.[0])}
        onClick={(e)=>{ e.target.value=""; }}/>

      {selectedFile && !sizeErr && (
        <div style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 10px",
          background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:7 }}>
          <CheckCircle size={12} color="#22c55e"/>
          <span style={{ fontSize:11, color:"#166534", fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {selectedFile.name} — {(selectedFile.size/1024).toFixed(0)} KB
          </span>
        </div>
      )}
    </div>
  );
}

function FormFields({ values, setValues, selectedFile, onFileChange, preview, onRemoveImage }) {
  return (
    <div style={{ display:"grid", gap:10 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <div style={{ display:"grid", gap:4 }}>
          <span style={S.lbl}>Période *</span>
          <div style={S.wrap}>
            <CalendarDays size={14} color="#94a3b8" style={{ flexShrink:0 }}/>
            <input style={S.inp} placeholder="ex: T2 - 2024" required
              value={values.periode} onChange={(e)=>setValues(p=>({...p, periode:e.target.value}))}/>
          </div>
        </div>
        <div style={{ display:"grid", gap:4 }}>
          <span style={S.lbl}>Titre *</span>
          <div style={S.wrap}>
            <Tag size={14} color="#94a3b8" style={{ flexShrink:0 }}/>
            <input style={S.inp} placeholder="ex: Ateliers de Découverte" required
              value={values.titre} onChange={(e)=>setValues(p=>({...p, titre:e.target.value}))}/>
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        <div style={{ display:"grid", gap:4 }}>
          <span style={S.lbl}>Badge (optionnel)</span>
          <div style={S.wrap}>
            <Users size={14} color="#94a3b8" style={{ flexShrink:0 }}/>
            <input style={S.inp} placeholder="ex: 15 Incubés"
              value={values.badge} onChange={(e)=>setValues(p=>({...p, badge:e.target.value}))}/>
          </div>
        </div>
        <div style={{ display:"grid", gap:4 }}>
          <span style={S.lbl}>Couleur</span>
          <div style={{ ...S.wrap, gap:8 }}>
            <select style={{ flex:"0 0 auto", border:"1px solid #e5e7eb", borderRadius:8,
              padding:"3px 6px", outline:"none", fontWeight:700, background:"white",
              color:"#0f172a", fontFamily:"inherit", fontSize:12 }}
              value={values.couleur} onChange={(e)=>setValues(p=>({...p, couleur:e.target.value}))}>
              <option value="green">Vert</option><option value="blue">Bleu</option>
              <option value="yellow">Jaune</option><option value="orange">Orange</option>
              <option value="red">Rouge</option><option value="purple">Violet</option>
              <option value="indigo">Indigo</option>
            </select>
            <ColorPicker value={values.couleur} onChange={(col)=>setValues(p=>({...p, couleur:col}))}/>
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gap:4 }}>
        <span style={S.lbl}>Description</span>
        <div style={{ ...S.wrap, alignItems:"flex-start" }}>
          <AlignLeft size={14} color="#94a3b8" style={{ flexShrink:0, marginTop:3 }}/>
          <textarea style={{ ...S.inp, minHeight:70, resize:"vertical" }} placeholder="Texte…"
            value={values.description} onChange={(e)=>setValues(p=>({...p, description:e.target.value}))}/>
        </div>
      </div>

      <ImageUpload
        selectedFile={selectedFile}
        onFileChange={onFileChange}
        preview={preview}
        onRemove={onRemoveImage}
      />
    </div>
  );
}

function TextCard({ item, onEdit, onDelete }) {
  const color = COLORS[item.color] || COLORS.blue;
  return (
    <div style={{ background:"white", borderRadius:18, border:"1px solid #e8eef8",
      boxShadow:"0 8px 32px rgba(15,23,42,0.08)", overflow:"hidden", height:"100%" }}>
      <div style={{ height:5, background:color.topBorder }}/>
      <div style={{ padding:"22px 24px" }}>
        <div style={{ fontSize:13, fontWeight:900, letterSpacing:0.8, color:color.topBorder, textTransform:"uppercase", marginBottom:10 }}>
          {item.period}
        </div>
        {item.badge && (
          <span style={{ display:"inline-block", padding:"5px 14px", borderRadius:999, fontSize:12, fontWeight:900,
            border:`1px solid ${color.badgeBorder}`, background:color.badgeBg, color:color.badgeText,
            marginBottom:14, whiteSpace:"nowrap" }}>
            {item.badge}
          </span>
        )}
        <h3 style={{ margin:"0 0 12px", fontSize:20, fontWeight:900, color:"#0f172a", lineHeight:1.3 }}>{item.title}</h3>
        <p style={{ margin:0, color:"#57606f", fontWeight:600, lineHeight:1.7, fontSize:14 }}>{item.desc}</p>
        <div style={{ display:"flex", gap:8, marginTop:20, paddingTop:14, borderTop:"1px dashed #e2e8f0" }}>
          <button onClick={()=>onEdit(item)}
            style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"6px 12px", borderRadius:8,
              border:"1px solid #bfdbfe", background:"#eff6ff", color:"#1d4ed8", fontWeight:800, fontSize:12, cursor:"pointer" }}>
            <Pencil size={13}/> Modifier
          </button>
          <button onClick={()=>onDelete(item)}
            style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"6px 12px", borderRadius:8,
              border:"1px solid #fecaca", background:"#fff1f2", color:"#be123c", fontWeight:800, fontSize:12, cursor:"pointer", marginLeft:"auto" }}>
            <Trash2 size={13}/> Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

function ImageBlock({ item, onEdit }) {
  const color = COLORS[item.color] || COLORS.blue;
  const [imgError, setImgError] = useState(false);
  useEffect(()=>{ setImgError(false); }, [item.imageUrl]);

  if (!item.imageUrl) {
    return (
      <div onClick={()=>onEdit(item)}
        style={{ height:"100%", minHeight:260, border:`2px dashed ${color.topBorder}40`, borderRadius:18,
          background:`${color.badgeBg}60`, display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"center", gap:10, cursor:"pointer",
          opacity:0.65 }}
      >
        <div style={{ width:52, height:52, borderRadius:16, background:color.badgeBg, border:`1px solid ${color.badgeBorder}`, display:"grid", placeItems:"center" }}>
          <ImageIcon size={26} color={color.topBorder}/>
        </div>
        <span style={{ fontSize:13, fontWeight:800, color:color.badgeText, textAlign:"center", padding:"0 20px" }}>
          Cliquer pour ajouter<br/>une photo à cet atelier
        </span>
      </div>
    );
  }

  if (imgError) {
    return (
      <div style={{ height:"100%", minHeight:260, border:"2px dashed #fecaca", borderRadius:18, background:"#fff1f2",
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, padding:20 }}>
        <AlertCircle size={28} color="#ef4444"/>
        <span style={{ fontSize:12, fontWeight:800, color:"#be123c" }}>Image introuvable</span>
        <code style={{ fontSize:10, color:"#94a3b8", wordBreak:"break-all", textAlign:"center", maxWidth:320,
          background:"#fee2e2", padding:"4px 8px", borderRadius:6 }}>
          {item.imageUrl}
        </code>
        <div style={{ fontSize:11, color:"#94a3b8", textAlign:"center" }}>
          Vérifier: <b>php artisan storage:link</b>
        </div>
        <button onClick={()=>onEdit(item)}
          style={{ fontSize:12, fontWeight:800, color:"#1d4ed8", background:"#eff6ff",
            border:"1px solid #bfdbfe", borderRadius:8, padding:"5px 12px", cursor:"pointer", marginTop:4 }}>
          Changer la photo
        </button>
      </div>
    );
  }

  return (
    <div style={{ borderRadius:18, overflow:"hidden", border:"1px solid #e8eef8",
      boxShadow:"0 8px 32px rgba(15,23,42,0.10)", height:"100%", minHeight:260 }}>
      <img src={item.imageUrl} alt={item.title}
        style={{ width:"100%", height:"100%", objectFit:"cover", display:"block", minHeight:260 }}
        onError={()=>setImgError(true)}/>
    </div>
  );
}

export default function AdminWorkshop() {
  const [dbItems, setDbItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const [openAdd, setOpenAdd] = useState(false);
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM });
  const [addFile, setAddFile] = useState(null);
  const [addPreview, setAddPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const [openEdit, setOpenEdit] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({ ...EMPTY_FORM });
  const [editFile, setEditFile] = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  const [openDelete, setOpenDelete] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const allItems = useMemo(() => dbItems.map(normalize), [dbItems]);

  const load = async () => {
    try {
      const res = await api.get("/admin/chronogramme");
      setDbItems(Array.isArray(res.data) ? res.data : (res.data?.data ?? []));
    } catch {
      setDbItems([]);
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setMsg(""); setErr(""); setSaving(true);
    try {
      const fd = new FormData();
      fd.append("periode", addForm.periode.trim());
      fd.append("couleur", addForm.couleur);
      fd.append("badge", addForm.badge.trim() || "");
      fd.append("titre", addForm.titre.trim());
      fd.append("description", addForm.description.trim() || "");
      fd.append("position", allItems.length + 1);
      fd.append("is_active", 1);
      if (addFile instanceof File) fd.append("photo", addFile, addFile.name);

      await uploadFormData(`${BACKEND_ORIGIN}/api/admin/chronogramme`, fd);

      await load();
      setOpenAdd(false);
      setAddForm({ ...EMPTY_FORM });
      setAddFile(null);
      setAddPreview(null);
      setMsg("Atelier ajouté ✓");
      setTimeout(()=>setMsg(""), 2500);
    } catch (e2) {
      const errors = e2?.response?.data?.errors;
      setErr(errors ? Object.values(errors).flat().join(" — ") : (e2?.response?.data?.message || "Erreur ajout"));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setEditForm({ periode:item.period, badge:item.badge, titre:item.title, description:item.desc, couleur:item.color });
    setEditFile(null);
    setEditPreview(item.imageUrl ?? null);
    setOpenEdit(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setMsg(""); setErr(""); setEditSaving(true);
    try {
      const fd = new FormData();
      fd.append("periode", editForm.periode.trim());
      fd.append("couleur", editForm.couleur);
      fd.append("badge", editForm.badge.trim() || "");
      fd.append("titre", editForm.titre.trim());
      fd.append("description", editForm.description.trim() || "");
      fd.append("_method", "PUT");
      if (editFile instanceof File) fd.append("photo", editFile, editFile.name);

      await uploadFormData(`${BACKEND_ORIGIN}/api/admin/chronogramme/${editItem.dbId}`, fd);

      await load();
      setOpenEdit(false);
      setEditItem(null);
      setEditFile(null);
      setEditPreview(null);
      setEditForm({ ...EMPTY_FORM });
      setMsg("Atelier modifié ✓");
      setTimeout(()=>setMsg(""), 2500);
    } catch (e2) {
      const errors = e2?.response?.data?.errors;
      setErr(errors ? Object.values(errors).flat().join(" — ") : (e2?.response?.data?.message || "Erreur modification"));
    } finally {
      setEditSaving(false);
    }
  };

  const confirmDelete = (item) => { setDeleteItem(item); setOpenDelete(true); };

  const doDelete = async () => {
    setMsg(""); setErr(""); setDeleting(true);
    try {
      await api.delete(`/admin/chronogramme/${deleteItem.dbId}`);
      await load();
      setOpenDelete(false);
      setMsg("Atelier supprimé ✓");
      setTimeout(()=>setMsg(""), 2500);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Erreur suppression");
    } finally {
      setDeleting(false);
    }
  };

  const alertS = (v) => ({
    marginBottom:14, padding:12, borderRadius:12, fontWeight:800,
    border: v==="ok" ? "1px solid #bbf7d0" : "1px solid #fecaca",
    background: v==="ok" ? "#ecfdf5" : "#fff1f2",
    color: v==="ok" ? "#166534" : "#be123c",
  });

  return (
    <AdminLayout title="" subtitle="">
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:16, marginBottom:28, flexWrap:"wrap" }}>
        <div style={{ flex:1, textAlign:"center" }}>
          <h1 style={{ margin:0, fontSize:28, fontWeight:900, color:"#0f172a", letterSpacing:0.5, textTransform:"uppercase" }}>
            Chronogramme de Développement
          </h1>
          <div style={{ marginTop:5, fontWeight:800, letterSpacing:3, color:"#94a3b8", fontSize:12 }}>FABLAB IDS</div>
        </div>
        <button onClick={()=>setOpenAdd(true)} style={S.btnPrimary}>
          <Plus size={18}/> Ajouter un atelier
        </button>
      </div>

      {msg && <div style={alertS("ok")}>{msg}</div>}
      {err && <div style={alertS("err")}>{err}</div>}

      {loading && (
        <div style={{ display:"grid", placeItems:"center", padding:80, color:"#94a3b8" }}>
          <Loader2 size={32} style={{ animation:"spin 1s linear infinite" }}/>
          <div style={{ marginTop:14, fontWeight:700, fontSize:14 }}>Chargement...</div>
        </div>
      )}

      {!loading && allItems.length === 0 && (
        <div style={{ textAlign:"center", padding:80, color:"#94a3b8" }}>
          <div style={{ fontSize:54, marginBottom:18 }}>📋</div>
          <div style={{ fontWeight:800, fontSize:16, color:"#64748b" }}>Aucun atelier pour le moment</div>
          <div style={{ fontSize:13, marginTop:8 }}>Cliquez sur "Ajouter un atelier" pour commencer.</div>
        </div>
      )}

      {!loading && allItems.length > 0 && (
        <div style={{ position:"relative" }}>
          <div style={{ position:"absolute", left:"50%", top:0, bottom:0, width:4,
            transform:"translateX(-50%)", background:"#dcdde1", borderRadius:999 }}/>
          <div style={{ display:"grid", gap:44 }}>
            {allItems.map((it)=>{
              const isLeft = it.side==="left";
              const color  = COLORS[it.color] || COLORS.blue;

              return (
                <div key={it.id} style={{ display:"grid", gridTemplateColumns:"1fr 60px 1fr", alignItems:"stretch" }}>
                  <div style={{ paddingRight:30 }}>
                    {isLeft ? <TextCard item={it} onEdit={handleEdit} onDelete={confirmDelete}/>
                            : <ImageBlock item={it} onEdit={handleEdit}/>}
                  </div>

                  <div style={{ display:"grid", placeItems:"center start", paddingTop:28 }}>
                    <div style={{ position:"relative", width:44, height:44, display:"grid", placeItems:"center" }}>
                      <div style={{ position:"absolute", inset:0, borderRadius:999, background:color.ring }}/>
                      <div style={{ width:18, height:18, borderRadius:999, background:"white", border:`4px solid ${color.dot}`, position:"relative", zIndex:2 }}/>
                    </div>
                  </div>

                  <div style={{ paddingLeft:30 }}>
                    {!isLeft ? <TextCard item={it} onEdit={handleEdit} onDelete={confirmDelete}/>
                             : <ImageBlock item={it} onEdit={handleEdit}/>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Ajout */}
      <Modal open={openAdd} onClose={()=>!saving&&setOpenAdd(false)} title="Ajouter un atelier">
        <form onSubmit={handleAdd} style={{ display:"grid", gap:16 }}>
          <FormFields
            values={addForm} setValues={setAddForm}
            selectedFile={addFile}
            onFileChange={(file, preview)=>{ setAddFile(file); setAddPreview(preview); }}
            preview={addPreview}
            onRemoveImage={()=>{ setAddFile(null); setAddPreview(null); }}
          />
          <div style={{ display:"flex", justifyContent:"flex-end", gap:10, paddingTop:4 }}>
            <button type="button" style={S.btnGhost}
              onClick={()=>{ setOpenAdd(false); setAddFile(null); setAddPreview(null); }}
              disabled={saving}>
              Annuler
            </button>
            <button type="submit" style={S.btnPrimary} disabled={saving}>
              {saving ? <><Loader2 size={15} style={{ animation:"spin 1s linear infinite" }}/> Envoi…</>
                      : <><Plus size={17}/> Ajouter</>}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Édition */}
      <Modal open={openEdit} onClose={()=>!editSaving&&setOpenEdit(false)} title={`Modifier : ${editItem?.title??""}`}>
        <form onSubmit={handleSaveEdit} style={{ display:"grid", gap:16 }}>
          <FormFields
            values={editForm} setValues={setEditForm}
            selectedFile={editFile}
            onFileChange={(file, preview)=>{ setEditFile(file); setEditPreview(preview); }}
            preview={editPreview}
            onRemoveImage={()=>{ setEditFile(null); setEditPreview(null); }}
          />
          <div style={{ display:"flex", justifyContent:"flex-end", gap:10, paddingTop:4 }}>
            <button type="button" style={S.btnGhost} onClick={()=>setOpenEdit(false)} disabled={editSaving}>Annuler</button>
            <button type="submit" style={S.btnPrimary} disabled={editSaving}>
              {editSaving ? <><Loader2 size={15} style={{ animation:"spin 1s linear infinite" }}/> Sauvegarde…</>
                          : <><Pencil size={15}/> Sauvegarder</>}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Suppression */}
      <Modal open={openDelete} onClose={()=>!deleting&&setOpenDelete(false)} title="Confirmer la suppression">
        <div style={{ display:"grid", gap:16 }}>
          <p style={{ margin:0, color:"#64748b", fontWeight:700, fontSize:14 }}>
            Supprimer <strong style={{ color:"#0f172a" }}>"{deleteItem?.title}"</strong> ? Cette action est irréversible.
          </p>
          <div style={{ display:"flex", justifyContent:"flex-end", gap:10 }}>
            <button style={S.btnGhost} onClick={()=>setOpenDelete(false)} disabled={deleting}>Annuler</button>
            <button style={S.btnDanger} onClick={doDelete} disabled={deleting}>
              {deleting ? <><Loader2 size={15} style={{ animation:"spin 1s linear infinite" }}/> Suppression…</>
                        : <><Trash2 size={15}/> Supprimer</>}
            </button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}