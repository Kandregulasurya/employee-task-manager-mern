import { Navigate } from "react-router-dom";
import { useAuth } from "../context/auth";

const homeFor = (user) => (user?.role === "HR" ? "/hr" : "/employee");

export const PrivateRoute = ({ children, role }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;

  return children;
};

export const PublicRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to={homeFor(user)} replace />;

  return children;
};

export default PrivateRoute;
