import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { ErrorText, Field, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await requestPasswordReset(email); setSent(true); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (sent) {
    return (
      <>
        <Logo className="text-3xl" />
        <h1 className="mt-6 text-xl font-bold text-navy">Revisa tu correo</h1>
        <p className="mt-2 text-sm text-muted">
          Si <b className="text-ink">{email.trim()}</b> está registrado, te enviamos un enlace para crear una nueva contraseña. Puede tardar unos minutos; revisa también el spam.
        </p>
        <Link to="/auth/login" className={`${btnPrimary} mt-6 w-full`}>Volver a iniciar sesión</Link>
      </>
    );
  }

  return (
    <>
      <p className="text-xs text-muted"><Link to="/auth/login" className="font-semibold text-brand hover:underline">← Volver a iniciar sesión</Link></p>
      <div className="mt-3"><Logo className="text-3xl" /></div>
      <h1 className="mt-6 text-xl font-bold text-navy">Recuperar contraseña</h1>
      <p className="mt-1 text-sm text-muted">Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.</p>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Field label="Correo electrónico"><input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
        <ErrorText>{error}</ErrorText>
        <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Enviando…" : "Enviar enlace"}</button>
      </form>
    </>
  );
}