import { Navigate } from "react-router-dom";

function AdminProtectedRoute({ children }) {
  const loggedUser = localStorage.getItem("currentUser");

  if (!loggedUser) {
    return <Navigate to="/login" replace />;
  }

  let admin;

  try {
    admin = JSON.parse(loggedUser);
  } catch (error) {
    localStorage.removeItem("currentUser");
    return <Navigate to="/login" replace />;
  }

  if (admin.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default AdminProtectedRoute;