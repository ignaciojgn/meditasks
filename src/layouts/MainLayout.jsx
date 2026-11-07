import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import SideMenu from "../components/SideMenu.jsx";
import TopBar from "../components/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// Everything after login: top bar + slide-in menu + the current view.
// Signed-out visitors are sent to the login page.
function MainLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  if (!user) return <Navigate to="/auth/login" replace state={{ from: location }} />;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
      <TopBar onMenuClick={() => setMenuOpen(true)} />
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
