import { useState } from "react";
import { Card, ErrorText, Field, Modal, PageHeader, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useData } from "../../context/DataContext.jsx";

export default function Preferences() {
  const { prefs, savePrefs } = useData();
  const [form, setForm] = useState({ enabled: prefs.enabled, frequency: prefs.frequency });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try { await savePrefs(form); setError(""); setSaved(true); } catch (err) { setError(err.message); }
  };

  return (
    <>
      <PageHeader title="Preferencias" subtitle="Configura tus notificaciones." />
      <Card className="max-w-xl">
        <form onSubmit={submit} className="space-y-5">
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-sm font-bold text-navy">Notificaciones de posts y mensajes</span>
              <span className="text-xs text-muted">Avisos de plazos por vencer, posts vencidos, mensajes y comentarios.</span>
            </span>
            <input type="checkbox" role="switch" checked={form.enabled} onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))} className="size-5 accent-brand" />
          </label>
          <Field label="Frecuencia del resumen por correo">
            <select className={inputCls} value={form.frequency} onChange={(e) => setForm((f) => ({ ...f, frequency: e.target.value }))}>
              <option>Diario</option>
              <option>Semanal</option>
              <option>Nunca</option>
            </select>
          </Field>
          <ErrorText>{error}</ErrorText>
          <button className={btnPrimary}>Guardar preferencias</button>
        </form>
      </Card>
      <Modal open={saved} onClose={() => setSaved(false)} title="Preferencias guardadas" actions={<button className={btnPrimary} onClick={() => setSaved(false)}>OK</button>}>
        La configuración se guardó correctamente.
      </Modal>
    </>
  );
}