import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MoreHorizontal, Plus } from "lucide-react";
import { ErrorText, Modal, PageHeader, btnDanger, btnPrimary, btnSoft } from "../../components/ui.jsx";
import { useData } from "../../context/DataContext.jsx";
import { LIGHT_STYLE, postLight, useNow } from "../../lib/deadline.js";
import { dueLabel, timeAgo } from "../../lib/format.js";
import { LightBadge } from "./PostStatus.jsx";
import DemoClock from "../../components/DemoClock.jsx";

const PAGE_SIZE = 6;

function CardMenu({ post, onDelete }) {
  const { canManage } = useData();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const item = "block w-full px-3 py-2 text-left text-sm hover:bg-slate-50";
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="Más opciones" className="rounded p-1 text-brand hover:bg-brand-soft"><MoreHorizontal className="size-5" /></button>
      {open && (
        <div className="absolute bottom-full right-0 z-10 mb-1 w-36 overflow-hidden rounded-md bg-card shadow-lg ring-1 ring-slate-200">
          <button className={item} onClick={() => navigate(`/posts/${post.id}`)}>Ver post</button>
          {canManage(post) && <button className={item} onClick={() => navigate(`/posts/${post.id}/edit`)}>Editar</button>}
          {canManage(post) && <button className={`${item} text-red-600`} onClick={() => { setOpen(false); onDelete(post); }}>Eliminar</button>}
        </div>
      )}
    </div>
  );
}

export default function Posts() {
  const { posts, userName, takePost, deletePost } = useData();
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState("");

  const active = posts.filter((p) => p.status !== "completed"); // los completados van al historial
  const pages = Math.max(1, Math.ceil(active.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(params.get("page")) || 1), pages);
  const go = (p) => setParams(p === 1 ? {} : { page: p });
  const visible = active.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const nav = "text-xs font-semibold text-brand hover:underline";

  const take = async (id) => { try { await takePost(id); setError(""); } catch (err) { setError(err.message); } };

  return (
    <>
      <PageHeader
        title="Posts"
        subtitle="Actividades por realizar en tu unidad. Toma uno para hacerte responsable."
        actions={<><Link to="/posts/history" className={btnSoft}>Ver historial</Link><Link to="/posts/new" className={btnPrimary}><Plus className="size-4" /> Crear post</Link></>}
      />
      <DemoClock onError={setError} />

      <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-label="Significado de los colores">
        {["green", "yellow", "red"].map((k) => (
          <li key={k} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${LIGHT_STYLE[k].dot}`} />{{ green: "En plazo", yellow: "Por vencer (80 % del tiempo)", red: "Plazo vencido" }[k]}</li>
        ))}
      </ul>
      <div className="mb-3"><ErrorText>{error}</ErrorText></div>

      {active.length === 0 && <p className="rounded-xl bg-card p-8 text-center text-sm text-muted">No hay posts activos en esta unidad.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map((p) => {
          const light = postLight(p, now);
          const taker = p.assigneeId ? userName(p.assigneeId)?.name : null;
          return (
            <article key={p.id} className={`flex flex-col rounded-xl border-l-4 bg-card p-4 shadow-sm ring-1 ring-slate-200/70 ${LIGHT_STYLE[light].bar}`}>
              <div className="flex items-start justify-between gap-2">
                <Link to={`/posts/${p.id}`} className="font-bold text-navy hover:underline">{p.title}</Link>
                <LightBadge post={p} now={now} />
              </div>
              <p className="mt-1 text-xs text-muted">Publicado por {userName(p.authorId)?.name} · {timeAgo(p.createdAt)}</p>
              <p className="mt-2 text-xs text-muted">{taker ? `Tomado por ${taker}` : "Sin responsable"} · {dueLabel(p.dueAt)}</p>
              <div className="mt-3 flex items-center justify-between">
                {p.status === "pending"
                  ? <button onClick={() => take(p.id)} className={`${btnPrimary} !px-3 !py-1.5 text-xs`}>Tomar post</button>
                  : <span />}
                <CardMenu post={p} onDelete={setToDelete} />
              </div>
            </article>
          );
        })}
      </div>

      <nav className="mt-6 grid grid-cols-3 items-center" aria-label="Paginación">
  <div className="justify-self-start">
    {page === 1
      ? <Link to="/units" className={nav}>← Unidades</Link>
      : <button onClick={() => go(page - 1)} className={nav}>← Anterior</button>}
  </div>
  <span className="text-center text-xs font-bold text-navy">Página {page} de {pages}</span>
  <div className="justify-self-end">
    {page < pages
      ? <button onClick={() => go(page + 1)} className={nav}>Siguiente →</button>
      : <button onClick={() => go(1)} className={nav}>Volver al inicio</button>}
  </div>
</nav>

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="¿Eliminar post?"
        actions={<><button className={btnSoft} onClick={() => setToDelete(null)}>Cancelar</button><button className={btnDanger} onClick={async () => { try { await deletePost(toDelete.id); setError(""); } catch (err) { setError(err.message); } setToDelete(null); }}>Eliminar</button></>}>
        Se eliminará «{toDelete?.title}». Esta acción no se puede deshacer.
      </Modal>
    </>
  );
}