import { useEffect, useState } from "react";
import api from "../../api/axios";
import UserLayout from "./UserLayout";
import {
  Upload,
  Image as ImageIcon,
  Weight,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ---------------- TOAST ---------------- */

function Toast({ toast, onClose }) {
  return (
    <AnimatePresence>
      {toast.open && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.25 }}
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            background: "white",
            borderRadius: 14,
            padding: "14px 16px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
            border: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            gap: 10,
            zIndex: 999,
            minWidth: 260,
          }}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 size={18} color="#16a34a" />
          ) : (
            <AlertCircle size={18} color="#dc2626" />
          )}

          <span style={{ fontWeight: 700 }}>{toast.text}</span>

          <button
            onClick={onClose}
            style={{
              marginLeft: "auto",
              border: "none",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- IMAGE MODAL ---------------- */
function ImageModal({ src, onClose }) {
  return (
    <AnimatePresence>
      {src && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.85)",
            display: "grid",
            placeItems: "center",
            zIndex: 999,
          }}
        >
          <motion.img
            src={src}
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.85 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "90%",
              maxHeight: "90vh",
              borderRadius: 20,
              boxShadow: "0 30px 100px rgba(0,0,0,0.5)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- HELPER ---------------- */
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getImgSrc = (img) => {
  if (!img) return "";
  
  let cleanPath = img;
  
  let backendOrigin = "http://127.0.0.1:8000";
  try {
    const apiBase = api?.defaults?.baseURL;
    if (apiBase) {
      backendOrigin = new URL(apiBase).origin;
    }
  } catch (e) {
    console.error(e);
  }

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
  
  return `${backendOrigin}/storage/${cleanPath}`;
};

/* ---------------- MAIN ---------------- */

export default function UserRealisations() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [grammage, setGrammage] = useState("");
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [zoomedImg, setZoomedImg] = useState(null);

  const fetchHistory = async () => {
    try {
      const res = await api.get("/my-realisations");
      setHistory(res.data || []);
    } catch (e) {
      console.error("Erreur historique:", e);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const [toast, setToast] = useState({
    open: false,
    text: "",
    type: "ok",
  });

  const showToast = (text, type = "ok") => {
    setToast({ open: true, text, type });

    setTimeout(() => {
      setToast({ open: false, text: "", type: "ok" });
    }, 3000);
  };

  /* -------- IMAGE -------- */

  const handleImage = (file) => {
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  /* -------- SUBMIT -------- */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) return showToast("Choisir une image", "err");

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("image", image);
      formData.append("grammage", grammage);
      formData.append("duration", duration);

      await api.post("/realisations", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showToast("Réalisation envoyée ✅", "ok");
      fetchHistory();

      setImage(null);
      setPreview(null);
      setGrammage("");
      setDuration("");
    } catch (err) {
      console.error(err);
      showToast("Erreur lors de l'envoi ❌", "err");
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserLayout
      title="Nouvelle Réalisation"
      subtitle="Ajoute ton projet avec image, durée et grammage"
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, maxWidth: 1200, margin: "0 auto", padding: "0 10px" }}>
        
        {/* Left Column: Form */}
        <div>
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "white",
              borderRadius: 20,
              padding: 24,
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 30px rgba(15,23,42,0.05)",
              display: "grid",
              gap: 18,
            }}
          >
            {/* IMAGE */}
            <div>
              <label style={label}>Image</label>

              <div
                style={uploadBox}
                onClick={() => document.getElementById("fileInput").click()}
              >
                {preview ? (
                  <img src={preview} style={previewImg} />
                ) : (
                  <div style={{ color: "#64748b" }}>
                    <Upload size={28} />
                    <div style={{ marginTop: 8, fontWeight: 700 }}>
                      Cliquer pour ajouter une image
                    </div>
                  </div>
                )}
              </div>

              <input
                id="fileInput"
                type="file"
                hidden
                onChange={(e) => handleImage(e.target.files[0])}
              />
            </div>

            {/* GRAMMAGE */}
            <div>
              <label style={label}>Grammage</label>
              <div style={inputWrap}>
                <Weight size={16} />
                <input
                  type="number"
                  value={grammage}
                  onChange={(e) => setGrammage(e.target.value)}
                  style={input}
                  placeholder="Ex: 120g"
                />
              </div>
            </div>

            {/* DURATION */}
            <div>
              <label style={label}>Durée</label>
              <div style={inputWrap}>
                <Clock size={16} />
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  style={input}
                  placeholder="Ex: 45 min"
                />
              </div>
            </div>

            {/* BUTTON */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              disabled={loading}
              style={submitBtn}
            >
              <ImageIcon size={16} />
              {loading ? "Envoi..." : "Publier"}
            </motion.button>
          </motion.form>
        </div>

        {/* Right Column: History */}
        <div style={{ background: "white", borderRadius: 24, padding: 24, border: "1px solid #e2e8f0", boxShadow: "0 10px 30px rgba(15,23,42,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 950, color: "#0f172a", letterSpacing: "-0.5px" }}>Mon Historique de Réalisations</h3>
            <span style={{ background: "#eff6ff", color: "#2563eb", padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 900 }}>
              {history.length} Projet{history.length > 1 ? "s" : ""}
            </span>
          </div>
          
          {history.length === 0 ? (
            <div style={{ color: "#64748b", fontWeight: 700, fontSize: 13, textAlign: "center", padding: "60px 0" }}>
              Aucune réalisation enregistrée pour le moment.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, maxHeight: 520, overflowY: "auto", paddingRight: 4 }}>
              {history.map((item) => {
                const imgSrc = getImgSrc(item.image);
                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -4 }}
                    style={{
                      background: "#f8fafc",
                      borderRadius: 16,
                      border: "1px solid #e2e8f0",
                      overflow: "hidden",
                      boxShadow: "0 2px 4px rgba(15,23,42,0.02)",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer"
                    }}
                    onClick={() => setZoomedImg(imgSrc)}
                  >
                    {/* Thumbnail Image */}
                    <div style={{ height: 110, position: "relative", overflow: "hidden" }}>
                      <img
                        src={imgSrc}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <div style={{ position: "absolute", bottom: 6, left: 6, background: "rgba(15,23,42,0.75)", backdropFilter: "blur(2px)", padding: "2px 8px", borderRadius: 999, fontSize: 9, fontWeight: 900, color: "white" }}>
                        Proj #{item.id}
                      </div>
                    </div>
                    
                    {/* Specs */}
                    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 6, flexGrow: 1 }}>
                      <div style={{ display: "flex", gap: 8, fontSize: 11, fontWeight: 800, color: "#475569" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Weight size={11} /> {item.grammage}g</span>
                        <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Clock size={11} /> {item.duration}m</span>
                      </div>
                      
                      <div style={{ fontSize: 10, fontWeight: 900, color: "#2563eb", marginTop: "auto", borderTop: "1px dashed #e2e8f0", paddingTop: 6 }}>
                        Le {formatDate(item.created_at)}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* ZOOM MODAL */}
      <ImageModal
        src={zoomedImg}
        onClose={() => setZoomedImg(null)}
      />

      {/* TOAST */}
      <Toast
        toast={toast}
        onClose={() => setToast({ open: false })}
      />
    </UserLayout>
  );
}

/* ---------------- STYLES ---------------- */

const label = {
  fontSize: 12,
  fontWeight: 900,
  color: "#64748b",
  marginBottom: 6,
};

const uploadBox = {
  border: "2px dashed #cbd5f5",
  borderRadius: 16,
  padding: 20,
  textAlign: "center",
  cursor: "pointer",
  background: "#f8fafc",
};

const previewImg = {
  width: "100%",
  maxHeight: 240,
  objectFit: "cover",
  borderRadius: 12,
};

const inputWrap = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  border: "1.5px solid #e2e8f0",
  borderRadius: 12,
  padding: "10px 12px",
};

const input = {
  border: "none",
  outline: "none",
  width: "100%",
  fontWeight: 700,
};

const submitBtn = {
  border: "none",
  background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
  color: "white",
  padding: "14px",
  borderRadius: 14,
  fontWeight: 900,
  cursor: "pointer",
  display: "flex",
  justifyContent: "center",
  gap: 8,
  boxShadow: "0 10px 25px rgba(37,99,235,0.25)",
};