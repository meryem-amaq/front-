import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Cpu, CheckCircle2, Plus, Search,
  Trash2, X, Wrench, Printer, Monitor, Zap,
  AlertTriangle, Edit2, ChevronDown,
} from "lucide-react";

function StatusBadge({ isActive }) {
  if (isActive) return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,background:"#ecfdf5",color:"#16a34a",border:"1px solid #bbf7d0" }}>
      <CheckCircle2 size={12}/> Disponible
    </span>
  );
  return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:999,fontSize:12,fontWeight:800,background:"#fff7ed",color:"#ea580c",border:"1px solid #fed7aa" }}>
      <AlertTriangle size={12}/> En maintenance
    </span>
  );
}

function MachineIcon({ name, color }) {
  const n=(name||"").toLowerCase();
  if(n.includes("imprimante")||n.includes("prusa")||n.includes("ultimaker")||n.includes("3d")) return <Printer size={20} color={color}/>;
  if(n.includes("laser")||n.includes("trotec")||n.includes("epilog")) return <Zap size={20} color={color}/>;
  if(n.includes("cnc")||n.includes("shapeoko")) return <Cpu size={20} color={color}/>;
  if(n.includes("soudure")||n.includes("électronique")) return <Wrench size={20} color={color}/>;
  return <Monitor size={20} color={color}/>;
}

function MachineCard({ machine, onRemove, onEdit }) {
  const isActive=!!machine.is_active;
  const [hover,setHover]=useState(false);
  const iconColor=isActive?"#2563eb":"#94a3b8";
  const iconBg=isActive?"#eff6ff":"#f1f5f9";
  return (
    <div style={{ background:"white",borderRadius:16,border:hover?"1px solid #bfdbfe":"1px solid #e8eef8",boxShadow:hover?"0 8px 32px rgba(37,99,235,0.10)":"0 1px 4px rgba(15,23,42,0.05)",display:"flex",flexDirection:"column",overflow:"hidden",transition:"all 150ms" }}
      onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
    >
      <div style={{ padding:"18px 18px 12px" }}>
        <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10,marginBottom:12 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:36,height:36,borderRadius:10,background:iconBg,display:"grid",placeItems:"center",flexShrink:0 }}>
              <MachineIcon name={machine.name} color={iconColor}/>
            </div>
            <div>
              {/* ── ID ajouté ici ── */}
              <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:2 }}>
                <span style={{ fontSize:11,fontWeight:900,color:"#94a3b8",background:"#f1f5f9",border:"1px solid #e2e8f0",borderRadius:5,padding:"1px 6px",fontVariantNumeric:"tabular-nums" }}>
                  {machine.id}
                </span>
              </div>
              <div style={{ fontWeight:900,fontSize:15,color:"#0f172a",lineHeight:1.2 }}>{machine.name}</div>
              <div style={{ fontSize:12,color:"#94a3b8",fontWeight:600,marginTop:2 }}>{machine.category||"Machine"}</div>
            </div>
          </div>
          <StatusBadge isActive={isActive}/>
        </div>
        <p style={{ fontSize:13,color:"#475569",lineHeight:1.65,fontWeight:500,margin:0,minHeight:42 }}>
          {machine.description||"Aucune description disponible."}
        </p>
        {Array.isArray(machine.specs)&&machine.specs.length>0&&(
          <div style={{ marginTop:14,display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 16px",borderTop:"1px solid #f1f5f9",paddingTop:12 }}>
            {machine.specs.map((s,i)=>(
              <div key={i} style={{ fontSize:12,color:"#64748b" }}>
                <span style={{ fontWeight:600 }}>{s.key}: </span>
                <strong style={{ color:"#0f172a" }}>{s.value}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ marginTop:"auto",borderTop:"1px solid #f1f5f9",padding:"10px 14px",display:"flex",gap:8 }}>
        <button onClick={()=>onEdit(machine)}
          style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:6,padding:"9px 0",border:"1px solid #e5e7eb",borderRadius:10,background:"white",cursor:"pointer",fontWeight:700,fontSize:13,color:"#374151",transition:"all 100ms" }}
          onMouseEnter={(e)=>{ e.currentTarget.style.background="#eff6ff"; e.currentTarget.style.borderColor="#2563eb"; e.currentTarget.style.color="#2563eb"; }}
          onMouseLeave={(e)=>{ e.currentTarget.style.background="white"; e.currentTarget.style.borderColor="#e5e7eb"; e.currentTarget.style.color="#374151"; }}
        ><Edit2 size={14}/> Modifier</button>
        <button onClick={()=>{ if(window.confirm(`Supprimer "${machine.name}" ?`)) onRemove(machine.id); }}
          style={{ width:38,height:38,display:"grid",placeItems:"center",border:"1px solid #fecaca",borderRadius:10,background:"white",cursor:"pointer",color:"#dc2626",transition:"all 100ms",flexShrink:0 }}
          onMouseEnter={(e)=>(e.currentTarget.style.background="#fff1f2")}
          onMouseLeave={(e)=>(e.currentTarget.style.background="white")}
        ><Trash2 size={15}/></button>
      </div>
    </div>
  );
}

const CATEGORIES=["Impression 3D","Découpe laser","CNC","Électronique","Autre"];

function EditModal({ machine, onClose, onSave }) {
  const [form,setForm]=useState({
    name: machine.name||"",
    category: machine.category||"",
    is_active: !!machine.is_active,
    description: machine.description||"",
    specs: Array.isArray(machine.specs)?machine.specs:[],
    rules: Array.isArray(machine.rules)?machine.rules:[],
  });

  const addSpec=()=>setForm(f=>({...f,specs:[...f.specs,{key:"",value:""}]}));
  const addRule=()=>setForm(f=>({...f,rules:[...f.rules,""]}));
  const rmSpec=(i)=>setForm(f=>({...f,specs:f.specs.filter((_,x)=>x!==i)}));
  const rmRule=(i)=>setForm(f=>({...f,rules:f.rules.filter((_,x)=>x!==i)}));
  const setSpec=(i,k,v)=>setForm(f=>{ const s=[...f.specs]; s[i]={...s[i],[k]:v}; return {...f,specs:s}; });
  const setRule=(i,v)=>setForm(f=>{ const r=[...f.rules]; r[i]=v; return {...f,rules:r}; });

  const inp={ border:"1.5px solid #e5e7eb",borderRadius:9,padding:"9px 12px",outline:"none",fontWeight:600,fontSize:13,width:"100%",boxSizing:"border-box",fontFamily:"inherit",transition:"border-color 120ms" };
  const fo=(e)=>(e.target.style.borderColor="#2563eb");
  const bl=(e)=>(e.target.style.borderColor="#e5e7eb");
  const lbl={ fontSize:13,fontWeight:800,color:"#0f172a",display:"block",marginBottom:6 };

  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.55)",display:"grid",placeItems:"center",zIndex:300,padding:16 }} onMouseDown={onClose}>
      <div style={{ width:"min(600px,100%)",background:"white",borderRadius:20,boxShadow:"0 32px 80px rgba(15,23,42,0.28)",overflow:"hidden",maxHeight:"92vh",display:"flex",flexDirection:"column" }} onMouseDown={(e)=>e.stopPropagation()}>

        <div style={{ padding:"22px 24px 16px",borderBottom:"1px solid #f1f5f9",flexShrink:0 }}>
          <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between" }}>
            <div>
              <div style={{ fontSize:21,fontWeight:900,color:"#0f172a" }}>Modifier la machine</div>
              {/* ── ID dans le header du modal ── */}
              <div style={{ fontSize:13,color:"#64748b",marginTop:3,display:"flex",alignItems:"center",gap:6 }}>
                <span style={{ fontSize:11,fontWeight:900,color:"#94a3b8",background:"#f1f5f9",border:"1px solid #e2e8f0",borderRadius:5,padding:"1px 6px" }}>#{machine.id}</span>
                {machine.name}
              </div>
            </div>
            <button onClick={onClose} style={{ border:"none",background:"none",cursor:"pointer",color:"#64748b",padding:4,lineHeight:0 }}><X size={20}/></button>
          </div>
        </div>

        <div style={{ padding:"20px 24px",overflowY:"auto",flex:1,display:"grid",gap:20 }}>

          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:14 }}>
            <div>
              <label style={lbl}>Nom <span style={{ color:"#dc2626" }}>*</span></label>
              <input style={inp} value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} placeholder="Nom de la machine" required onFocus={fo} onBlur={bl}/>
            </div>
            <div>
              <label style={lbl}>Type</label>
              <div style={{ position:"relative" }}>
                <select style={{ ...inp,appearance:"none",cursor:"pointer",paddingRight:32 }} value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} onFocus={fo} onBlur={bl}>
                  <option value="">Sélectionner...</option>
                  {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} style={{ position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94a3b8" }}/>
              </div>
            </div>
          </div>

          <div>
            <label style={lbl}>Statut</label>
            <div style={{ position:"relative" }}>
              <select style={{ ...inp,appearance:"none",cursor:"pointer",paddingRight:32,background:form.is_active?"#f0fdf4":"#fff7ed",color:form.is_active?"#16a34a":"#ea580c",borderColor:form.is_active?"#bbf7d0":"#fed7aa",fontWeight:700 }}
                value={form.is_active?"active":"inactive"} onChange={(e)=>setForm({...form,is_active:e.target.value==="active"})}>
                <option value="active">✅ Disponible</option>
                <option value="inactive">⚠️ En maintenance</option>
              </select>
              <ChevronDown size={14} style={{ position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94a3b8" }}/>
            </div>
          </div>

          <div>
            <label style={lbl}>Description</label>
            <textarea style={{ ...inp,minHeight:80,resize:"vertical" }} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} placeholder="Description de la machine..." onFocus={fo} onBlur={bl}/>
          </div>

          <div>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10 }}>
              <label style={{ fontSize:13,fontWeight:800,color:"#0f172a" }}>Spécifications</label>
              <button type="button" onClick={addSpec} style={{ display:"flex",alignItems:"center",gap:5,border:"1px solid #bfdbfe",background:"#eff6ff",color:"#2563eb",padding:"5px 12px",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:12 }}>
                <Plus size={12}/> Ajouter
              </button>
            </div>
            {form.specs.length===0&&<div style={{ fontSize:12,color:"#94a3b8",fontStyle:"italic" }}>Aucune spécification.</div>}
            {form.specs.map((s,i)=>(
              <div key={i} style={{ display:"grid",gridTemplateColumns:"1fr 1fr 28px",gap:8,marginBottom:8 }}>
                <input style={inp} value={s.key}   onChange={(e)=>setSpec(i,"key",e.target.value)}   placeholder="Volume d'impression" onFocus={fo} onBlur={bl}/>
                <input style={inp} value={s.value} onChange={(e)=>setSpec(i,"value",e.target.value)} placeholder="250 × 210 × 210 mm"  onFocus={fo} onBlur={bl}/>
                <button type="button" onClick={()=>rmSpec(i)} style={{ border:"none",background:"none",cursor:"pointer",color:"#94a3b8",display:"grid",placeItems:"center" }}><X size={15}/></button>
              </div>
            ))}
          </div>

          <div>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10 }}>
              <label style={{ fontSize:13,fontWeight:800,color:"#0f172a" }}>Règles d'utilisation</label>
              <button type="button" onClick={addRule} style={{ display:"flex",alignItems:"center",gap:5,border:"1px solid #bfdbfe",background:"#eff6ff",color:"#2563eb",padding:"5px 12px",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:12 }}>
                <Plus size={12}/> Ajouter
              </button>
            </div>
            {form.rules.length===0&&<div style={{ fontSize:12,color:"#94a3b8",fontStyle:"italic" }}>Aucune règle.</div>}
            {form.rules.map((r,i)=>(
              <div key={i} style={{ display:"grid",gridTemplateColumns:"1fr 28px",gap:8,marginBottom:8 }}>
                <input style={inp} value={r} onChange={(e)=>setRule(i,e.target.value)} placeholder="Ex: Port de lunettes obligatoire" onFocus={fo} onBlur={bl}/>
                <button type="button" onClick={()=>rmRule(i)} style={{ border:"none",background:"none",cursor:"pointer",color:"#94a3b8",display:"grid",placeItems:"center" }}><X size={15}/></button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding:"14px 24px",borderTop:"1px solid #f1f5f9",display:"flex",justifyContent:"flex-end",gap:10,flexShrink:0 }}>
          <button onClick={onClose} style={{ border:"1px solid #e5e7eb",background:"white",padding:"10px 18px",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:13 }}>Annuler</button>
          <button onClick={()=>onSave(form)} style={{ border:"none",background:"#2563eb",color:"white",padding:"10px 22px",borderRadius:10,cursor:"pointer",fontWeight:800,fontSize:13,boxShadow:"0 4px 12px rgba(37,99,235,0.25)" }}>
            Enregistrer les modifications
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminMachines() {
  const [machines,setMachines]=useState([]);
  const [msg,setMsg]=useState("");
  const [err,setErr]=useState("");
  const [openCreate,setOpenCreate]=useState(false);
  const [editMachine,setEditMachine]=useState(null);
  const [q,setQ]=useState("");
  const [statusFilter,setStatusFilter]=useState("");
  const [form,setForm]=useState({name:"",description:"",category:"",is_active:true});

  const load=async()=>{ const r=await api.get("/admin/machines"); setMachines(r.data||[]); };
  useEffect(()=>{ load().catch(e=>setErr(e?.response?.data?.message||"Erreur")); },[]);

  const create=async(e)=>{ e.preventDefault(); setMsg(""); setErr(""); try{ await api.post("/admin/machines",form); setForm({name:"",description:"",category:"",is_active:true}); await load(); setMsg("Machine ajoutée"); setOpenCreate(false); }catch(e2){ setErr(e2?.response?.data?.message||"Erreur création"); }};
  const saveEdit=async(fd)=>{ setMsg(""); setErr(""); try{ await api.put(`/admin/machines/${editMachine.id}`,fd); await load(); setMsg("Machine modifiée"); setEditMachine(null); }catch(e){ setErr(e?.response?.data?.message||"Erreur modification"); }};
  const remove=async(id)=>{ setMsg(""); setErr(""); try{ await api.delete(`/admin/machines/${id}`); await load(); setMsg("Machine supprimée"); }catch(e){ setErr(e?.response?.data?.message||"Erreur"); }};

  const stats=useMemo(()=>{ const t=machines.length,a=machines.filter(m=>!!m.is_active).length; return{total:t,active:a,inactive:t-a}; },[machines]);
  const filtered=useMemo(()=>{ const q2=q.trim().toLowerCase(); return machines.filter(m=>{ const mQ=!q2||(m.name||"").toLowerCase().includes(q2)||(m.description||"").toLowerCase().includes(q2); const mS=!statusFilter||(statusFilter==="active"&&!!m.is_active)||(statusFilter==="inactive"&&!m.is_active); return mQ&&mS; }); },[machines,q,statusFilter]);

  const btnPrimary={ border:"none",background:"#2563eb",color:"white",padding:"10px 18px",borderRadius:12,cursor:"pointer",fontWeight:800,display:"inline-flex",alignItems:"center",gap:8,fontSize:14,boxShadow:"0 8px 20px rgba(37,99,235,0.22)" };
  const alertS=(v)=>({ marginBottom:14,padding:12,borderRadius:12,fontWeight:800,border:v==="ok"?"1px solid #bbf7d0":"1px solid #fecaca",background:v==="ok"?"#ecfdf5":"#fff1f2",color:v==="ok"?"#166534":"#be123c" });
  const inp2={ border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 13px",outline:"none",fontWeight:600,fontSize:14,transition:"border-color 120ms" };

  return (
    <AdminLayout title="" subtitle="">
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:32,fontWeight:900,color:"#0f172a",margin:0 }}>Fiches Machines</h1>
          <p style={{ margin:"6px 0 0",color:"#64748b",fontWeight:600 }}>Administration — Gestion complète des machines</p>
        </div>
        <button style={btnPrimary} onClick={()=>setOpenCreate(true)}><Plus size={16}/> Ajouter une machine</button>
      </div>

      {msg&&<div style={alertS("ok")}>{msg}</div>}
      {err&&<div style={alertS("err")}>{err}</div>}

      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20 }}>
        {[{label:"Total machines",value:stats.total,color:"#2563eb",bg:"#eff6ff",icon:Cpu},{label:"Disponibles",value:stats.active,color:"#16a34a",bg:"#ecfdf5",icon:CheckCircle2},{label:"En maintenance",value:stats.inactive,color:"#ea580c",bg:"#fff7ed",icon:AlertTriangle}].map(s=>{ const Icon=s.icon; return(
          <div key={s.label} style={{ background:"white",borderRadius:14,border:"1px solid #e8eef8",padding:"16px 20px",display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:"0 1px 2px rgba(15,23,42,0.04)" }}>
            <div><div style={{ fontSize:13,color:"#64748b",fontWeight:700 }}>{s.label}</div><div style={{ fontSize:30,fontWeight:900,color:s.color,lineHeight:1,marginTop:4 }}>{s.value}</div></div>
            <div style={{ width:44,height:44,borderRadius:12,background:s.bg,display:"grid",placeItems:"center" }}><Icon size={20} color={s.color}/></div>
          </div>
        );})}
      </div>

      <div style={{ display:"flex",gap:12,alignItems:"center",marginBottom:20 }}>
        <div style={{ flex:1,display:"flex",alignItems:"center",gap:10,border:"1px solid #e5e7eb",borderRadius:12,padding:"10px 14px",background:"white" }}>
          <Search size={16} color="#94a3b8"/>
          <input style={{ border:"none",outline:"none",width:"100%",fontWeight:600,fontSize:14 }} placeholder="Rechercher une machine..." value={q} onChange={(e)=>setQ(e.target.value)}/>
        </div>
        <select style={{ border:"1px solid #e5e7eb",borderRadius:12,padding:"10px 14px",fontWeight:700,background:"white",fontSize:14 }} value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)}>
          <option value="">Toutes les machines</option>
          <option value="active">Disponibles</option>
          <option value="inactive">En maintenance</option>
        </select>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16 }}>
        {filtered.map(m=><MachineCard key={m.id} machine={m} onRemove={remove} onEdit={setEditMachine}/>)}
        {filtered.length===0&&<div style={{ gridColumn:"1/-1",textAlign:"center",padding:48,color:"#94a3b8",fontWeight:700 }}>Aucune machine trouvée.</div>}
      </div>

      {editMachine&&<EditModal machine={editMachine} onClose={()=>setEditMachine(null)} onSave={saveEdit}/>}

      {openCreate&&(
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.50)",display:"grid",placeItems:"center",zIndex:200,padding:16 }} onMouseDown={()=>setOpenCreate(false)}>
          <div style={{ width:"min(500px,100%)",background:"white",borderRadius:18,boxShadow:"0 24px 64px rgba(15,23,42,0.22)",overflow:"hidden" }} onMouseDown={(e)=>e.stopPropagation()}>
            <div style={{ padding:"18px 20px",borderBottom:"1px solid #f1f5f9",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <div style={{ fontWeight:900,fontSize:18,color:"#0f172a" }}>Nouvelle machine</div>
              <button style={{ border:"1px solid #e5e7eb",background:"white",padding:6,borderRadius:8,cursor:"pointer",lineHeight:0 }} onClick={()=>setOpenCreate(false)}><X size={16}/></button>
            </div>
            <form onSubmit={create}>
              <div style={{ padding:"20px",display:"grid",gap:14 }}>
                {[["Nom de la machine","name","text","Ex: Prusa i3 MK3S+"],["Description","description","textarea","Description courte..."]].map(([lbl,key,type,ph])=>(
                  <div key={key} style={{ display:"grid",gap:6 }}>
                    <label style={{ fontSize:12,fontWeight:800,color:"#64748b",textTransform:"uppercase",letterSpacing:0.4 }}>{lbl}</label>
                    {type==="textarea"
                      ? <textarea style={{ ...inp2,minHeight:80,resize:"vertical",fontFamily:"inherit" }} value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})} placeholder={ph} onFocus={(e)=>(e.target.style.borderColor="#2563eb")} onBlur={(e)=>(e.target.style.borderColor="#e5e7eb")}/>
                      : <input style={inp2} value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})} placeholder={ph} required={key==="name"} onFocus={(e)=>(e.target.style.borderColor="#2563eb")} onBlur={(e)=>(e.target.style.borderColor="#e5e7eb")}/>
                    }
                  </div>
                ))}
                <div style={{ display:"grid",gap:6 }}>
                  <label style={{ fontSize:12,fontWeight:800,color:"#64748b",textTransform:"uppercase",letterSpacing:0.4 }}>Catégorie</label>
                  <select style={{ ...inp2,cursor:"pointer",background:"white" }} value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})}>
                    <option value="">Sélectionner...</option>
                    {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",background:"#f8fafc",borderRadius:12,padding:"12px 16px",border:"1px solid #e8eef8" }}>
                  <div><div style={{ fontWeight:800,color:"#0f172a",fontSize:14 }}>Machine disponible</div><div style={{ fontSize:12,color:"#64748b",marginTop:2 }}>Inactive = En maintenance</div></div>
                  <div onClick={()=>setForm({...form,is_active:!form.is_active})} style={{ width:44,height:24,borderRadius:999,cursor:"pointer",background:form.is_active?"#2563eb":"#e2e8f0",position:"relative",transition:"background 200ms" }}>
                    <div style={{ position:"absolute",top:3,left:form.is_active?23:3,width:18,height:18,borderRadius:999,background:"white",boxShadow:"0 1px 3px rgba(0,0,0,0.2)",transition:"left 200ms" }}/>
                  </div>
                </div>
              </div>
              <div style={{ padding:"14px 20px",borderTop:"1px solid #f1f5f9",display:"flex",justifyContent:"flex-end",gap:10 }}>
                <button type="button" style={{ border:"1px solid #e5e7eb",background:"white",padding:"10px 16px",borderRadius:10,cursor:"pointer",fontWeight:700 }} onClick={()=>setOpenCreate(false)}>Annuler</button>
                <button type="submit" style={btnPrimary}><Plus size={16}/> Créer la machine</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}