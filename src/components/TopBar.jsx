import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu } from "lucide-react";
import Avatar from "./Avatar.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";
import { timeAgo } from "../lib/format.js";

const PAGE = 10; // cuántas notificaciones se muestran por vez
const TYPE_DOT = { post_warning: "bg-amber-500", post_overdue: "bg-red-500", mensaje: "bg-brand", sistema: "bg-slate-400" };

// A dónde lleva cada notificación al pulsarla
function notificationPath(n) {
  if (n.postId) return `/posts/${n.postId}`;
  if (n.type === "mensaje") return n.actorId ? `/chats/${n.actorId}` : "/chats";
  return "/comments";
}

function Notifications() {
  const { notifications, markAllRead } = useData();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [fresh, setFresh] = useState(() => new Set()); // las que eran nuevas al abrir el panel
  const ref = useRef(null);
  const unread = notifications.filter((n) => !n.read).length;
  const remaining = notifications.length - shown;

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // Al abrir el panel se marcan como leídas; por esta vez se siguen resaltando para ver cuáles eran nuevas.
  const toggle = () => {
    if (!open) {
      setFresh(new Set(notifications.filter((n) => !n.read).map((n) => n.id)));
      setShown(PAGE); // cada vez que se abre, vuelve a empezar por las 10 más recientes
      if (unread > 0) markAllRead();
    }
    setOpen((o) => !o);
  };

  const go = (n) => {
    setOpen(false);
    navigate(notificationPath(n));
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={toggle} aria-label={`Notificaciones (${unread} sin leer)`} aria-expanded={open} className="relative rounded-full p-2 text-navy hover:bg-slate-100">
        <Bell className="size-5" />
        {unread > 0 && <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && (
        <div className="fixed inset-x-3 top-[4.25rem] z-50 rounded-xl bg-card p-2 shadow-xl ring-1 ring-slate-200 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96">
          <div className="px-2 py-1.5">
            <span className="text-sm font-bold text-navy">Notificaciones</span>
          </div>
          <ul className="max-h-[60vh] overflow-y-auto">
            {notifications.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted">Sin notificaciones.</li>}
            {notifications.slice(0, shown).map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => go(n)}
                  className={`flex w-full gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-slate-100 ${fresh.has(n.id) ? "bg-brand-soft" : ""}`}
                >
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${TYPE_DOT[n.type]}`} />
                  <span className="min-w-0">
                    <span className="block break-words text-ink">{n.content}</span>
                    <span className="text-xs text-muted">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {remaining > 0 && (
            <button onClick={() => setShown((s) => s + PAGE)} className="mt-1 w-full rounded-md py-2 text-center text-xs font-semibold text-brand hover:bg-slate-100">
              Cargar más
            </button>
          )}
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
      <Link to="/profile" aria-label="Ir a mi perfil" className="flex items-center gap-3 rounded-lg p-1 hover:bg-slate-100">
        <div className="hidden text-right leading-tight sm:block">
          <p className="text-xs font-bold text-navy">{user.name}</p>
          <p className="text-[11px] text-muted">{user.email}</p>
        </div>
        <Avatar user={user} />
      </Link>
    </header>
  );
}