import { NavLink } from "react-router-dom";
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { menuItems } from "./menuItems.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";
import usePersistentState from "../lib/usePersistentState.js";

// Escritorio: columna que se pliega a iconos (el estado se recuerda).
// Móvil: cajón que se desliza; allí siempre se muestra completo.
export default function SideMenu({ open, onClose }) {
  const { user, signOut } = useAuth();
  const { unitId, myRole } = useData();
  const [collapsed, setCollapsed] = usePersistentState("mt-sidebar-collapsed", false);
  const hideText = collapsed ? "lg:hidden" : ""; // oculta textos solo en escritorio plegado

  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-brand px-5 pb-5 pt-4 text-white transition-[transform,width] duration-200 lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0 ${collapsed ? "lg:w-[4.5rem] lg:px-3" : "lg:w-64"} ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <button onClick={onClose} aria-label="Cerrar menú" className="self-start rounded p-1 lg:hidden"><X className="size-5" /></button>
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Desplegar menú" : "Plegar menú"}
          title={collapsed ? "Desplegar menú" : "Plegar menú"}
          className={`hidden rounded p-1 hover:bg-white/10 lg:block ${collapsed ? "lg:self-center" : "lg:self-start"}`}
        >
          {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
        </button>

        <div className="mt-4 flex flex-col items-center border-b border-white/40 pb-5 text-center">
          <Avatar user={user} size={collapsed ? "size-20 lg:size-10" : "size-20"} />
          <div className={hideText}>
            <p className="mt-3 text-lg font-bold">{user.name}</p>
            <p className="text-xs text-white/80">{user.email}</p>
          </div>
        </div>

       <nav className="mt-4 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
                    {menuItems.filter((item) => !item.chiefOnly || myRole === "jefatura").map(({ name, href, icon: Icon, needsUnit }) => {
            const disabled = needsUnit && !unitId;
            return (
              <NavLink
                key={href}
                to={disabled ? "/units" : href}
                onClick={onClose}
                title={disabled ? "Selecciona una unidad primero" : collapsed ? name : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${collapsed ? "lg:justify-center lg:px-0" : ""} ${isActive && !disabled ? "bg-white/20" : "hover:bg-white/10"} ${disabled ? "opacity-50" : ""}`
                }
              >
                <Icon className="size-4 shrink-0" />
                <span className={hideText}>{name}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          onClick={signOut}
          title="Cerrar sesión"
          className="mt-4 flex items-center justify-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-bold text-[#0c2a4d] transition hover:bg-sky-50"
        >
          <LogOut className="size-4" />
          <span className={hideText}>Cerrar sesión</span>
        </button>
      </aside>
    </>
  );
}