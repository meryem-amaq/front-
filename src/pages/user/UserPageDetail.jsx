import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import UserLayout from "./UserLayout";

export default function UserPageDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost/wordpress/wp-json/wp/v2/pages?slug=${slug}&_embed`)
      .then((res) => res.json())
      .then((data) => {
        setPage(data[0]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  const getFeaturedImage = (page) => {
    return (
      page?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
      "https://via.placeholder.com/900x350?text=Pas+d%27image"
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <UserLayout title="Détail de la page" subtitle="Contenu complet WordPress">
      <button
        onClick={() => navigate("/user/pages")}
        style={{
          marginBottom: 20,
          border: "none",
          background: "#e2e8f0",
          color: "#0f172a",
          padding: "10px 16px",
          borderRadius: 12,
          cursor: "pointer",
          fontWeight: 700,
        }}
      >
        Retour aux pages
      </button>

      {loading && <p>Chargement...</p>}

      {!loading && page && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: 18,
            overflow: "hidden",
            boxShadow: "0 10px 25px rgba(15,23,42,0.05)",
          }}
        >
          <img
            src={getFeaturedImage(page)}
            alt={page.title.rendered}
            style={{
              width: "100%",
              maxHeight: 360,
              objectFit: "cover",
              display: "block",
            }}
          />

          <div style={{ padding: 28 }}>
            <div
              style={{
                fontSize: 14,
                color: "#64748b",
                marginBottom: 12,
                fontWeight: 600,
              }}
            >
              Publié le {formatDate(page.date)}
            </div>

            <h1
              style={{
                marginTop: 0,
                marginBottom: 20,
                fontSize: 32,
                color: "#0f172a",
              }}
              dangerouslySetInnerHTML={{ __html: page.title.rendered }}
            />

            <div
              style={{
                color: "#334155",
                lineHeight: 1.8,
                fontSize: 16,
              }}
              dangerouslySetInnerHTML={{ __html: page.content.rendered }}
            />
          </div>
        </div>
      )}
    </UserLayout>
  );
}