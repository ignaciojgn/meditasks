import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar.jsx";
import { Card, PageHeader } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { formatDate } from "../../lib/format.js";

export default function Chats() {
  const { user } = useAuth();
  const { unitMembers, messages } = useData();

  const rows = unitMembers
    .filter((m) => m.id !== user.id)
    .map((m) => {
      const last = messages
        .filter((x) => x.fromId === m.id || x.toId === m.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      return { m, last };
    })
    .sort((a, b) => (b.last?.createdAt ?? "").localeCompare(a.last?.createdAt ?? ""));

  return (
    <>
      <PageHeader title="Chats" subtitle="Conversa con los integrantes de tu unidad." />
      <Card>
        <h3 className="mb-2 font-bold text-navy">Mensajes recientes</h3>
        <ul className="divide-y divide-slate-100">
          {rows.map(({ m, last }) => (
            <li key={m.id}>
              <Link to={`/chats/${m.id}`} className="flex items-center gap-3 rounded-md px-2 py-3 hover:bg-surface">
                <Avatar user={m} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-navy">
                    {m.name} <span className="font-normal text-muted">{m.cargo}{m.role === "jefatura" && " · jefatura"}</span>
                  </p>
                  <p className="truncate text-sm text-muted">{last ? last.text : "Inicia la conversación"}</p>
                </div>
                {last && <span className="text-xs text-muted">{formatDate(last.createdAt)}</span>}
              </Link>
            </li>
          ))}
          {rows.length === 0 && <li className="py-6 text-center text-sm text-muted">No hay otros integrantes en esta unidad.</li>}
        </ul>
      </Card>
    </>
  );
}