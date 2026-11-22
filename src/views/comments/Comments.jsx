import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import Avatar from "../../components/Avatar.jsx";
import { Card, ErrorText, Field, Modal, PageHeader, btnDanger, btnPrimary, btnSoft, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { timeAgo } from "../../lib/format.js";

const FILTERS = [["all", "Todos"], ["open", "Abiertos"], ["resolved", "Resueltos"]];

function CommentCard({ c, onDelete }) {
  const { user } = useAuth();
  const { userName, myRole, replyComment, resolveComment } = useData();
  const isChief = myRole === "jefatura";
  const author = userName(c.authorId);
  const resolved = c.status === "resolved";
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");

const run = async (fn) => { try { await fn(); setError(""); } catch (err) { setError(err.message); } };
const sendReply = (e) => {
  e.preventDefault();
  if (!reply.trim()) return;
  run(async () => { await replyComment(c.id, reply.trim()); setReply(""); });
};

  return (
    <article className={`rounded-xl border-l-4 bg-card p-4 shadow-sm ring-1 ring-slate-200/70 ${resolved ? "border-l-emerald-500" : "border-l-amber-500"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar user={author} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-navy">
              {c.authorId === user.id ? "Tú" : author?.name} <span className="font-normal text-muted">{author?.cargo} · {timeAgo(c.createdAt)}</span>
            </p>
            <span className="mt-0.5 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-navy">{c.room}</span>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${resolved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
          {resolved ? "Resuelto" : "Abierto"}
        </span>
      </div>

      <p className="mt-3 text-sm text-ink">{c.text}</p>

      {c.replies.length > 0 && (
        <ul className="mt-3 space-y-2 border-l-2 border-slate-200 pl-3">
          {c.replies.map((r) => (
            <li key={r.id} className="rounded-md bg-surface px-3 py-2">
              <p className="text-xs font-bold text-navy">{userName(r.authorId)?.name} <span className="font-normal text-muted">Jefatura · {timeAgo(r.createdAt)}</span></p>
              <p className="mt-0.5 text-sm text-ink">{r.text}</p>
            </li>
          ))}
        </ul>
      )}

      {resolved && <p className="mt-3 text-xs text-muted">Marcado como resuelto por {userName(c.resolvedBy)?.name} · {timeAgo(c.resolvedAt)}</p>}

      {isChief && (
        <form onSubmit={sendReply} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input className={inputCls} value={reply} onChange={(e) => setReply(e.target.value)} maxLength={500} placeholder="Escribe una respuesta…" />
          <button className={`${btnSoft} sm:w-32`}>Responder</button>
        </form>
      )}
      <div className="mt-2"><ErrorText>{error}</ErrorText></div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
        {isChief && (
          <button onClick={() => run(() => resolveComment(c.id, !resolved))} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
            {resolved ? <><RotateCcw className="size-3.5" /> Reabrir</> : <><CheckCircle2 className="size-3.5" /> Marcar como resuelto</>}
          </button>
        )}
        {(c.authorId === user.id || isChief) && (
          <button onClick={() => onDelete(c)} className="text-xs font-semibold text-red-600 hover:underline">Eliminar</button>
        )}
      </div>
    </article>
  );
}

export default function Comments() {
  const { comments, createComment, deleteComment, myRole, unit } = useData();
  const isChief = myRole === "jefatura";
  const [room, setRoom] = useState("");
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");
  const [sent, setSent] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [formError, setFormError] = useState("");

  const list = comments.filter((c) => filter === "all" || c.status === filter);
  const openCount = comments.filter((c) => c.status === "open").length;

  const suggestions = [];
const seen = new Set();
for (const c of comments) {
  const key = c.room.toLowerCase();
  if (!seen.has(key)) { seen.add(key); suggestions.push(c.room); }
}

const submit = async (e) => {
  e.preventDefault();
  const roomName = room.trim();
  if (!roomName) return setFormError("Escribe la sala o el equipo.");
  if (!text.trim()) return;
  try {
    await createComment({ room: roomName, text: text.trim() });
    setText(""); setRoom(""); setFormError(""); setSent(true);
  } catch (err) { setFormError(err.message); }
};

  return (
    <>
      <PageHeader
        title="Comentarios"
        subtitle={isChief
          ? `Observaciones del equipo de ${unit?.name}. Responde y márcalas como resueltas.`
          : "Informa a la jefatura sobre el estado de salas y maquinaria."}
      />

      <Card className="mb-6">
        <h3 className="font-bold text-navy">Nuevo comentario <span className="text-sm font-normal text-muted">· dirigido a jefatura</span></h3>
        <form onSubmit={submit} className="mt-3 space-y-3">
          <div className="sm:w-72">
  <Field label="Sala o equipo">
    <input
      className={inputCls}
      list="rooms-list"
      value={room}
      onChange={(e) => setRoom(e.target.value)}
      maxLength={60}
      placeholder="Ej.: Sala 4C, Ventilador mecánico…"
      required
    />
  </Field>
  <datalist id="rooms-list">
    {suggestions.map((r) => <option key={r} value={r} />)}
  </datalist>
</div>
          <Field label="Comentario">
            <textarea rows={3} className={inputCls} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="La sala 4C requiere limpieza." required />
          </Field>
          <p className="rounded-md bg-amber-100 px-3 py-2 text-xs text-amber-800">No escribas nombres ni datos que identifiquen a pacientes.</p>
          <ErrorText>{formError}</ErrorText>
          <div className="flex justify-end"><button className={btnPrimary}>Enviar a jefatura</button></div>
        </form>
      </Card>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-lg bg-card p-1 ring-1 ring-slate-200/70" role="tablist">
          {FILTERS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${filter === k ? "bg-brand text-white" : "text-muted hover:bg-slate-100"}`}>
              {l}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">{openCount} {openCount === 1 ? "abierto" : "abiertos"}</p>
      </div>

      <div className="space-y-3">
        {list.length === 0 && (
          <p className="rounded-xl bg-card p-8 text-center text-sm text-muted">
            {comments.length === 0 ? (isChief ? "Aún no hay comentarios en tu unidad." : "Todavía no has enviado comentarios.") : "No hay comentarios con este filtro."}
          </p>
        )}
        {list.map((c) => <CommentCard key={c.id} c={c} onDelete={setToDelete} />)}
      </div>

      <Modal open={sent} onClose={() => setSent(false)} title="Comentario enviado" actions={<button className={btnPrimary} onClick={() => setSent(false)}>OK</button>}>
        La jefatura recibió tu comentario y te avisará cuando responda.
      </Modal>
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="¿Eliminar comentario?"
        actions={<><button className={btnSoft} onClick={() => setToDelete(null)}>Cancelar</button><button className={btnDanger} onClick={() => { deleteComment(toDelete.id); setToDelete(null); }}>Eliminar</button></>}>
        Se quitará este comentario y sus respuestas.
      </Modal>
    </>
  );
}