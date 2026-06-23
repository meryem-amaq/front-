import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import { Copy, Printer, RefreshCcw } from "lucide-react";

export default function AdminFablabQr() {

const [qrToken,setQrToken] = useState("")
const [loading,setLoading] = useState(true)
const [msg,setMsg] = useState("")
const [err,setErr] = useState("")
const [copied,setCopied] = useState(false)
const [lastRegeneratedAt,setLastRegeneratedAt] = useState("")
const [isActive,setIsActive] = useState(true)

const baseAppUrl = "http://localhost:5173"

const scanUrl = qrToken
? `${baseAppUrl}/scan/grand-fablab/${qrToken}`
: ""

useEffect(()=>{
loadQr()
},[])

const loadQr = async ()=>{

try{

const res = await api.get("/admin/fablab-qr")

setQrToken(res.data.qr_token || "")
setLastRegeneratedAt(res.data.last_regenerated_at || "")
setIsActive(res.data.is_active)

}catch{

setErr("Erreur chargement QR")

}finally{

setLoading(false)

}

}

const regenerateQr = async ()=>{

try{

const res = await api.post("/admin/fablab-qr/regenerate")

setQrToken(res.data.qr_token)
setLastRegeneratedAt(res.data.last_regenerated_at)
setIsActive(res.data.is_active)

setMsg("QR code régénéré")

}catch{

setErr("Erreur régénération")

}

}

const copyUrl = async ()=>{

try{

await navigator.clipboard.writeText(scanUrl)

setCopied(true)

setTimeout(()=>setCopied(false),1500)

}catch{

setErr("Impossible de copier")

}

}

const printQr = ()=>{

const el = document.getElementById("qr-print")

const win = window.open("")

win.document.write(`
<html>
<body style="font-family:sans-serif;text-align:center;padding:40px">

<h1>Grand Fablab</h1>
<p>Scannez ce QR code pour enregistrer votre présence</p>

${el.innerHTML}

<p style="margin-top:20px">${scanUrl}</p>

</body>
</html>
`)

win.document.close()

win.print()

}

return (

<AdminLayout
title="QR Code Grand Fablab"
subtitle="Gestion du QR code d’accès"
>

<div style={S.container}>

{msg && <div style={S.success}>{msg}</div>}
{err && <div style={S.error}>{err}</div>}

{/* QR */}

<div style={S.qrCard}>

{loading ? (

<div>Chargement...</div>

):(scanUrl && (

<>

<div id="qr-print" style={S.qrBox}>
<QRCode value={scanUrl} size={220}/>
</div>

<div style={S.url}>{scanUrl}</div>

<div style={S.buttons}>

<button onClick={copyUrl} style={S.btn}>
<Copy size={16}/>
{copied ? "Copié" : "Copier URL"}
</button>

<button onClick={printQr} style={S.btn}>
<Printer size={16}/>
Imprimer
</button>

<button onClick={regenerateQr} style={S.primaryBtn}>
<RefreshCcw size={16}/>
Régénérer
</button>

</div>

</>

))

}

</div>

{/* Stats */}

<div style={S.stats}>

<div style={S.stat}>
<div style={S.statTitle}>Statut</div>
<div style={S.statValue}>{isActive ? "Actif" : "Inactif"}</div>
</div>

<div style={S.stat}>
<div style={S.statTitle}>Dernière régénération</div>
<div style={S.statValue}>{lastRegeneratedAt || "—"}</div>
</div>

</div>

</div>

</AdminLayout>

)

}

const S={

container:{
maxWidth:520,
margin:"auto",
display:"flex",
flexDirection:"column",
gap:20
},

qrCard:{
background:"white",
borderRadius:16,
border:"1px solid #e5e7eb",
padding:30,
display:"flex",
flexDirection:"column",
alignItems:"center",
gap:18
},

qrBox:{
padding:18,
borderRadius:14,
border:"1px solid #e5e7eb",
background:"#f8fafc"
},

url:{
fontSize:13,
textAlign:"center",
wordBreak:"break-all",
color:"#475569"
},

buttons:{
display:"flex",
gap:10,
flexWrap:"wrap",
justifyContent:"center"
},

btn:{
border:"1px solid #e5e7eb",
background:"white",
padding:"10px 14px",
borderRadius:10,
fontWeight:600,
display:"flex",
alignItems:"center",
gap:6,
cursor:"pointer"
},

primaryBtn:{
border:"none",
background:"#0054A6",
color:"white",
padding:"10px 16px",
borderRadius:10,
fontWeight:700,
display:"flex",
alignItems:"center",
gap:6,
cursor:"pointer"
},

stats:{
display:"grid",
gridTemplateColumns:"1fr 1fr",
gap:12
},

stat:{
background:"white",
border:"1px solid #e5e7eb",
borderRadius:14,
padding:16
},

statTitle:{
fontSize:12,
color:"#64748b",
fontWeight:700
},

statValue:{
fontSize:16,
fontWeight:800,
marginTop:6
},

success:{
background:"#ecfdf5",
border:"1px solid #bbf7d0",
padding:10,
borderRadius:10
},

error:{
background:"#fff1f2",
border:"1px solid #fecaca",
padding:10,
borderRadius:10
}

}