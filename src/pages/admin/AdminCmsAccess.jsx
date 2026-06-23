import AdminLayout from "./AdminLayout";
import { ExternalLink, ShieldCheck } from "lucide-react";

export default function AdminCmsAccess() {
  const wordpressUrl = "http://localhost/wordpress/wp-admin";

  return (
    <AdminLayout title="" subtitle="">
      <div
        style={{
          maxWidth: 800,
          margin: "0 auto",
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: 20,
          padding: 28,
          boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "#eff6ff",
              display: "grid",
              placeItems: "center",
            }}
          >
            <ShieldCheck size={24} color="#2563eb" />
          </div>

          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: "#0f172a" }}>
              Accès gestion contenu
            </h1>
            <p style={{ margin: "6px 0 0", color: "#64748b", fontWeight: 600 }}>
              L’administrateur ouvre son compte WordPress pour créer et publier du contenu.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 20,
            padding: 18,
            borderRadius: 14,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 800, color: "#334155", marginBottom: 10 }}>
            Actions disponibles dans WordPress
          </div>

          <ul style={{ margin: 0, paddingLeft: 18, color: "#475569", lineHeight: 1.8, fontWeight: 600 }}>
            <li>créer des pages</li>
            <li>modifier textes</li>
            <li>ajouter images</li>
            <li>publier le contenu visible chez l’utilisateur</li>
          </ul>

          <button
            onClick={() => window.open(wordpressUrl, "_blank")}
            style={{
              marginTop: 18,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              border: "none",
              cursor: "pointer",
              background: "#2563eb",
              color: "white",
              padding: "12px 18px",
              borderRadius: 12,
              fontWeight: 800,
              boxShadow: "0 8px 20px rgba(37,99,235,0.25)",
            }}
          >
            <ExternalLink size={18} />
            Ouvrir WordPress Admin
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}