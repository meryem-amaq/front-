import { Navigate } from "react-router-dom";
import { getToken, isAdmin } from "../auth/auth";

export default function AdminRoute({ children }) {
  if (!getToken()) return <Navigate to="/" replace />;
  if (!isAdmin()) return <Navigate to="/not-authorized" replace />;
  return children;
}
