import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  CalendarDays, Plus, X, Wrench, Clock,
  CheckCircle2, AlertCircle, Ban, ChevronLeft, ChevronRight,
  History,
} from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────────────────
const norm = (s) => String(s || "").toLowerCase().trim();

function formatDate(str) {
  if (!str) return "—";
  const d = new Date(str);
  if (isNaN(d)) return str;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function formatTime(str) {
  if (!str) return "—";
  const d = new Date(str);
  if (isNaN(d)) return str;
  return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

// ── Mini Calendar ──────────────────────────────────────────────────────────
function MiniCalendar({ reservations }) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year  = cursor.getFullYear();
  const month = cursor.getMonth();

  const firstDay   = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay === 0 ? 6 : firstDay - 1);

  const reservedDays = new Set(
    reservations.map((r) => {
      const d = new Date(r.start_at);
      if (isNaN(d)) return null;
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    }).filter(Boolean)
  );

  const prev = () => setCursor(new Date(year, month - 1, 1));
  const next = () => setCursor(new Date(year, month + 1, 1));

  const monthLabel = cursor.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const DAYS = ["lu","ma","me","je","ve","sa","di"];

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (d) => d && today.getFullYear()===year && today.getMonth()===month && today.getDate()===d;
  const hasResv = (d) => d && reservedDays.has(`${year}-${month}-${d}`);

  return (
    <div style={{ background:"white",borderRadius:16,border:"1px solid #e8eef8",padding:24,boxShadow:"0 1px 4px rgba(15,23,42,0.05)" }}>
      <div style={{ display:"flex",alignItems:"center",marginBottom:20 }}>
        <div style={{ width:32,height:32,borderRadius:8,background:"#eff6ff",display:"grid",placeItems:"center",marginRight:10 }}>
          <CalendarDays size={16} color="#2563eb"/>
        </div>
        <span style={{ fontWeight:900,fontSize:17,color:"#0f172a" }}>Calendrier</span>
      </div>

      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18 }}>
        <button onClick={prev} style={{ border:"none",background:"none",cursor:"pointer",color:"#64748b",padding:4,lineHeight:0,borderRadius:6 }}>
          <ChevronLeft size={18}/>
        </button>
        <span style={{ fontWeight:800,fontSize:14,color:"#0f172a" }}>{monthLabel}</span>
        <button onClick={next} style={{ border:"none",background:"none",cursor:"pointer",color:"#64748b",padding:4,lineHeight:0,borderRadius:6 }}>
          <ChevronRight size={18}/>
        </button>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:8 }}>
        {DAYS.map(d=>(
          <div key={d} style={{ textAlign:"center",fontSize:11,fontWeight:800,color:"#94a3b8",textTransform:"uppercase" }}>{d}</div>
        ))}
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4 }}>
        {cells.map((d,i)=>(
          <div key={i} style={{
            height:36,display:"grid",placeItems:"center",
            borderRadius:8,fontSize:13,fontWeight:d?700:400,
            background: isToday(d) ? "#2563eb" : hasResv(d) ? "#eff6ff" : "transparent",
            color: isToday(d) ? "white" : hasResv(d) ? "#2563eb" : d ? "#0f172a" : "transparent",
            border: hasResv(d) && !isToday(d) ? "1px solid #bfdbfe" : "1px solid transparent",
            position:"relative",
          }}>
            {d||""}
            {hasResv(d) && !isToday(d) && (
              <span style={{ position:"absolute",bottom:3,left:"50%",transform:"translateX(-50%)",width:4,height:4,borderRadius:999,background:"#2563eb" }}/>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Status Badge ───────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const s = norm(status);
  if (s==="confirmée") return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,background:"#ecfdf5",color:"#16a34a",border:"1px solid #bbf7d0" }}>
      <CheckCircle2 size={12}/> Confirmée
    </span>
  );
  if (s==="annulée") return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,background:"#fff1f2",color:"#dc2626",border:"1px solid #fecaca" }}>
      <Ban size={12}/> Annulée
    </span>
  );
  return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,background:"#fff7ed",color:"#d97706",border:"1px solid #fed7aa" }}>
      <AlertCircle size={12}/> En attente
    </span>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function UserReservations() {
  const [items,        setItems]        = useState([]);
  const [machines,     setMachines]     = useState([]);
  const [msg,          setMsg]          = useState("");
  const [err,          setErr]          = useState("");
  const [loading,      setLoading]      = useState(false);
  const [openCreate,   setOpenCreate]   = useState(false);
  const [statusFilter, setStatusFilter] = useState("");

  const [form, setForm] = useState({ machine_id:"", start_at:"", end_at:"" });

  const loadAll = async () => {
    setLoading(true); setErr("");
    try {
      const [r1, r2] = await Promise.all([api.get("/reservations"), api.get("/machines")]);
      setItems(r1.data || []);
      setMachines(r2.data || []);
    } catch(e) { setErr(e?.response?.data?.message||"Erreur chargement"); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ loadAll(); }, []);

  const toApiDateTime = (dt) => { if(!dt)return""; const[d,t]=dt.split("T"); return d&&t?`${d} ${t}:00`:""; };
  const isAllowedHour = (dt) => { if(!dt)return true; const h=Number((dt.split("T")[1]||"").split(":")[0]||0); return h>=10&&h<=15; };

  const create = async (e) => {
    e.preventDefault(); setMsg(""); setErr("");
    if(!form.machine_id) return setErr("Choisis une machine.");
    if(!form.start_at||!form.end_at) return setErr("Choisis la date début et fin.");
    const s=new Date(form.start_at),en=new Date(form.end_at);
    if(isNaN(s)||isNaN(en)) return setErr("Dates invalides.");
    if(en<=s) return setErr("La fin doit être après le début.");
    if(!isAllowedHour(form.start_at)||!isAllowedHour(form.end_at)) return setErr("Horaires autorisés : 10:00 → 15:00 uniquement.");
    try {
      await api.post("/reservations",{ machine_id:form.machine_id, start_at:toApiDateTime(form.start_at), end_at:toApiDateTime(form.end_at) });
      setMsg("Réservation créée"); setForm({machine_id:"",start_at:"",end_at:""}); setOpenCreate(false);
      await loadAll();
    } catch(e2){ setErr(e2?.response?.data?.message||"Erreur création"); }
  };

  const cancel = async (id) => {
    setMsg(""); setErr("");
    try { await api.delete(`/reservations/${id}`); setMsg("Réservation annulée"); await loadAll(); }
    catch(e){ setErr(e?.response?.data?.message||"Erreur annulation"); }
  };

  const stats = useMemo(()=>{
    const total     = items.length;
    const confirmed = items.filter(r=>norm(r.status)==="confirmée").length;
    const pending   = items.filter(r=>norm(r.status)!=="confirmée"&&norm(r.status)!=="annulée").length;
    const upcoming  = items.filter(r=>r.start_at&&new Date(r.start_at)>new Date()).length;
    return { total, confirmed, pending, upcoming };
  }, [items]);

  const filtered = useMemo(()=>{
    return items.filter(r=>!statusFilter||norm(r.status)===norm(statusFilter));
  }, [items, statusFilter]);

  const btnPrimary = {
    border:"none", background:"#2563eb", color:"white",
    padding:"10px 20px", borderRadius:12, cursor:"pointer",
    fontWeight:800, display:"inline-flex", alignItems:"center",
    gap:8, fontSize:14, boxShadow:"0 8px 20px rgba(37,99,235,0.22)",
  };

  const inp = {
    border:"1.5px solid #e5e7eb", borderRadius:10,
    padding:"10px 13px", outline:"none", fontWeight:600,
    fontSize:14, width:"100%", boxSizing:"border-box", background:"white",
  };

  return (
    <UserLayout title="" subtitle="">

      {/* ── Header ── */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:30,fontWeight:900,color:"#0f172a",margin:0 }}>Mes Réservations</h1>
          <p style={{ margin:"6px 0 0",color:"#64748b",fontWeight:600,fontSize:14 }}>Réservez des machines et gérez vos créneaux</p>
        </div>
        <button style={btnPrimary} onClick={()=>setOpenCreate(true)} disabled={loading}>
          <Plus size={16}/> Nouvelle réservation
        </button>
      </div>

      {msg&&<div style={{ marginBottom:14,padding:12,borderRadius:12,fontWeight:800,border:"1px solid #bbf7d0",background:"#ecfdf5",color:"#166534" }}>{msg}</div>}
      {err&&<div style={{ marginBottom:14,padding:12,borderRadius:12,fontWeight:800,border:"1px solid #fecaca",background:"#fff1f2",color:"#be123c" }}>{err}</div>}

      {/* ── Stat cards ── */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22 }}>
        {[
          { label:"Total",       value:stats.total,     icon:CalendarDays, color:"#2563eb", bg:"#eff6ff" },
          { label:"Confirmées",  value:stats.confirmed, icon:CheckCircle2, color:"#16a34a", bg:"#ecfdf5" },
          { label:"En attente",  value:stats.pending,   icon:AlertCircle,  color:"#d97706", bg:"#fff7ed" },
          { label:"À venir",     value:stats.upcoming,  icon:Clock,        color:"#2563eb", bg:"#eff6ff" },
        ].map(s=>{
          const Icon=s.icon;
          return (
            <div key={s.label} style={{ background:"white",borderRadius:14,border:"1px solid #e8eef8",padding:"16px 20px",display:"flex",alignItems:"center",gap:16,boxShadow:"0 1px 2px rgba(15,23,42,0.04)" }}>
              <div style={{ width:44,height:44,borderRadius:12,background:s.bg,display:"grid",placeItems:"center",flexShrink:0 }}>
                <Icon size={20} color={s.color}/>
              </div>
              <div>
                <div style={{ fontSize:12,color:"#64748b",fontWeight:700 }}>{s.label}</div>
                <div style={{ fontSize:28,fontWeight:900,color:"#0f172a",lineHeight:1,marginTop:2 }}>{s.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Two-column layout ── */}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1.6fr",gap:16,alignItems:"start" }}>

        {/* Calendar */}
        <MiniCalendar reservations={items}/>

        {/* Historique */}
        <div style={{ background:"white",borderRadius:16,border:"1px solid #e8eef8",padding:24,boxShadow:"0 1px 4px rgba(15,23,42,0.05)" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18 }}>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <div style={{ width:32,height:32,borderRadius:8,background:"#eff6ff",display:"grid",placeItems:"center" }}>
                <History size={16} color="#2563eb"/>
              </div>
              <span style={{ fontWeight:900,fontSize:17,color:"#0f172a" }}>Historique</span>
            </div>

            <div style={{ position:"relative" }}>
              <select
                value={statusFilter}
                onChange={(e)=>setStatusFilter(e.target.value)}
                style={{ border:"1px solid #e5e7eb",borderRadius:10,padding:"7px 32px 7px 12px",fontWeight:700,fontSize:13,background:"white",cursor:"pointer",appearance:"none",outline:"none",color:"#374151" }}
              >
                <option value="">Tous</option>
                <option value="confirmée">Confirmées</option>
                <option value="annulée">Annulées</option>
                <option value="en attente">En attente</option>
              </select>
              <svg style={{ position:"absolute",right:9,top:"50%",transform:"translateY(-50%)",pointerEvents:"none" }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5"><path d="M6 9l6 6 6-6"/></svg>
            </div>
          </div>

          {/* Table */}
          <div style={{ borderRadius:12,overflow:"hidden",border:"1px solid #f1f5f9" }}>
            <table style={{ width:"100%",borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:"#f8fafc" }}>
                  {/* ── Colonne ID ajoutée ── */}
                  {["ID","Machine","Date","Créneau","Statut","Actions"].map((h,i)=>(
                    <th key={h} style={{ padding:"10px 14px",textAlign:i===5?"right":"left",fontSize:12,fontWeight:800,color:"#64748b",whiteSpace:"nowrap",borderBottom:"1px solid #e8eef8" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r,idx)=>{
                  const isCancelled = norm(r.status)==="annulée";
                  const machineName = r.machine?.name||`Machine #${r.machine_id||"—"}`;
                  const note = r.note||r.reason||r.message||"";
                  return (
                    <tr key={r.id}
                      style={{ borderBottom:idx===filtered.length-1?"none":"1px solid #f1f5f9" }}
                      onMouseEnter={(e)=>(e.currentTarget.style.background="#fafbff")}
                      onMouseLeave={(e)=>(e.currentTarget.style.background="white")}
                    >
                      {/* ── Cellule ID ── */}
                      <td style={{ padding:"13px 14px",verticalAlign:"middle" }}>
                        <span style={{
                          display:"inline-flex",alignItems:"center",justifyContent:"center",
                          minWidth:32,padding:"3px 8px",borderRadius:7,
                          fontSize:12,fontWeight:900,
                          background:"#f1f5f9",color:"#475569",
                          border:"1px solid #e2e8f0",
                          fontVariantNumeric:"tabular-nums",
                        }}>
                          #{r.id}
                        </span>
                      </td>

                      <td style={{ padding:"13px 14px",verticalAlign:"middle" }}>
                        <div style={{ fontWeight:800,fontSize:14,color:"#0f172a" }}>{machineName}</div>
                        {note&&<div style={{ fontSize:11,color:"#94a3b8",fontWeight:600,marginTop:2 }}>{note}</div>}
                      </td>
                      <td style={{ padding:"13px 14px",fontWeight:700,fontSize:13,color:"#374151",whiteSpace:"nowrap",verticalAlign:"middle" }}>
                        {formatDate(r.start_at)}
                      </td>
                      <td style={{ padding:"13px 14px",fontWeight:700,fontSize:13,color:"#374151",whiteSpace:"nowrap",verticalAlign:"middle" }}>
                        {formatTime(r.start_at)} - {formatTime(r.end_at)}
                      </td>
                      <td style={{ padding:"13px 14px",verticalAlign:"middle" }}>
                        <StatusBadge status={r.status}/>
                      </td>
                      <td style={{ padding:"13px 14px",textAlign:"right",verticalAlign:"middle" }}>
                        {!isCancelled&&(
                          <button
                            onClick={()=>cancel(r.id)}
                            style={{ border:"none",background:"none",cursor:"pointer",color:"#dc2626",fontWeight:800,fontSize:13,padding:"4px 0" }}
                            onMouseEnter={(e)=>(e.currentTarget.style.textDecoration="underline")}
                            onMouseLeave={(e)=>(e.currentTarget.style.textDecoration="none")}
                          >
                            Annuler
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length===0&&(
                  <tr>
                    <td colSpan={6} style={{ padding:"32px 14px",textAlign:"center",color:"#94a3b8",fontWeight:700,fontSize:13 }}>
                      Aucune réservation.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Create Modal ── */}
      {openCreate&&(
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.50)",display:"grid",placeItems:"center",zIndex:200,padding:16 }} onMouseDown={()=>setOpenCreate(false)}>
          <div style={{ width:"min(520px,100%)",background:"white",borderRadius:20,boxShadow:"0 24px 64px rgba(15,23,42,0.22)",overflow:"hidden" }} onMouseDown={(e)=>e.stopPropagation()}>

            <div style={{ padding:"20px 22px",borderBottom:"1px solid #f1f5f9",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <div>
                <div style={{ fontWeight:900,fontSize:18,color:"#0f172a" }}>Nouvelle réservation</div>
                <div style={{ fontSize:12,color:"#64748b",marginTop:2 }}>Choisissez une machine et un créneau</div>
              </div>
              <button onClick={()=>setOpenCreate(false)} style={{ border:"none",background:"none",cursor:"pointer",color:"#64748b",lineHeight:0 }}><X size={20}/></button>
            </div>

            <form onSubmit={create}>
              <div style={{ padding:"20px 22px",display:"grid",gap:14 }}>

                <div style={{ display:"grid",gap:6 }}>
                  <label style={{ fontSize:12,fontWeight:800,color:"#374151",textTransform:"uppercase",letterSpacing:0.4 }}>Machine</label>
                  <select style={inp} value={form.machine_id} onChange={(e)=>setForm({...form,machine_id:e.target.value})} required
                    onFocus={(e)=>(e.target.style.borderColor="#2563eb")} onBlur={(e)=>(e.target.style.borderColor="#e5e7eb")}>
                    <option value="">Choisir une machine...</option>
                    {machines.map(m=>(
                      <option key={m.id} value={m.id} disabled={!m.is_active}>
                        {m.name}{!m.is_active?" (en maintenance)":""}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div style={{ display:"grid",gap:6 }}>
                    <label style={{ fontSize:12,fontWeight:800,color:"#374151",textTransform:"uppercase",letterSpacing:0.4 }}>Début</label>
                    <input type="datetime-local" style={inp} value={form.start_at} onChange={(e)=>setForm({...form,start_at:e.target.value})} required
                      onFocus={(e)=>(e.target.style.borderColor="#2563eb")} onBlur={(e)=>(e.target.style.borderColor="#e5e7eb")}/>
                  </div>
                  <div style={{ display:"grid",gap:6 }}>
                    <label style={{ fontSize:12,fontWeight:800,color:"#374151",textTransform:"uppercase",letterSpacing:0.4 }}>Fin</label>
                    <input type="datetime-local" style={inp} value={form.end_at} onChange={(e)=>setForm({...form,end_at:e.target.value})} required
                      onFocus={(e)=>(e.target.style.borderColor="#2563eb")} onBlur={(e)=>(e.target.style.borderColor="#e5e7eb")}/>
                  </div>
                </div>

                <div style={{ display:"flex",gap:10,alignItems:"flex-start",background:"#fffbeb",border:"1px solid #fde68a",borderRadius:10,padding:"10px 14px",fontSize:12,color:"#92400e",fontWeight:700 }}>
                  <span>⚠️</span>
                  <span>Horaires autorisés : <strong>10:00 → 15:00</strong> uniquement.</span>
                </div>
              </div>

              <div style={{ padding:"14px 22px",borderTop:"1px solid #f1f5f9",display:"flex",justifyContent:"flex-end",gap:10 }}>
                <button type="button" onClick={()=>setOpenCreate(false)} style={{ border:"1px solid #e5e7eb",background:"white",padding:"10px 16px",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:13 }}>Annuler</button>
                <button type="submit" style={btnPrimary}><Plus size={16}/> Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}