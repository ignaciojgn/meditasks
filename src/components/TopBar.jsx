import { useEffect, useRef, useState } from "react";
import { Bell, Menu } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";
import { timeAgo } from "../lib/format.js";
import ThemeToggle from "./ThemeToggle.jsx";

const TYPE_DOT = { post_warning: "bg-amber-500", post_overdue: "bg-red-500", mensaje: "bg-brand", sistema: "bg-slate-400" };

function Notifications() {
  const { notifications, markAllRead } = useData();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label={`Notificaciones (${unread} sin leer)`} className="relative rounded-full p-2 text-navy hover:bg-slate-100">
        <Bell className="size-5" />
        {unread > 0 && <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[85vw] rounded-xl bg-card p-2 shadow-xl ring-1 ring-slate-200">
          <div className="flex items-center justify-between px-2 py-1.5">
            <span className="text-sm font-bold text-navy">Notificaciones</span>
            {unread > 0 && <button onClick={markAllRead} className="text-xs font-semibold text-brand hover:underline">Marcar leídas</button>}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted">Sin notificaciones.</li>}
            {notifications.slice(0, 20).map((n) => (
              <li key={n.id} className={`flex gap-2 rounded-md px-2 py-2 text-sm ${n.read ? "" : "bg-brand-soft"}`}>
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${TYPE_DOT[n.type]}`} />
                <span><span className="block text-ink">{n.content}</span><span className="text-xs text-muted">{timeAgo(n.createdAt)}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function TopBar({ onMenuClick }) {
  const { user } = useAuth();
  const { unit } = useData();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-card px-4 sm:px-6">
      <button onClick={onMenuClick} aria-label="Abrir menú" className="rounded-md p-2 text-navy hover:bg-slate-100 lg:hidden"><Menu className="size-5" /></button>
      <p className="flex-1 truncate text-sm font-bold text-navy">{unit?.name ?? "Sin unidad seleccionada"}</p>
      <ThemeToggle />
      <Notifications />
      <div className="hidden text-right leading-tight sm:block">
        <p className="text-xs font-bold text-navy">{user.name}</p>
        <p className="text-[11px] text-muted">{user.email}</p>
      </div>
      <Avatar user={user} />
    </header>
  );
}