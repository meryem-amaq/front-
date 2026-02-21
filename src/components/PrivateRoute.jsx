import { Navigate } from "react-router-dom";
import { getToken } from "../auth/auth";

export default function PrivateRoute({ children }) {
  if (!getToken()) return <Navigate to="/" replace />;
  return children;
}
