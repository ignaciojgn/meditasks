import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import Avatar from "../../components/Avatar.jsx";
import { Card, PageHeader, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { timeAgo } from "../../lib/format.js";

// Sin tildes ni mayúsculas, para que "maria" encuentre a "María"
const norm = (s) => (s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function Chats() {
  const { user } = useAuth();
  const { unitMembers, messages } = useData();
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = norm(query.trim());
    return unitMembers
      .filter((m) => m.id !== user.id)
      .filter((m) => !q || norm(m.name).includes(q) || norm(m.username).includes(q))
      .map((m) => {
        const mine = messages.filter((x) => x.fromId === m.id || x.toId === m.id);
        const last = mine.reduce((a, b) => (!a || new Date(b.createdAt) > new Date(a.createdAt) ? b : a), null);
        const unread = mine.filter((x) => x.fromId === m.id && !x.readAt).length;
        return { m, last, unread };
      })
      .sort((a, b) => {
        if (a.last && b.last) return new Date(b.last.createdAt) - new Date(a.last.createdAt); // más reciente primero
        if (a.last) return -1;
        if (b.last) return 1;
        return a.m.name.localeCompare(b.m.name, "es"); // sin conversación: orden alfabético
      });
  }, [unitMembers, messages, query, user.id]);

  const totalMembers = unitMembers.filter((m) => m.id !== user.id).length;

  return (
    <>
      <PageHeader title="Chats" subtitle="Conversa con los integrantes de tu unidad." />
      <Card>
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            className={`${inputCls} pl-9 pr-9`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre o nombre de usuario"
            aria-label="Buscar chats"
            autoComplete="off"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Borrar búsqueda" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:bg-slate-100">
              <X className="size-4" />
            </button>
          )}
        </div>

        <ul className="divide-y divide-slate-100">
          {rows.map(({ m, last, unread }) => (
            <li key={m.id}>
              <Link to={`/chats/${m.id}`} className="flex items-center gap-3 rounded-md px-2 py-3 hover:bg-surface">
                <Avatar user={m} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-navy">
                    {m.name} <span className="font-normal text-muted">{m.cargo}{m.role === "jefatura" && " · jefatura"}</span>
                  </p>
                  <p className={`truncate text-sm ${unread > 0 ? "font-semibold text-ink" : "text-muted"}`}>
                    {last ? `${last.fromId === user.id ? "Tú: " : ""}${last.text}` : "Inicia la conversación"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {last && <span className={`whitespace-nowrap text-xs ${unread > 0 ? "font-semibold text-emerald-600" : "text-muted"}`}>{timeAgo(last.createdAt)}</span>}
                  {unread > 0 && (
                    <span
                      className="grid h-5 min-w-5 place-items-center rounded-full bg-emerald-500 px-1.5 text-[11px] font-bold leading-none text-white"
                      aria-label={`${unread} mensajes sin leer`}
                    >
                      {unread > 99 ? "99+" : unread}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="py-6 text-center text-sm text-muted">
              {totalMembers === 0 ? "No hay otros integrantes en esta unidad." : `No hay resultados para «${query.trim()}».`}
            </li>
          )}
        </ul>
      </Card>
    </>
  );
}