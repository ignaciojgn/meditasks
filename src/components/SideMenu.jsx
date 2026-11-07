import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { menuItems } from "./menuItems.js";

// Slides in from the left. It is always rendered; "open" only moves it
// on or off screen, which is what makes the slide animation possible.
function SideMenu({ open, onClose }) {
  const { signOut } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close menu"
        onClick={onClose}
        className={`absolute inset-0 bg-slate-950/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />

      <aside
        className={`absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white p-5 shadow-2xl transition-transform duration-300 dark:bg-slate-900 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-md bg-teal-600 text-sm font-black text-white">M</div>
            <span className="text-base font-bold text-slate-950 dark:text-white">Meditasks</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 p-2 text-slate-800 dark:border-white/15 dark:text-white"
            aria-label="Close menu"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {menuItems.map(({ name, href, icon: Icon }) => (
            <NavLink
              key={href}
              to={href}
              end
              onClick={onClose}
              className={({ isActive }) =>
                [
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-teal-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
                ].join(" ")
              }
            >
              <Icon className="size-4 shrink-0" />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-white/10">
          <ThemeToggle />
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </div>
  );
}

export default SideMenu;
