import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getToken, getUser, logout } from "../auth/auth";

export default function PrivateRoute({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasToken = getToken();
  const user = getUser();

  useEffect(() => {
    if (!hasToken) {
      navigate(`/?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
    } else if (user && user.role !== "user") {
      logout();
      navigate(`/?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
    }
  }, [hasToken, user, navigate, location]);

  if (!hasToken || (user && user.role !== "user")) {
    return null;
  }

  return children;
}

