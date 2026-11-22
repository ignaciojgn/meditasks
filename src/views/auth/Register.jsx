import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { ErrorText, Field, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const USERNAME_OK = /^[A-Za-z0-9._-]{3,30}$/;

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirm: "" });
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!USERNAME_OK.test(form.username.trim())) return setError("El nombre de usuario debe tener de 3 a 30 caracteres: letras, números, punto, guion o guion bajo.");
    if (form.password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
    if (form.password !== form.confirm) return setError("Las contraseñas no coinciden.");
    if (!accepted) return setError("Debes aceptar el aviso de privacidad para registrarte.");
    setBusy(true); setError("");
    try { await register(form); setSentTo(form.email.trim()); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (sentTo) {
    return (
      <>
        <Logo className="text-3xl" />
        <h1 className="mt-6 text-xl font-bold text-navy">Revisa tu correo</h1>
        <p className="mt-2 text-sm text-muted">
          Enviamos un mensaje de confirmación a <b className="text-ink">{sentTo}</b>. Ábrelo y pulsa el enlace para activar tu cuenta. Si no lo ves, revisa la carpeta de spam.
        </p>
        <p className="mt-3 text-sm text-muted">Si ya tenías una cuenta con ese correo, simplemente inicia sesión.</p>
        <Link to="/auth/login" className={`${btnPrimary} mt-6 w-full`}>Ir a iniciar sesión</Link>
      </>
    );
  }

  return (
    <>
      <p className="text-xs text-muted">¿Ya tienes una cuenta? <Link to="/auth/login" className="font-semibold text-brand hover:underline">Inicia sesión</Link></p>
      <div className="mt-3"><Logo className="text-3xl" /></div>
      <h1 className="mt-5 text-xl font-bold text-navy">Crear cuenta</h1>
      <form onSubmit={submit} className="mt-4 space-y-3.5">
        <Field label="Correo electrónico"><input type="email" className={inputCls} value={form.email} onChange={set("email")} autoComplete="email" required /></Field>
        <Field label="Nombre de usuario"><input className={inputCls} value={form.username} onChange={set("username")} autoComplete="username" maxLength={30} required /></Field>
        <Field label="Contraseña"><input type="password" className={inputCls} value={form.password} onChange={set("password")} autoComplete="new-password" required /></Field>
        <Field label="Confirmar contraseña"><input type="password" className={inputCls} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" required /></Field>
        <label className="flex items-start gap-2 text-xs text-muted">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand" />
          <span>
            He leído y acepto el{" "}
            <Link to="/privacidad" target="_blank" rel="noopener" className="font-semibold text-brand hover:underline">aviso de privacidad</Link>.
          </span>
        </label>
        <ErrorText>{error}</ErrorText>
        <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Creando cuenta…" : "Registrarse"}</button>
      </form>
    </>
  );
}