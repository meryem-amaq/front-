import { useNavigate } from "react-router-dom";
import { getUser } from "../auth/auth";

export default function NotAuthorized() {
  const navigate = useNavigate();
  const user = getUser();

  const handleGoBack = () => {
    if (user?.role === "admin") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/user", { replace: true });
    }
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      fontFamily: "system-ui, sans-serif",
      background: "#f8fafc",
      color: "#0f172a",
      padding: 20,
      textAlign: "center"
    }}>
      <h1 style={{ fontSize: "72px", margin: 0, color: "#ef4444" }}>403</h1>
      <h2 style={{ fontSize: "24px", margin: "10px 0" }}>Accès non autorisé</h2>
      <p style={{ color: "#64748b", marginBottom: 24, maxWidth: 400 }}>
        Vous n'avez pas les autorisations nécessaires pour accéder à cette page.
      </p>
      <button
        onClick={handleGoBack}
        style={{
          padding: "12px 24px",
          background: "#0054a6",
          color: "white",
          border: "none",
          borderRadius: 8,
          fontWeight: "bold",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0, 84, 166, 0.2)"
        }}
      >
        Retourner à mon espace
      </button>
    </div>
  );
}
