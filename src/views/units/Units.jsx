import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, ErrorText, Field, Modal, PageHeader, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useData } from "../../context/DataContext.jsx";

export default function Units() {
  const { units, unitId, myMemberships, selectUnit, joinUnit } = useData();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(null);

  // Solo las unidades donde el usuario tiene membresía.
  const mine = myMemberships
    .map((m) => ({ unit: units.find((u) => u.id === m.unitId), role: m.role }))
    .filter((x) => x.unit);

  const submit = async (e) => {
  e.preventDefault();
  try { setJoined(await joinUnit(code)); setCode(""); setError(""); } catch (err) { setError(err.message); }
};
const choose = async (id) => { await selectUnit(id); navigate("/posts"); };

  return (
    <>
      <PageHeader title="Unidades" subtitle="Selecciona tu hospital o únete a una nueva unidad." />
      <div className="space-y-6">
        <Card>
          <h3 className="font-bold text-navy">Mis unidades</h3>
          {mine.length === 0 ? (
            <p className="mt-3 rounded-md bg-surface px-4 py-6 text-center text-sm text-muted">
              Aún no perteneces a ninguna unidad. Ingresa el código de tu hospital más abajo.
            </p>
          ) : (
            <>
              <p className="mb-4 mt-1 text-sm text-muted">Elige la unidad con la que quieres trabajar.</p>
              <ul className="space-y-2">
                {mine.map(({ unit, role }) => (
                  <li key={unit.id} className="flex items-center justify-between gap-3 rounded-md bg-surface px-4 py-2.5">
                    <span className="text-sm font-semibold text-navy">
                      {unit.name}<span className="ml-2 text-xs font-normal text-muted">· {role}</span>
                    </span>
                    <button onClick={() => choose(unit.id)} className={`${btnPrimary} !px-4 !py-1.5 text-xs`}>
                      {unit.id === unitId ? "Seleccionada" : "Seleccionar"}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card>
          <h3 className="font-bold text-navy">Únete a una unidad</h3>
          <p className="mb-4 mt-1 text-sm text-muted">Introduce el código de tu hospital (4 letras y 4 números).</p>
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field label="Código de la unidad">
                <input className={inputCls} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ABCD-1234" maxLength={9} required />
              </Field>
            </div>
            <button className={`${btnPrimary} sm:w-40`}>Unirme</button>
          </form>
          <div className="mt-3"><ErrorText>{error}</ErrorText></div>
        </Card>
      </div>

      <Modal open={!!joined} onClose={() => setJoined(null)} title="Te uniste a la unidad" actions={<button className={btnPrimary} onClick={() => setJoined(null)}>OK</button>}>
        Ahora tienes acceso a {joined?.name}.
      </Modal>
    </>
  );
}