import { useState } from "react";
import { FastForward, RotateCcw } from "lucide-react";
import { useData } from "../context/DataContext.jsx";

const STEPS = [[15, "15 min"], [30, "30 min"], [60, "1 hora"], [120, "2 horas"], [240, "4 horas"]];
const btn = "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50";

// Solo aparece en unidades marcadas como demostración y para la jefatura. Sirve para mostrar cómo cambian
// el semáforo y los avisos sin esperar horas de verdad.
export default function DemoClock({ onError }) {
  const { unit, myRole, advanceDemoTime, resetDemoTime } = useData();
  const [step, setStep] = useState(15);
  const [busy, setBusy] = useState(false);
  if (!unit?.demo || myRole !== "jefatura") return null;

  const run = async (fn) => {
    setBusy(true);
    try { await fn(); onError?.(""); } catch (err) { onError?.(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-amber-500 bg-amber-100 px-3 py-2">
      <span className="text-xs font-bold text-amber-800">Modo demo</span>
      <select
        value={step}
        onChange={(e) => setStep(Number(e.target.value))}
        aria-label="Cuánto avanzar"
        className="rounded-md border border-amber-500/50 bg-card px-2 py-1.5 text-xs text-ink"
      >
        {STEPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <button disabled={busy} onClick={() => run(() => advanceDemoTime(step))} className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
        <FastForward className="size-3.5" /> Avanzar tiempo
      </button>
      <button disabled={busy} onClick={() => run(resetDemoTime)} className={`${btn} bg-card text-navy ring-1 ring-amber-500/50 hover:bg-slate-50`}>
        <RotateCcw className="size-3.5" /> Reiniciar
      </button>
    </div>
  );
}