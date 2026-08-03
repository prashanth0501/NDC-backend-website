import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { ADMIN_PAGES } from "../config/adminPages";
import { toast } from "react-toastify";
import { useEffect } from "react";
import { PageAccessContext } from "./PageAccessContext";

function RedirectWithMessage({ to, message, replace = true }: { to: string; message?: string; replace?: boolean }) {
  useEffect(() => {
    if (message) toast.error(message, { toastId: "auth-err" });
  }, [message]);
  return <Navigate to={to} replace={replace} />;
}

export function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  const hasToken = !!localStorage.getItem("ndc_admin_token");
  
  if (!user && !hasToken) return <Navigate to="/login" replace />;

  if (user && user.role !== "admin") {
    const path = location.pathname;
    
    // Always allow profile
    if (path === "/profile") {
      return (
        <PageAccessContext.Provider value={{ hasWriteAccess: true }}>
          <Outlet />
        </PageAccessContext.Provider>
      );
    }
    
    // Smart redirect for dashboard
    if (path === "/") {
      const hasDashboard = user.permissions?.find(p => p.page === "dashboard")?.read;
      if (!hasDashboard) {
        const hasDeptAccess = user.permissions?.find(p => p.page === "departments")?.read;
        const isScoped = user?.role === "hod" || user?.role === "faculty";
        const deptUrl = isScoped ? "/department-details-editor" : "/departments-page";
        return <RedirectWithMessage to={hasDeptAccess ? deptUrl : "/profile"} />;
      }
      return (
        <PageAccessContext.Provider value={{ hasWriteAccess: !!user.permissions?.find(p => p.page === "dashboard")?.write }}>
          <Outlet />
        </PageAccessContext.Provider>
      );
    }

    // Determine the required page key for the current path
    let requiredKey: string | null = null;
    
    if (path === "/departments-page" || path.startsWith("/departments-page/")) {
      // Prevent HOD/faculty from accessing global departments overview
      const isScoped = user?.role === "hod" || user?.role === "faculty";
      if (isScoped) return <RedirectWithMessage to="/department-details-editor" />;
      requiredKey = "departments";
    } else if (path.startsWith("/department-details-editor")) {
      requiredKey = "departments";
    } else if (path.startsWith("/activity-cells") || path.startsWith("/activities-page")) {
      requiredKey = "activities";
    } else if (path.startsWith("/blogs")) {
      requiredKey = "blogs";
    } else {
      // Find matching page in ADMIN_PAGES
      const matchedPage = ADMIN_PAGES.find(p => p.path !== "/" && (path === p.path || path.startsWith(p.path + "/")));
      if (matchedPage && !matchedPage.adminOnly) {
        requiredKey = matchedPage.key;
      }
    }

    if (!requiredKey) {
      // If we couldn't map it to a grantable page, it's admin-only
      return <RedirectWithMessage to="/profile" message="You do not have permission to access that page." />;
    }

    const perm = user.permissions?.find(p => p.page === requiredKey);
    if (!perm?.read) {
      return <RedirectWithMessage to="/profile" message="You do not have permission to access that page." />;
    }

    return (
      <PageAccessContext.Provider value={{ hasWriteAccess: !!perm.write }}>
        <Outlet />
      </PageAccessContext.Provider>
    );
  }

  // Admin users fall through here
  return (
    <PageAccessContext.Provider value={{ hasWriteAccess: true }}>
      <Outlet />
    </PageAccessContext.Provider>
  );
}
