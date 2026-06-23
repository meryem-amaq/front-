import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import AdminLayout from "./AdminLayout";
import {
  Search,
  Clock,
  Weight,
  Image as ImageIcon,
  Layers,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";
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

/* ---------------- CARD ---------------- */

function RealisationCard({ item, onOpen }) {
  const imgSrc = getImgSrc(item.image);

  return (
    <motion.div
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 180, damping: 18 }}
      onClick={() => onOpen(imgSrc)}
      style={{
        background: "white",
        borderRadius: 16,
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        cursor: "pointer",
        boxShadow: "0 2px 6px rgba(15,23,42,0.04)",
      }}
    >
      {/* IMAGE */}
      <div style={{ height: 180, position: "relative" }}>
        <motion.img
          src={imgSrc}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.3 }}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(15,23,42,0.6), transparent)",
          }}
        />

        {/* Badge */}
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 10,
            background: "rgba(255,255,255,0.9)",
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            gap: 5,
            color: "#0f172a",
          }}
        >
          <ImageIcon size={12} /> Réalisation
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ padding: 14 }}>
        <div
          style={{
            fontWeight: 900,
            fontSize: 14,
            color: "#0f172a",
          }}
        >
          {item.user?.first_name} {item.user?.last_name}
        </div>

        {/* Date and Hour */}
        <div
          style={{
            fontSize: 11,
            fontWeight: 900,
            color: "#2563eb",
            marginTop: 4,
          }}
        >
          ⏱ {formatDate(item.created_at)}
        </div>

        <div
          style={{
            display: "flex",
            gap: 14,
            marginTop: 10,
            fontSize: 12,
            fontWeight: 700,
            color: "#64748b",
          }}
        >
          <span style={{ display: "flex", gap: 6 }}>
            <Weight size={14} /> {item.grammage} g
          </span>

          <span style={{ display: "flex", gap: 6 }}>
            <Clock size={14} /> {item.duration} min
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------- MAIN ---------------- */

export default function AdminRealisations() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [cols, setCols] = useState(3);

  useEffect(() => {
    api.get("/admin/realisations").then((res) => {
      setData(res.data || []);
    });
  }, []);

  /* RESPONSIVE */
  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setCols(1);
      else if (window.innerWidth < 1024) setCols(2);
      else setCols(3);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* FILTER */
  const filtered = useMemo(() => {
    return data.filter((d) =>
      `${d.user?.first_name} ${d.user?.last_name}`
        .toLowerCase()
        .includes(q.toLowerCase())
    );
  }, [data, q]);

  /* STATS */
  const stats = useMemo(() => {
    return {
      total: data.length,
      grammage: data.reduce((a, b) => a + (b.grammage || 0), 0),
      duration: data.reduce((a, b) => a + (b.duration || 0), 0),
    };
  }, [data]);

  return (
    <AdminLayout>
      <div style={{ background: "#f8fafc", padding: 20, borderRadius: 16 }}>
        {/* HEADER */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "#0f172a" }}>
            Réalisations
          </h1>
          <p style={{ color: "#64748b" }}>
            Galerie professionnelle des créations
          </p>
        </div>

        {/* STATS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {[
            {
              label: "Total",
              value: stats.total,
              icon: Layers,
              color: "#2563eb",
            },
            {
              label: "Grammage",
              value: stats.grammage + " g",
              icon: Weight,
              color: "#16a34a",
            },
            {
              label: "Durée",
              value: stats.duration + " min",
              icon: Clock,
              color: "#ea580c",
            },
          ].map((s) => {
            const Icon = s.icon;

            return (
              <div
                key={s.label}
                style={{
                  background: "white",
                  borderRadius: 14,
                  padding: 16,
                  border: "1px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: 13, color: "#64748b" }}>
                  {s.label}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: s.color,
                    marginTop: 4,
                  }}
                >
                  {s.value}
                </div>
                <Icon size={16} color={s.color} />
              </div>
            );
          })}
        </div>

        {/* SEARCH */}
        <div
          style={{
            marginBottom: 24,
            background: "white",
            borderRadius: 14,
            padding: "12px 16px",
            border: "1px solid #e2e8f0",
            display: "flex",
            gap: 10,
          }}
        >
          <Search size={16} color="#94a3b8" />
          <input
            placeholder="Rechercher utilisateur..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              width: "100%",
              fontWeight: 600,
            }}
          />
        </div>

        {/* GRID */}
        <motion.div
          layout
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 18,
          }}
        >
          {filtered.map((item) => (
            <RealisationCard
              key={item.id}
              item={item}
              onOpen={setSelectedImage}
            />
          ))}
        </motion.div>
      </div>

      {/* MODAL */}
      <ImageModal
        src={selectedImage}
        onClose={() => setSelectedImage(null)}
      />
    </AdminLayout>
  );
}
