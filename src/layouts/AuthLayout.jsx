import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Frame for the login page. Already signed in? Go straight to the app.
function AuthLayout() {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 text-slate-950 dark:bg-slate-950 dark:text-white">
      <Outlet />
    </main>
  );
}

export default AuthLayout;
