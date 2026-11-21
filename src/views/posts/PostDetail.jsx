import { useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ImagePlus } from "lucide-react";
import EvidenceImage from "../../components/EvidenceImage.jsx";
import { Card, ErrorText, Modal, PageHeader, btnPrimary, btnSoft } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useNow } from "../../lib/deadline.js";
import { dueLabel, formatDateTime } from "../../lib/format.js";
import { LightBadge } from "./PostStatus.jsx";

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <dt className="w-40 shrink-0 text-xs font-bold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { posts, userName, myRole, canManage, takePost, releasePost, completePost, attachPhoto } = useData();
  const now = useNow();
  const fileRef = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const post = posts.find((p) => p.id === id);
  if (!post) return <Navigate to="/posts" replace />;

  const completed = post.status === "completed";
  const taken = post.status === "in_progress";
  const isAssignee = post.assigneeId === user.id;
  const canWork = taken && (isAssignee || myRole === "jefatura"); // foto y completar

  const run = async (fn) => {
    setBusy(true);
    try { await fn(); setError(""); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await run(() => attachPhoto(post.id, file));
  };

  return (
    <>
      <PageHeader title="Detalle del post" subtitle="Consulta la actividad, toma el post, adjunta la evidencia y complétalo." />
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="text-xl font-bold text-navy">{post.title}</h3>
          <LightBadge post={post} now={now} />
        </div>
        <dl className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <Row label="Publicado por">{userName(post.authorId)?.name} · {userName(post.authorId)?.cargo}</Row>
          <Row label="Publicado">{formatDateTime(post.createdAt)}</Row>
          <Row label="Plazo">{formatDateTime(post.dueAt)}{!completed && ` · ${dueLabel(post.dueAt)}`}</Row>
          <Row label="Responsable">{post.assigneeId ? `${userName(post.assigneeId)?.name} · ${userName(post.assigneeId)?.cargo}` : "Nadie lo ha tomado"}</Row>
          {completed && <Row label="Completado">{formatDateTime(post.completedAt)}</Row>}
          <Row label="Qué se debe hacer">{post.objective || "—"}</Row>
        </dl>

        <div className="mt-5">
          {post.photoPath
            ? <EvidenceImage path={post.photoPath} />
            : <p className="rounded-md bg-surface px-3 py-6 text-center text-sm text-muted">{taken ? "Aún sin foto de evidencia" : "Sin foto adjunta"}</p>}
        </div>
        <div className="mt-3"><ErrorText>{error}</ErrorText></div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {canWork && (
            <>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
              <button disabled={busy} className={btnSoft} onClick={() => fileRef.current.click()}><ImagePlus className="size-4" />{post.photoPath ? "Cambiar foto" : "Adjuntar foto"}</button>
            </>
          )}
          {taken && isAssignee && <button disabled={busy} className={btnSoft} onClick={() => run(() => releasePost(post.id))}>Soltar post</button>}
          {!completed && canManage(post) && <Link to={`/posts/${post.id}/edit`} className={btnSoft}>Editar post</Link>}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <Link to={completed ? "/posts/history" : "/posts"} className="text-sm font-semibold text-brand hover:underline">← Volver</Link>
          {post.status === "pending" && <button disabled={busy} className={btnPrimary} onClick={() => run(() => takePost(post.id))}>Tomar post</button>}
          {canWork && <button disabled={busy} className={btnPrimary} onClick={() => run(async () => { await completePost(post.id); setDone(true); })}>Completar post →</button>}
        </div>
      </Card>
      <Modal open={done} onClose={() => setDone(false)} title="Post completado" actions={<button className={btnPrimary} onClick={() => setDone(false)}>OK</button>}>
        El post ya aparece en el historial.
      </Modal>
    </>
  );
}