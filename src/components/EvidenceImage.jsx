import { useEffect, useState } from "react";
import { useData } from "../context/DataContext.jsx";

const box = "rounded-md bg-surface px-3 py-6 text-center text-sm text-muted";

export default function EvidenceImage({ path, className = "max-h-72 rounded-md object-cover" }) {
  const { evidenceUrl } = useData();
  const [state, setState] = useState({ path: null, url: null });

  useEffect(() => {
    let cancelled = false;
    evidenceUrl(path).then((url) => { if (!cancelled) setState({ path, url }); });
    return () => { cancelled = true; };
  }, [path, evidenceUrl]);

  if (state.path !== path) return <p className={box}>Cargando foto…</p>;
  if (!state.url) return <p className={box}>No se pudo cargar la foto.</p>;
  return <img src={state.url} alt="Evidencia" className={className} />;
}