import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { toast } from "react-toastify";
import { useEffect } from "react";

export function AdminRoute() {
  const { user } = useAuth();
  const hasToken = !!localStorage.getItem("ndc_admin_token");
  
  // First ensure they are logged in at all
  if (!user && !hasToken) return <Navigate to="/login" replace />;
  
  // Then check if they are an admin
  if (user && user.role !== "admin") {
    // We use a toast in an effect so it doesn't fire during render
    return (
      <RedirectWithMessage 
        to="/" 
        message="You do not have permission to access that page." 
      />
    );
  }
  
  return <Outlet />;
}

// Helper to show a toast and redirect without triggering React render warnings
function RedirectWithMessage({ to, message }: { to: string, message: string }) {
  useEffect(() => {
    toast.error(message);
  }, [message]);
  
  return <Navigate to={to} replace />;
}
