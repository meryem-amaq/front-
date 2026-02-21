import { Navigate, useLocation } from "react-router-dom";
import { getToken, getUser } from "../auth"; 
//  adapte le chemin selon où se trouvent tes fonctions

export function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();

  const token = getToken();
  const user = getUser();

  //  Pas connecté
  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Vérification des rôles si défini
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirectPath =
      user.role === "admin"
        ? "/admin/dashboard"
        : "/user/dashboard";

    return <Navigate to={redirectPath} replace />;
  }

  //  Autorisé
  return children;
}
