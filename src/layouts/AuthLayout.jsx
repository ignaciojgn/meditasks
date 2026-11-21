import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthLayout() {
  const { user, loading } = useAuth();
if (loading) return <p className="p-8 text-center text-sm text-muted">Cargando…</p>;
if (user) return <Navigate to="/units" replace />;
  return (
    <main className="auth-bg grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl bg-card p-7 shadow-2xl sm:p-8"><Outlet /></div>
        <p className="mt-4 text-center text-xs text-white/80">Meditasks · Coordinación y comunicación hospitalaria</p>
      </div>
    </main>
  );
}