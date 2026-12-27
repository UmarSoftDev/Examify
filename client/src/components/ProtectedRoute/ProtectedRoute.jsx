import { Navigate } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { getDashboardPath } from "../../utils/roles";

/**
 * Guards a route by authentication and optional allowedRoles.
 * Backend APIs are still the final authority — this only protects the UI.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <div style={{ padding: "48px", textAlign: "center", color: "#64748b" }}>
        Checking your session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
