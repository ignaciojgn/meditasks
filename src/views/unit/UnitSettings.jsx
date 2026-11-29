import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Copy, Shuffle } from "lucide-react";
import { Card, ErrorText, Field, Modal, PageHeader, btnPrimary, btnSoft, inputCls } from "../../components/ui.jsx";
import { useData } from "../../context/DataContext.jsx";
import { UNIT_CODE_FORMAT, randomUnitCode } from "../../lib/unitCode.js";

const okBox = "rounded-md bg-emerald-100 px-3 py-2 text-sm text-emerald-800";

export default function UnitSettings() {
  const { unit, myRole, updateUnitName, getUnitCode, updateUnitCode } = useData();
  const [name, setName] = useState(unit?.name ?? "");
  const [nameMsg, setNameMsg] = useState({ ok: "", error: "" });
  const [currentCode, setCurrentCode] = useState(null); // null = cargando
  const [newCode, setNewCode] = useState("");
  const [codeMsg, setCodeMsg] = useState({ ok: "", error: "" });
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getUnitCode()
      .then((c) => { if (!cancelled) setCurrentCode(c); })
      .catch(() => { if (!cancelled) setCurrentCode(""); });
    return () => { cancelled = true; };
  }, [getUnitCode]);

  // Solo la jefatura de la unidad entra aquí
  if (myRole !== "jefatura") return <Navigate to="/posts" replace />;

  const nameDirty = name.trim() !== unit.name;
  const codeValid = UNIT_CODE_FORMAT.test(newCode);
  const codeChanged = newCode !== currentCode;

  const saveName = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await updateUnitName(name.trim()); setNameMsg({ ok: "Nombre actualizado.", error: "" }); }
    catch (err) { setNameMsg({ ok: "", error: err.message }); }
    finally { setBusy(false); }
  };

  const saveCode = async () => {
    setConfirm(false);
    setBusy(true);
    try {
      const saved = await updateUnitCode(newCode);
      setCurrentCode(saved);
      setNewCode("");
      setCodeMsg({ ok: "Código actualizado. Compártelo solo con quien deba unirse.", error: "" });
    } catch (err) { setCodeMsg({ ok: "", error: err.message }); }
    finally { setBusy(false); }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(currentCode); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* sin permiso para copiar */ }
  };

  return (
    <>
      <PageHeader title="Configuración de la unidad" subtitle={`Solo la jefatura de ${unit.name} ve esta sección.`} />

      <div className="space-y-6">
        <Card>
          <h3 className="font-bold text-navy">Nombre de la unidad</h3>
          <form onSubmit={saveName} className="mt-3 space-y-3">
            <Field label="Nombre">
              <input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setNameMsg({ ok: "", error: "" }); }} maxLength={80} required />
            </Field>
            <ErrorText>{nameMsg.error}</ErrorText>
            {nameMsg.ok && <p className={okBox}>{nameMsg.ok}</p>}
            <button disabled={busy || !nameDirty || name.trim().length < 3} className={btnPrimary}>Guardar nombre</button>
          </form>
        </Card>

        <Card>
          <h3 className="font-bold text-navy">Código de la unidad</h3>
          <p className="mt-1 text-sm text-muted">Es el código que usan las personas nuevas para unirse. Cambiarlo no saca a quienes ya pertenecen a la unidad.</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-surface px-4 py-3">
            <span className="font-mono text-2xl font-bold tracking-widest text-navy">{currentCode === null ? "…" : currentCode || "—"}</span>
            {currentCode && (
              <button type="button" onClick={copy} className={`${btnSoft} !px-3 !py-1.5 text-xs`}>
                <Copy className="size-3.5" /> {copied ? "Copiado" : "Copiar"}
              </button>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <Field label="Nuevo código">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className={`${inputCls} font-mono uppercase tracking-widest`}
                  value={newCode}
                  onChange={(e) => { setNewCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "")); setCodeMsg({ ok: "", error: "" }); }}
                  placeholder="ABCD-1234"
                  maxLength={9}
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="button" onClick={() => { setNewCode(randomUnitCode()); setCodeMsg({ ok: "", error: "" }); }} className={`${btnSoft} sm:shrink-0`}>
                  <Shuffle className="size-4" /> Generar aleatorio
                </button>
              </div>
            </Field>
            <p className="text-xs text-muted">Formato: 4 letras, un guion y 4 números. Evita códigos fáciles de adivinar (como el año o el nombre del hospital): quien lo adivine podría unirse.</p>
            <ErrorText>{codeMsg.error}</ErrorText>
            {codeMsg.ok && <p className={okBox}>{codeMsg.ok}</p>}
            <button disabled={busy || !codeValid || !codeChanged} onClick={() => setConfirm(true)} className={btnPrimary}>Guardar código</button>
          </div>
        </Card>
      </div>

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="¿Cambiar el código?"
        actions={<><button className={btnSoft} onClick={() => setConfirm(false)}>Cancelar</button><button className={btnPrimary} onClick={saveCode}>Cambiar código</button></>}
      >
        El código actual ({currentCode}) dejará de funcionar para quienes quieran unirse. Quienes ya están en la unidad no se ven afectados.
      </Modal>
    </>
  );
}