import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Planning() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/planning");
        setData(res.data);
      } catch (e) {
        setErr(e?.response?.data?.message || "Erreur accès planning");
      }
    })();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Planning</h2>

      <button onClick={logout}>Logout</button>

      {err && <p>❌ {err}</p>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
