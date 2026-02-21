import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Calendar, CheckCircle2, XCircle, Search, Clock,
  ChevronLeft, ChevronRight, List, CalendarDays,
  Check, X, User,
} from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────────────────
const DAYS_FR   = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
const MONTHS_FR = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const HOURS     = [8,9,10,11,12,13,14,15,16,17];

function getMondayOf(date) {
  const d = new Date(date); const day = d.getDay();
  d.setHours(0,0,0,0); d.setDate(d.getDate() + (day===0?-6:1-day));
  return d;
}
function addDays(date, n) { const d=new Date(date); d.setDate(d.getDate()+n); return d; }
function sameDay(a,b) { const da=new Date(a),db=new Date(b); return da.getFullYear()===db.getFullYear()&&da.getMonth()===db.getMonth()&&da.getDate()===db.getDate(); }
function fmtDate(d) { return new Date(d).toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"}); }
function fmtTime(d) { return new Date(d).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}); }

// ── Status config ──────────────────────────────────────────────────────────
const STATUS = {
  en_attente:{ label:"En attente", bg:"#fff7ed", color:"#d97706", border:"#fed7aa", dot:"#f97316" },
  confirmée: { label:"Confirmée",  bg:"#ecfdf5", color:"#16a34a", border:"#bbf7d0", dot:"#22c55e" },
  refusée:   { label:"Refusée",    bg:"#fff1f2", color:"#dc2626", border:"#fecaca", dot:"#ef4444" },
  annulée:   { label:"Annulée",    bg:"#f8fafc", color:"#64748b", border:"#e2e8f0", dot:"#94a3b8" },
};

function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.annulée;
  return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,background:s.bg,color:s.color,border:`1px solid ${s.border}` }}>
      <span style={{ width:6,height:6,borderRadius:999,background:s.dot,display:"inline-block" }}/>
      {s.label}
    </span>
  );
}

// ── Refus modal ────────────────────────────────────────────────────────────
function RefusModal({ res, onClose, onConfirm }) {
  const [note, setNote] = useState("");
  if (!res) return null;
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.50)",display:"grid",placeItems:"center",zIndex:300,padding:16 }} onMouseDown={onClose}>
      <div style={{ width:"min(480px,100%)",background:"white",borderRadius:18,boxShadow:"0 24px 64px rgba(15,23,42,0.22)",overflow:"hidden" }} onMouseDown={e=>e.stopPropagation()}>
        <div style={{ padding:"18px 22px",borderBottom:"1px solid #f1f5f9",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div style={{ fontWeight:900,fontSize:17,color:"#0f172a" }}>Refuser la réservation</div>
          <button onClick={onClose} style={{ border:"1px solid #e5e7eb",background:"white",borderRadius:8,padding:6,cursor:"pointer",lineHeight:0 }}><X size={15}/></button>
        </div>
        <div style={{ padding:"20px 22px" }}>
          <div style={{ background:"#fff1f2",border:"1px solid #fecaca",borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:13,fontWeight:700,color:"#be123c" }}>
            {res.user?.email} — {res.machine?.name} — {res.start_at?fmtDate(res.start_at):""}
          </div>
          <label style={{ fontSize:12,fontWeight:800,color:"#64748b",display:"block",marginBottom:6,textTransform:"uppercase",letterSpacing:.4 }}>Note (optionnel)</label>
          <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Raison du refus..." rows={3}
            style={{ width:"100%",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 13px",outline:"none",fontFamily:"inherit",fontSize:13,resize:"none",boxSizing:"border-box" }}
            onFocus={e=>(e.target.style.borderColor="#dc2626")} onBlur={e=>(e.target.style.borderColor="#e5e7eb")}/>
        </div>
        <div style={{ padding:"14px 22px",borderTop:"1px solid #f1f5f9",display:"flex",justifyContent:"flex-end",gap:10 }}>
          <button onClick={onClose} style={{ border:"1px solid #e5e7eb",background:"white",padding:"10px 16px",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:13 }}>Annuler</button>
          <button onClick={()=>onConfirm(note)} style={{ border:"none",background:"#dc2626",color:"white",padding:"10px 18px",borderRadius:10,cursor:"pointer",fontWeight:800,fontSize:13,display:"flex",alignItems:"center",gap:7,boxShadow:"0 4px 12px rgba(220,38,38,0.28)" }}>
            <XCircle size={15}/> Confirmer le refus
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function AdminReservations() {
  const [items,       setItems]       = useState([]);
  const [msg,         setMsg]         = useState("");
  const [err,         setErr]         = useState("");
  const [view,        setView]        = useState("list");
  const [q,           setQ]           = useState("");
  const [statusF,     setStatusF]     = useState("");
  const [weekStart,   setWeekStart]   = useState(getMondayOf(new Date()));
  const [refusTarget, setRefusTarget] = useState(null);

  const load = async () => {
    try { const r = await api.get("/admin/reservations"); setItems(r.data||[]); }
    catch(e) { setErr(e?.response?.data?.message||"Erreur chargement"); }
  };
  useEffect(()=>{ load(); },[]);

  const confirmer = async (id) => {
    setMsg(""); setErr("");
    try { await api.patch(`/admin/reservations/${id}/confirmer`); await load(); setMsg("✅ Réservation confirmée"); }
    catch(e) { setErr(e?.response?.data?.message||"Erreur"); }
  };

  const refuser = async (id, note) => {
    setMsg(""); setErr("");
    try { await api.patch(`/admin/reservations/${id}/refuser`,{note}); setRefusTarget(null); await load(); setMsg("❌ Réservation refusée"); }
    catch(e) { setErr(e?.response?.data?.message||"Erreur"); }
  };

  const stats = useMemo(()=>({
    total:      items.length,
    en_attente: items.filter(r=>r.status==="en_attente").length,
    confirmée:  items.filter(r=>r.status==="confirmée").length,
    refusée:    items.filter(r=>r.status==="refusée").length,
  }),[items]);

  const filtered = useMemo(()=>{
    const query=q.trim().toLowerCase();
    return items.filter(r=>{
      const email   =(r.user?.email||"").toLowerCase();
      const machine =(r.machine?.name||"").toLowerCase();
      return (!query||email.includes(query)||machine.includes(query)) && (!statusF||r.status===statusF);
    });
  },[items,q,statusF]);

  const calendarDays = useMemo(()=>DAYS_FR.map((_,i)=>addDays(weekStart,i)),[weekStart]);
  const reservsForDayHour = (day,hour)=>items.filter(r=>r.start_at&&sameDay(r.start_at,day)&&new Date(r.start_at).getHours()===hour);

  const weekLabel=(()=>{const e=addDays(weekStart,6);return `${weekStart.getDate()} ${MONTHS_FR[weekStart.getMonth()].slice(0,3)} — ${e.getDate()} ${MONTHS_FR[e.getMonth()].slice(0,3)} ${e.getFullYear()}`;})();

  // ── Styles ────────────────────────────────────────────────────────────────
  const S = {
    alert:(v)=>({ marginBottom:14,padding:12,borderRadius:12,fontWeight:800,border:v==="ok"?"1px solid #bbf7d0":"1px solid #fecaca",background:v==="ok"?"#ecfdf5":"#fff1f2",color:v==="ok"?"#166534":"#be123c" }),
    grid4:{ display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:14,marginBottom:20 },
    statCard:{ background:"white",borderRadius:14,border:"1px solid #e8eef8",padding:"16px 20px",display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:"0 1px 2px rgba(15,23,42,0.04)" },
    iconBox:(bg)=>({ width:44,height:44,borderRadius:12,background:bg,display:"grid",placeItems:"center" }),
    card:{ background:"white",borderRadius:14,border:"1px solid #e8eef8",padding:18,boxShadow:"0 1px 2px rgba(15,23,42,0.04)" },
    searchWrap:{ display:"flex",alignItems:"center",gap:10,border:"1px solid #e5e7eb",borderRadius:10,padding:"10px 12px",background:"white",flex:1,minWidth:180 },
    inputRaw:{ border:"none",outline:"none",width:"100%",fontWeight:600,color:"#0f172a",background:"transparent",fontSize:13 },
    select:{ border:"1px solid #e5e7eb",borderRadius:10,padding:"10px 12px",fontWeight:700,background:"white",outline:"none",cursor:"pointer",color:"#0f172a" },
    tableWrap:{ overflow:"auto",border:"1px solid #e8eef8",borderRadius:14 },
    table:{ width:"100%",borderCollapse:"collapse",minWidth:960 },
    th:{ textAlign:"left",padding:"12px 14px",fontSize:12,fontWeight:900,color:"#64748b",borderBottom:"1px solid #e8eef8",background:"#f8fafc",whiteSpace:"nowrap" },
    td:{ padding:"13px 14px",borderBottom:"1px solid #f1f5f9",fontWeight:700,color:"#0f172a",whiteSpace:"nowrap",verticalAlign:"middle" },
    btnConfirm:{ border:"1px solid #bbf7d0",background:"#ecfdf5",color:"#16a34a",padding:"7px 12px",borderRadius:9,cursor:"pointer",fontWeight:800,fontSize:12,display:"inline-flex",alignItems:"center",gap:6,transition:"all 100ms" },
    btnRefus:{ border:"1px solid #fecaca",background:"#fff1f2",color:"#dc2626",padding:"7px 12px",borderRadius:9,cursor:"pointer",fontWeight:800,fontSize:12,display:"inline-flex",alignItems:"center",gap:6,transition:"all 100ms" },
    viewToggle:{ display:"flex",gap:4,border:"1px solid #e5e7eb",borderRadius:12,padding:4,background:"white" },
    viewBtn:(a)=>({ border:"none",borderRadius:9,padding:"8px 16px",cursor:"pointer",fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:7,transition:"all 120ms",background:a?"#2563eb":"transparent",color:a?"white":"#64748b" }),
  };

  return (
    <AdminLayout title="Réservations" subtitle="Gestion et validation des réservations machines">
      {msg&&<div style={S.alert("ok")}>{msg}</div>}
      {err&&<div style={S.alert("err")}>{err}</div>}

      {/* Stats */}
      <div style={S.grid4}>
        {[
          { label:"Total",      value:stats.total,      sub:"réservations", bg:"#eff6ff", color:"#2563eb", icon:Calendar     },
          { label:"En attente", value:stats.en_attente, sub:"à valider",    bg:"#fff7ed", color:"#d97706", icon:Clock        },
          { label:"Confirmées", value:stats.confirmée,  sub:"validées",     bg:"#ecfdf5", color:"#16a34a", icon:CheckCircle2 },
          { label:"Refusées",   value:stats.refusée,    sub:"non validées", bg:"#fff1f2", color:"#dc2626", icon:XCircle      },
        ].map(s=>{ const Icon=s.icon; return (
          <div key={s.label} style={S.statCard}>
            <div>
              <div style={{ fontSize:13,color:"#64748b",fontWeight:700 }}>{s.label}</div>
              <div style={{ fontSize:30,fontWeight:900,color:s.color,lineHeight:1,marginTop:4 }}>{s.value}</div>
              <div style={{ fontSize:12,color:"#94a3b8",marginTop:3,fontWeight:600 }}>{s.sub}</div>
            </div>
            <div style={S.iconBox(s.bg)}><Icon size={20} color={s.color}/></div>
          </div>
        );})}
      </div>

      {/* Toggle + Toolbar */}
      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,gap:12,flexWrap:"wrap" }}>
        <div style={S.viewToggle}>
          <button style={S.viewBtn(view==="list")}     onClick={()=>setView("list")}><List size={15}/> Liste</button>
          <button style={S.viewBtn(view==="calendar")} onClick={()=>setView("calendar")}><CalendarDays size={15}/> Calendrier</button>
        </div>

        {view==="list"&&(
          <div style={{ display:"flex",gap:10,flex:1,maxWidth:600,flexWrap:"wrap" }}>
            <div style={S.searchWrap}>
              <Search size={15} color="#94a3b8"/>
              <input style={S.inputRaw} placeholder="Rechercher email, machine..." value={q} onChange={e=>setQ(e.target.value)}/>
            </div>
            <select style={S.select} value={statusF} onChange={e=>setStatusF(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="confirmée">Confirmée</option>
              <option value="refusée">Refusée</option>
              <option value="annulée">Annulée</option>
            </select>
          </div>
        )}

        {view==="calendar"&&(
          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            <button onClick={()=>setWeekStart(addDays(weekStart,-7))} style={{ border:"1px solid #e5e7eb",background:"white",borderRadius:9,padding:"7px 10px",cursor:"pointer",lineHeight:0 }}><ChevronLeft size={16}/></button>
            <span style={{ fontWeight:800,fontSize:13,color:"#0f172a",minWidth:240,textAlign:"center" }}>{weekLabel}</span>
            <button onClick={()=>setWeekStart(addDays(weekStart,7))}  style={{ border:"1px solid #e5e7eb",background:"white",borderRadius:9,padding:"7px 10px",cursor:"pointer",lineHeight:0 }}><ChevronRight size={16}/></button>
            <button onClick={()=>setWeekStart(getMondayOf(new Date()))} style={{ border:"1px solid #2563eb",background:"#eff6ff",color:"#2563eb",borderRadius:9,padding:"7px 14px",cursor:"pointer",fontWeight:800,fontSize:12 }}>Aujourd'hui</button>
          </div>
        )}
      </div>

      {/* ═══════ LISTE ═══════════════════════════════════════════════════════ */}
      {view==="list"&&(
        <div style={S.card}>
          <div style={{ fontWeight:900,fontSize:17,color:"#0f172a",marginBottom:14 }}>
            Liste des réservations
            <span style={{ marginLeft:10,fontSize:13,fontWeight:700,color:"#64748b" }}>({filtered.length} résultat{filtered.length>1?"s":""})</span>
          </div>
          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>#</th>
                  <th style={S.th}>Utilisateur</th>
                  <th style={S.th}>Machine</th>
                  <th style={S.th}>Début</th>
                  <th style={S.th}>Fin</th>
                  <th style={S.th}>Statut</th>
                  <th style={S.th}>Note admin</th>
                  <th style={S.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r=>(
                  <tr key={r.id}
                    onMouseEnter={e=>(e.currentTarget.style.background="#fafbff")}
                    onMouseLeave={e=>(e.currentTarget.style.background="white")}>
                    <td style={{ ...S.td,color:"#94a3b8",fontSize:12 }}>#{r.id}</td>

                    {/* User */}
                    <td style={S.td}>
                      <div style={{ display:"flex",alignItems:"center",gap:9 }}>
                        <div style={{ width:32,height:32,borderRadius:999,background:"#eff6ff",display:"grid",placeItems:"center",flexShrink:0 }}>
                          <User size={14} color="#2563eb"/>
                        </div>
                        <div>
                          <div style={{ fontWeight:800,fontSize:13 }}>{r.user?.first_name} {r.user?.last_name}</div>
                          <div style={{ fontSize:11,color:"#64748b",fontWeight:600 }}>{r.user?.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Machine */}
                    <td style={S.td}>
                      <span style={{ background:"#f1f5f9",borderRadius:8,padding:"4px 10px",fontSize:13,fontWeight:800,color:"#334155" }}>
                        {r.machine?.name||"—"}
                      </span>
                    </td>

                    {/* Dates */}
                    <td style={{ ...S.td,fontSize:12 }}>
                      <div style={{ fontWeight:800 }}>{r.start_at?fmtDate(r.start_at):"—"}</div>
                      <div style={{ color:"#64748b" }}>{r.start_at?fmtTime(r.start_at):""}</div>
                    </td>
                    <td style={{ ...S.td,fontSize:12 }}>
                      <div style={{ fontWeight:800 }}>{r.end_at?fmtDate(r.end_at):"—"}</div>
                      <div style={{ color:"#64748b" }}>{r.end_at?fmtTime(r.end_at):""}</div>
                    </td>

                    {/* Status */}
                    <td style={S.td}><StatusBadge status={r.status}/></td>

                    {/* Note */}
                    <td style={{ ...S.td,fontSize:12,color:"#64748b",maxWidth:150,overflow:"hidden",textOverflow:"ellipsis" }}>
                      {r.review_note||<span style={{ color:"#cbd5e1" }}>—</span>}
                    </td>

                    {/* Actions */}
                    <td style={S.td}>
                      {r.status==="en_attente"
                        ? <div style={{ display:"flex",gap:7 }}>
                            <button style={S.btnConfirm} onClick={()=>confirmer(r.id)}
                              onMouseEnter={e=>(e.currentTarget.style.background="#dcfce7")}
                              onMouseLeave={e=>(e.currentTarget.style.background="#ecfdf5")}
                            ><Check size={13}/> Confirmer</button>
                            <button style={S.btnRefus} onClick={()=>setRefusTarget(r)}
                              onMouseEnter={e=>(e.currentTarget.style.background="#fee2e2")}
                              onMouseLeave={e=>(e.currentTarget.style.background="#fff1f2")}
                            ><X size={13}/> Refuser</button>
                          </div>
                        : <span style={{ fontSize:12,color:"#94a3b8",fontWeight:600 }}>—</span>
                      }
                    </td>
                  </tr>
                ))}
                {filtered.length===0&&(
                  <tr><td colSpan={8} style={{ ...S.td,textAlign:"center",padding:32,color:"#94a3b8" }}>Aucune réservation trouvée.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════ CALENDRIER ══════════════════════════════════════════════════ */}
      {view==="calendar"&&(
        <div style={{ background:"white",borderRadius:14,border:"1px solid #e8eef8",overflow:"auto",boxShadow:"0 1px 2px rgba(15,23,42,0.04)" }}>
          {/* Header jours */}
          <div style={{ display:"grid",gridTemplateColumns:"56px repeat(7,1fr)",borderBottom:"2px solid #e8eef8",position:"sticky",top:0,background:"white",zIndex:10 }}>
            <div style={{ borderRight:"1px solid #eef2ff",background:"#f8fafc" }}/>
            {calendarDays.map((day,i)=>{
              const isToday=sameDay(day,new Date());
              return (
                <div key={i} style={{ padding:"12px 8px",textAlign:"center",borderRight:"1px solid #eef2ff",background:isToday?"#eff6ff":"#f8fafc" }}>
                  <div style={{ fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:.5,marginBottom:4 }}>{DAYS_FR[i]}</div>
                  <div style={{ fontSize:20,fontWeight:900,color:isToday?"#2563eb":"#0f172a",lineHeight:1 }}>{day.getDate()}</div>
                  <div style={{ fontSize:11,color:"#94a3b8",fontWeight:600,marginTop:2 }}>{MONTHS_FR[day.getMonth()].slice(0,3)}</div>
                  {isToday&&<div style={{ width:6,height:6,borderRadius:999,background:"#2563eb",margin:"4px auto 0" }}/>}
                </div>
              );
            })}
          </div>

          {/* Grille horaire */}
          <div style={{ minWidth:760 }}>
            {HOURS.map(hour=>(
              <div key={hour} style={{ display:"grid",gridTemplateColumns:"56px repeat(7,1fr)",borderBottom:"1px solid #f1f5f9",minHeight:68 }}>
                <div style={{ padding:"8px 6px",fontSize:11,color:"#94a3b8",fontWeight:700,borderRight:"1px solid #eef2ff",textAlign:"right",paddingRight:10 }}>{hour}h</div>
                {calendarDays.map((day,di)=>{
                  const isToday=sameDay(day,new Date());
                  const reservs=reservsForDayHour(day,hour);
                  return (
                    <div key={di} style={{ borderRight:"1px solid #eef2ff",padding:3,background:isToday?"#fafcff":"white",minHeight:68 }}>
                      {reservs.map(r=>{
                        const sc=STATUS[r.status]||STATUS.annulée;
                        return (
                          <div key={r.id} style={{ background:sc.bg,border:`1px solid ${sc.border}`,borderLeft:`3px solid ${sc.color}`,borderRadius:7,padding:"4px 7px",marginBottom:2,cursor:"default" }}>
                            <div style={{ fontSize:11,fontWeight:900,color:sc.color,lineHeight:1.3 }}>{r.machine?.name||"Machine"}</div>
                            <div style={{ fontSize:10,color:"#64748b",fontWeight:700 }}>{fmtTime(r.start_at)} → {r.end_at?fmtTime(r.end_at):""}</div>
                            <div style={{ fontSize:10,color:"#94a3b8",fontWeight:600 }}>{r.user?.first_name||r.user?.email||"—"}</div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Légende */}
          <div style={{ padding:"12px 16px",borderTop:"1px solid #f1f5f9",display:"flex",gap:16,flexWrap:"wrap",alignItems:"center" }}>
            <span style={{ fontSize:12,fontWeight:700,color:"#64748b" }}>Légende :</span>
            {Object.entries(STATUS).map(([k,v])=>(
              <span key={k} style={{ display:"flex",alignItems:"center",gap:6,fontSize:12,fontWeight:700,color:v.color }}>
                <span style={{ width:10,height:10,borderRadius:3,background:v.color,display:"inline-block" }}/>
                {v.label}
              </span>
            ))}
          </div>
        </div>
      )}

      <RefusModal res={refusTarget} onClose={()=>setRefusTarget(null)} onConfirm={(note)=>refuser(refusTarget.id,note)}/>
    </AdminLayout>
  );
}