import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import api from "../api/axios";

export default function ScanGrandFablab() {
  const [msg, setMsg] = useState("Enregistrement en cours...");
  const [err, setErr] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useParams();

  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const fromRegisteredFlow = query.get("registered") === "1";

  useEffect(() => {
    let cancelled = false;

    const submit = async () => {
      const authToken = localStorage.getItem("token");

      if (!token) {
        setMsg("");
        setErr("QR code invalide");
        return;
      }

      if (!authToken) {
        const redirect = encodeURIComponent(`/scan/grand-fablab/${token}?registered=1`);
        navigate(`/?redirect=${redirect}&fromScan=1`, { replace: true });
        return;
      }

      try {
        setErr("");
        setMsg("Enregistrement en cours...");

        const res = await api.post(`/grand-fablab/${token}`);

        if (cancelled) return;

        setMsg(res.data.message || "Présence enregistrée");

        if (fromRegisteredFlow) {
          setShowPopup(true);
        }
      } catch (e) {
        if (cancelled) return;

        if (e?.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          const redirect = encodeURIComponent(`/scan/grand-fablab/${token}?registered=1`);
          navigate(`/?redirect=${redirect}&fromScan=1`, { replace: true });
          return;
        }

        setMsg("");
        setErr(e?.response?.data?.message || "Erreur lors du scan");
      }
    };

    submit();

    return () => {
      cancelled = true;
    };
  }, [navigate, token, fromRegisteredFlow]);

  return (
    <>
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f8fafc",
          padding: 20,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 560,
            background: "white",
            borderRadius: 18,
            border: "1px solid #e5e7eb",
            padding: 28,
            boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, color: "#0f172a" }}>Grand Fablab</h1>

          <p style={{ marginTop: 10, color: "#64748b", fontWeight: 600 }}>
            Validation de la présence par QR code
          </p>

          {msg && (
            <div
              style={{
                marginTop: 20,
                padding: 14,
                borderRadius: 12,
                background: "#ecfdf5",
                color: "#166534",
                fontWeight: 800,
                border: "1px solid #bbf7d0",
              }}
            >
              {msg}
            </div>
          )}

          {err && (
            <div
              style={{
                marginTop: 20,
                padding: 14,
                borderRadius: 12,
                background: "#fff1f2",
                color: "#be123c",
                fontWeight: 800,
                border: "1px solid #fecaca",
              }}
            >
              {err}
            </div>
          )}
        </div>
      </div>

      {showPopup && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.45)",
            display: "grid",
            placeItems: "center",
            zIndex: 9999,
            padding: 20,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 420,
              background: "white",
              borderRadius: 20,
              border: "1px solid #e5e7eb",
              boxShadow: "0 20px 60px rgba(15,23,42,0.18)",
              padding: 28,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 70,
                height: 70,
                margin: "0 auto 16px",
                borderRadius: "999px",
                background: "#ecfdf5",
                display: "grid",
                placeItems: "center",
                border: "1px solid #bbf7d0",
              }}
            >
              <svg
                width="34"
                height="34"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#166534"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>

            <h2
              style={{
                margin: 0,
                fontSize: 22,
                color: "#0f172a",
                fontWeight: 900,
              }}
            >
              Présence enregistrée
            </h2>

            <p
              style={{
                marginTop: 10,
                color: "#64748b",
                fontWeight: 600,
                lineHeight: 1.6,
              }}
            >
              Votre présence au Grand Fablab a bien été enregistrée avec succès.
            </p>

            <button
              onClick={() => setShowPopup(false)}
              style={{
                marginTop: 18,
                border: "none",
                background: "#0054A6",
                color: "white",
                padding: "12px 18px",
                borderRadius: 12,
                fontWeight: 800,
                cursor: "pointer",
                minWidth: 140,
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}