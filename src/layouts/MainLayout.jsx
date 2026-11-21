import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import SideMenu from "../components/SideMenu.jsx";
import TopBar from "../components/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";

const NEEDS_UNIT = ["/posts", "/comments", "/chats"];

export default function MainLayout() {
  const { user } = useAuth();
  const { unitId } = useData();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  if (!user) return <Navigate to="/auth" replace />;
  if (!unitId && NEEDS_UNIT.some((p) => pathname.startsWith(p))) return <Navigate to="/units" replace />;

  return (
    <div className="flex min-h-screen bg-surface">
      <SideMenu open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenuClick={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}