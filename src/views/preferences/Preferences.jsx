import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, ErrorText, Modal, PageHeader, btnPrimary } from "../../components/ui.jsx";
import { useData } from "../../context/DataContext.jsx";

export default function Preferences() {
  const { prefs, savePrefs } = useData();
  const [enabled, setEnabled] = useState(prefs.enabled);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    try { await savePrefs({ enabled }); setError(""); setSaved(true); } catch (err) { setError(err.message); }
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
            <input type="checkbox" role="switch" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="size-5 accent-brand" />
          </label>
          <ErrorText>{error}</ErrorText>
          <button className={btnPrimary}>Guardar preferencias</button>
        </form>
      </Card>
      <p className="mt-6 text-sm">
        <Link to="/privacidad" className="font-semibold text-brand hover:underline">Aviso de privacidad</Link>
      </p>
      <Modal open={saved} onClose={() => setSaved(false)} title="Preferencias guardadas" actions={<button className={btnPrimary} onClick={() => setSaved(false)}>OK</button>}>
        La configuración se guardó correctamente.
      </Modal>
    </>
  );
}