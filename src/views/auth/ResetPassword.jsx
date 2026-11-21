import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { ErrorText, Field, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

// Se llega aquí desde el enlace del correo: Supabase deja una sesión de recuperación y esta pantalla fija la nueva contraseña.
export default function ResetPassword() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (loading) return <p className="py-6 text-center text-sm text-muted">Verificando enlace…</p>;

  if (!user) {
    return (
      <>
        <Logo className="text-3xl" />
        <h1 className="mt-6 text-xl font-bold text-navy">Enlace no válido</h1>
        <p className="mt-2 text-sm text-muted">El enlace venció o ya fue usado. Pide uno nuevo para crear tu contraseña.</p>
        <Link to="/auth/forgot" className={`${btnPrimary} mt-6 w-full`}>Pedir un enlace nuevo</Link>
      </>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
    if (form.password !== form.confirm) return setError("Las contraseñas no coinciden.");
    setBusy(true); setError("");
    try { await updatePassword(form.password); setDone(true); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (done) {
    return (
      <>
        <Logo className="text-3xl" />
        <h1 className="mt-6 text-xl font-bold text-navy">Contraseña actualizada</h1>
        <p className="mt-2 text-sm text-muted">Ya puedes usar tu nueva contraseña.</p>
        <button onClick={() => navigate("/units")} className={`${btnPrimary} mt-6 w-full`}>Continuar</button>
      </>
    );
  }

  return (
    <>
      <Logo className="text-3xl" />
      <h1 className="mt-6 text-xl font-bold text-navy">Nueva contraseña</h1>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Field label="Nueva contraseña"><input type="password" className={inputCls} value={form.password} onChange={set("password")} autoComplete="new-password" required /></Field>
        <Field label="Confirmar contraseña"><input type="password" className={inputCls} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" required /></Field>
        <ErrorText>{error}</ErrorText>
        <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Guardando…" : "Guardar contraseña"}</button>
      </form>
    </>
  );
}