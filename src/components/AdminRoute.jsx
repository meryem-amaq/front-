import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getToken, isAdmin } from "../auth/auth";

export default function AdminRoute({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasToken = getToken();
  const isUserAdmin = isAdmin();

  useEffect(() => {
    if (!hasToken) {
      navigate(`/?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
    } else if (!isUserAdmin) {
      navigate("/not-authorized", { replace: true });
    }
  }, [hasToken, isUserAdmin, navigate, location]);

  if (!hasToken || !isUserAdmin) {
    return null;
  }

  return children;
}
