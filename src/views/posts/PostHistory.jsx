import { Link } from "react-router-dom";
import { Card, PageHeader } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { formatDateTime } from "../../lib/format.js";

export default function PostHistory() {
  const { user } = useAuth();
  const { posts, userName, myRole } = useData();
  const isChief = myRole === "jefatura";
  // Jefatura ve todos; el resto, solo los que publicó o completó (la base de datos aplica la misma regla).
  const done = posts
    .filter((p) => p.status === "completed" && (isChief || p.authorId === user.id || p.assigneeId === user.id))
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  return (
    <>
      <PageHeader title="Historial de posts" subtitle={isChief ? "Posts completados en esta unidad." : "Los posts completados que publicaste o realizaste."} />
      <Card>
        {done.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">{isChief ? "Todavía no hay posts completados." : "Todavía no tienes posts completados."}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {done.map((p) => {
              const late = new Date(p.completedAt) > new Date(p.dueAt);
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link to={`/posts/${p.id}`} className="block truncate text-sm font-bold text-navy hover:underline">{p.title}</Link>
                    <span className="block text-xs text-muted">Publicó {userName(p.authorId)?.name ?? "—"} · Completó {userName(p.assigneeId)?.name ?? "—"}</span>
                    <span className="block text-xs text-muted">{formatDateTime(p.completedAt)}</span>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${late ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`}>
                    {late ? "Fuera de plazo" : "A tiempo"}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <Link to="/posts" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">← Volver a posts</Link>
      </Card>
    </>
  );
}