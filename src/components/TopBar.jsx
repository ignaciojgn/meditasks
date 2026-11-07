import { Menu, UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { menuItems } from "./menuItems.js";

function TopBar({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const pageName = menuItems.find((item) => item.href === pathname)?.name ?? "Meditasks";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-white/10 dark:bg-slate-950/95">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md border border-slate-300 p-2 text-slate-800 transition hover:border-teal-500 dark:border-white/15 dark:text-white"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>

      <h1 className="min-w-0 flex-1 truncate text-lg font-bold text-slate-950 dark:text-white">
        {pageName}
      </h1>

      <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
        <UserRound className="size-5 shrink-0" />
        <span className="max-w-32 truncate">{user?.name}</span>
      </div>
    </header>
  );
}

export default TopBar;
