import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { ErrorText, Field, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Login() {
  const { signIn, resendConfirmation } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(""); setInfo(""); setUnconfirmed(false);
    try { await signIn(form); navigate("/units"); }
    catch (err) { setError(err.message); setUnconfirmed(err.code === "email_not_confirmed"); }
    finally { setBusy(false); }
  };

  const resend = async () => {
    try { await resendConfirmation(form.email); setInfo("Te reenviamos el correo de confirmación."); setError(""); }
    catch (err) { setError(err.message); }
  };

  return (
    <>
      <p className="text-xs text-muted">¿No tienes una cuenta? <Link to="/auth/register" className="font-semibold text-brand hover:underline">Regístrate</Link></p>
      <div className="mt-3"><Logo className="text-3xl" /></div>
      <h1 className="mt-6 text-xl font-bold text-navy">Bienvenido de nuevo</h1>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Field label="Correo electrónico"><input type="email" className={inputCls} value={form.email} onChange={set("email")} autoComplete="email" required /></Field>
        <Field label="Contraseña"><input type="password" className={inputCls} value={form.password} onChange={set("password")} autoComplete="current-password" required /></Field>
        <Link to="/auth/forgot" className="block text-right text-xs font-semibold text-brand hover:underline">¿Olvidaste tu contraseña?</Link>
        <ErrorText>{error}</ErrorText>
        {info && <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{info}</p>}
        {unconfirmed && <button type="button" onClick={resend} className="text-sm font-semibold text-brand hover:underline">Reenviar correo de confirmación</button>}
        <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Entrando…" : "Acceder"}</button>
      </form>
    </>
  );
}