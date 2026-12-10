import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
  const loggedUser = localStorage.getItem("currentUser");

  const [status, setStatus] = useState("checking");
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!loggedUser) {
      setStatus("unauthorized");
      return;
    }

    let currentUser;

    try {
      currentUser = JSON.parse(loggedUser);
    } catch {
      localStorage.removeItem("currentUser");
      setStatus("unauthorized");
      return;
    }

    if (!currentUser?.id) {
      localStorage.removeItem("currentUser");
      setStatus("unauthorized");
      return;
    }

    setUser(currentUser);

    const checkBlockedStatus = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/users/${currentUser.id}`
        );

        if (!response.ok) {
          setStatus("error");
          return;
        }

        const latestUser = await response.json();

        if (latestUser.isBlocked) {
          localStorage.removeItem("currentUser");
          setStatus("blocked");
          return;
        }

        setStatus("allowed");
      } catch {
        setStatus("error");
      }
    };

    checkBlockedStatus();
  }, [loggedUser]);

  if (status === "checking") {
    return <p>Checking account...</p>;
  }

  if (status === "error") {
    return <p>Unable to verify account. Please try again.</p>;
  }

  if (status === "unauthorized" || status === "blocked") {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (allowedRole && !allowedRole.includes(user.role)) {
    if (user.role === "admin") {
      return <Navigate to="/admin-dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;