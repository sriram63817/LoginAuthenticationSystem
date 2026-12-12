import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
const API = "https://login-auth-system-gi40.onrender.com/api/auth";

function ProtectedRoute() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API}/dashboard`, {
          method: "GET",
          credentials: "include"
        });

        setAuthenticated(response.ok);
      } catch  {
        setAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return <h2>Checking Authentication...</h2>;
  }

  return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;