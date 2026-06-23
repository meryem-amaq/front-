import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserLayout from "./UserLayout";
import { Heart, Bell } from "lucide-react";

export default function UserPages() {
  const [pages, setPages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem("favoritePages") || "[]");
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost/wordpress/wp-json/wp/v2/pages?_embed")
      .then((res) => res.json())
      .then((data) => {
        setPages(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!pages.length) return;

    const savedIds = JSON.parse(localStorage.getItem("knownWordpressPages") || "[]");
    const currentIds = pages.map((p) => p.id);

    const hasNewPage = currentIds.some((id) => !savedIds.includes(id));

    if (savedIds.length > 0 && hasNewPage) {
      setShowNotification(true);
    }

    localStorage.setItem("knownWordpressPages", JSON.stringify(currentIds));
  }, [pages]);

  const getFeaturedImage = (page) => {
    return (
      page?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
      "https://via.placeholder.com/600x300?text=Pas+d%27image"
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const toggleFavorite = (pageId) => {
    const updated = favorites.includes(pageId)
      ? favorites.filter((id) => id !== pageId)
      : [...favorites, pageId];

    setFavorites(updated);
    localStorage.setItem("favoritePages", JSON.stringify(updated));
  };

  const filteredPages = pages.filter((page) =>
    page.title.rendered.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <UserLayout
      title="Pages WordPress"
      subtitle="Consultez les pages publiées par l'administration"
    >
      {showNotification && (
        <div
          style={{
            marginBottom: 20,
            padding: "12px 16px",
            borderRadius: 14,
            background: "#ecfeff",
            border: "1px solid #a5f3fc",
            color: "#155e75",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Bell size={18} />
          Une nouvelle page a été publiée.
        </div>
      )}

      <div style={{ marginBottom: 30 }}>
        <input
          placeholder="Rechercher une page..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "12px 16px",
            width: "100%",
            maxWidth: 400,
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            fontSize: 14,
          }}
        />
      </div>

      {loading && <p>Chargement des pages...</p>}

      {!loading && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
            gap: 24,
          }}
        >
          {filteredPages.map((page) => (
            <div
              key={page.id}
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 20,
                overflow: "hidden",
                boxShadow: "0 10px 30px rgba(15,23,42,0.05)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <img
                src={getFeaturedImage(page)}
                alt={page.title.rendered}
                style={{
                  width: "100%",
                  height: 190,
                  objectFit: "cover",
                  display: "block",
                }}
              />

              <div style={{ padding: 20 }}>
                <div
                  style={{
                    fontSize: 13,
                    color: "#64748b",
                    marginBottom: 8,
                    fontWeight: 600,
                  }}
                >
                  Publié le {formatDate(page.date)}
                </div>

                <h2
                  style={{
                    marginTop: 0,
                    fontSize: 22,
                    color: "#0f172a",
                  }}
                  dangerouslySetInnerHTML={{ __html: page.title.rendered }}
                />

                <div
                  style={{
                    color: "#64748b",
                    marginTop: 10,
                    lineHeight: 1.6,
                  }}
                  dangerouslySetInnerHTML={{ __html: page.excerpt.rendered }}
                />

                <div
                  style={{
                    marginTop: 20,
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                  }}
                >
                  <button
                    onClick={() => navigate(`/user/pages/${page.slug}`)}
                    style={{
                      background: "#2563eb",
                      color: "white",
                      border: "none",
                      padding: "10px 14px",
                      borderRadius: 10,
                      cursor: "pointer",
                      fontWeight: 700,
                    }}
                  >
                    Lire la page
                  </button>

                  <button
                    onClick={() => toggleFavorite(page.id)}
                    style={{
                      background: favorites.includes(page.id) ? "#fee2e2" : "#f8fafc",
                      color: favorites.includes(page.id) ? "#dc2626" : "#334155",
                      border: "1px solid #e2e8f0",
                      padding: "10px 12px",
                      borderRadius: 10,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      fontWeight: 700,
                    }}
                  >
                    <Heart
                      size={16}
                      fill={favorites.includes(page.id) ? "#dc2626" : "none"}
                    />
                    {favorites.includes(page.id) ? "Favori" : "Favori"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </UserLayout>
  );
}