import { Navigate, useLocation } from "react-router-dom";

// Shows the page only to logged in users (and only to the given roles, if roles is set)
function Protected({ user, loading, roles, children }) {
  const location = useLocation();

  if (loading) return <div className="container">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default Protected;
