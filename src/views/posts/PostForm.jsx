import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Card, ErrorText, Field, Modal, PageHeader, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useData } from "../../context/DataContext.jsx";

const DURATIONS = [[15, "15 minutos"], [30, "30 minutos"], [60, "1 hora"], [120, "2 horas"], [240, "4 horas"], [480, "8 horas"], [1440, "24 horas"]];

export default function PostForm() {
  const { id } = useParams();
  const { posts, createPost, updatePost, canManage } = useData();
  const navigate = useNavigate();
  const existing = id ? posts.find((p) => p.id === id) : null;
  const [form, setForm] = useState(() => existing
    ? { title: existing.title, objective: existing.objective, durationMinutes: existing.durationMinutes }
    : { title: "", objective: "", durationMinutes: 60 });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (id && (!existing || existing.status === "completed" || !canManage(existing))) return <Navigate to="/posts" replace />;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
  e.preventDefault();
  const data = { title: form.title.trim(), objective: form.objective.trim(), durationMinutes: Number(form.durationMinutes) };
  if (!data.title) return setError("Escribe un nombre para el post.");
  try {
    if (existing) await updatePost(existing.id, data); else await createPost(data);
    setError("");
    setDone(true);
  } catch (err) { setError(err.message); }
};

  return (
    <>
      <PageHeader
        title={existing ? "Editar post" : "Crear post"}
        subtitle={existing ? "Modifica la actividad. Si cambias el tiempo límite, se recalcula desde que se publicó." : "Describe la actividad. El tiempo límite empieza a correr al publicar."}
      />
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nombre del post"><input className={inputCls} value={form.title} onChange={set("title")} placeholder="Revisión de equipos · Sala 4C" required /></Field>
          <Field label="Qué se debe hacer"><textarea rows={4} className={inputCls} value={form.objective} onChange={set("objective")} placeholder="Objetivo y tareas específicas." /></Field>
          <div className="sm:w-1/2">
            <Field label="Tiempo límite (desde la publicación)">
              <select className={inputCls} value={form.durationMinutes} onChange={set("durationMinutes")}>
                {DURATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
          </div>
          <p className="rounded-md bg-surface px-3 py-2 text-xs text-muted">
            Otro integrante tomará este post cuando pueda hacerlo. Si el plazo se acerca o vence, recibirás un aviso.
          </p>
          <p className="rounded-md bg-amber-100 px-3 py-2 text-xs text-amber-800">No escribas nombres ni datos que identifiquen a pacientes.</p>
          <ErrorText>{error}</ErrorText>
          <div className="flex items-center justify-between pt-2">
            <Link to="/posts" className="text-sm font-semibold text-brand hover:underline">← Cancelar</Link>
            <button className={btnPrimary}>{existing ? "Guardar edición →" : "Publicar post →"}</button>
          </div>
        </form>
      </Card>
      <Modal open={done} title={existing ? "Se guardó la edición" : "Post publicado"} actions={<button className={btnPrimary} onClick={() => navigate("/posts")}>OK · Continuar →</button>}>
        {existing ? "El post se actualizó." : "Tu post ya está disponible para el equipo. El tiempo límite empezó a correr."}
      </Modal>
    </>
  );
}