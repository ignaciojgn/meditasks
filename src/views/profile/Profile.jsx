import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import Avatar from "../../components/Avatar.jsx";
import { Card, ErrorText, Field, Modal, PageHeader, btnPrimary, btnSoft, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";

const PHONE_OK = /^\+?[\d\s-]{8,16}$/;

// Fila de la lista del equipo (solo la ve la jefatura).
function MemberRow({ member }) {
  const { user } = useAuth();
  const { setMemberCargo } = useData();
  const [cargo, setCargo] = useState(member.cargo ?? "");
  const [msg, setMsg] = useState("");
  const dirty = cargo.trim() !== (member.cargo ?? "");
  // La jefatura no puede cambiar el cargo de otra jefatura (sí el suyo propio)
  const locked = member.role === "jefatura" && member.id !== user.id;

  const save = async () => {
    try { await setMemberCargo(member.id, cargo); setMsg("Guardado"); } catch (err) { setMsg(err.message); }
  };

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar user={member} />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-navy">{member.name}</p>
          <p className="text-xs text-muted">{member.role === "jefatura" ? "Jefatura" : "Funcionario"}{member.phone && ` · ${member.phone}`}</p>
        </div>
      </div>
      {locked ? (
        <p className="text-sm text-muted sm:w-64" title="No puedes cambiar el cargo de otra jefatura">
          {member.cargo || "—"} <span className="text-xs">· solo lectura</span>
        </p>
      ) : (
        <div className="flex items-center gap-2">
          <input
            className={`${inputCls} sm:w-48`}
            value={cargo}
            onChange={(e) => { setCargo(e.target.value); setMsg(""); }}
            aria-label={`Cargo de ${member.name}`}
          />
          <button type="button" disabled={!dirty} onClick={save} className={`${btnSoft} !px-3`}>Guardar</button>
        </div>
      )}
      {msg && <p className="text-xs text-muted sm:w-24">{msg}</p>}
    </li>
  );
}

export default function Profile() {
  const { user, updateProfile, setProfilePhoto, removeProfilePhoto } = useAuth();
  const { myRole, unitMembers, unit } = useData();
  const isChief = myRole === "jefatura";
  const me = unitMembers.find((m) => m.id === user.id);
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? "" });
  const [error, setError] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const photoAction = async (fn) => {
    setPhotoBusy(true);
    try { await fn(); setError(""); } catch (err) { setError(err.message); } finally { setPhotoBusy(false); }
  };
  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permite elegir el mismo archivo otra vez
    if (!file) return;
    await photoAction(() => setProfilePhoto(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    const phone = form.phone.trim();
    if (phone && !PHONE_OK.test(phone)) return setError("Teléfono no válido. Ejemplo: +56 9 1234 5678");
    try {
      await updateProfile({ name: form.name.trim(), phone });
      setError("");
      setSaved(true);
    } catch (err) { setError(err.message); }
  };

  return (
    <>
      <PageHeader title="Mi perfil" />
      <Card className="mx-auto max-w-md">
        <div className="flex flex-col items-center">
          <Avatar user={user} size="size-24" />
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={photoBusy} onClick={() => fileRef.current.click()} className={btnSoft}>
              <ImagePlus className="size-4" />{photoBusy ? "Guardando…" : user.photoPath ? "Cambiar foto" : "Añadir foto"}
            </button>
            {user.photoPath && (
              <button type="button" disabled={photoBusy} onClick={() => photoAction(removeProfilePhoto)} className={btnSoft} aria-label="Quitar foto">
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
          <p className="mt-3 font-bold text-navy">{user.username}</p>
          <p className="text-xs text-muted">{user.email}</p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Nombre"><input className={inputCls} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required /></Field>
          <Field label="Teléfono">
            <input type="tel" className={inputCls} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+56 9 1234 5678" />
          </Field>
          <Field label="Cargo">
            <input className={`${inputCls} cursor-not-allowed opacity-70`} value={me?.cargo ?? user.cargo ?? ""} disabled readOnly />
            <span className="mt-1 block text-xs text-muted">
              {isChief ? "Puedes editar los cargos en la lista del equipo, más abajo." : "Solo la jefatura puede modificar el cargo."}
            </span>
          </Field>
          <ErrorText>{error}</ErrorText>
          <button className={`${btnPrimary} w-full`}>Guardar cambios</button>
        </form>
      </Card>

      {isChief && (
        <Card className="mx-auto mt-6 max-w-3xl">
          <h3 className="font-bold text-navy">Equipo de {unit?.name}</h3>
          <p className="mb-2 mt-1 text-sm text-muted">Como jefatura puedes definir el cargo de cada integrante de tu unidad.</p>
          <ul className="divide-y divide-slate-100">
            {unitMembers.map((m) => <MemberRow key={m.id} member={m} />)}
          </ul>
        </Card>
      )}

      <Modal open={saved} onClose={() => setSaved(false)} title="Perfil guardado" actions={<button className={btnPrimary} onClick={() => setSaved(false)}>OK</button>}>
        Tus datos se guardaron correctamente.
      </Modal>
    </>
  );
}