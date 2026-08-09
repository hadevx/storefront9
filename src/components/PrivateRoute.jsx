import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Gate for the account and checkout routes. The attempted path is passed along
 * so login can send the customer back where they were headed instead of home.
 */
export default function PrivateRoute({ element }) {
  const { userInfo } = useSelector((state) => state.auth);
  const location = useLocation();

  if (userInfo) return element;
  return <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
