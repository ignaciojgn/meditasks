import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { ErrorText, Field, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try { await signIn(form); navigate("/units"); } catch (err) { setError(err.message); }
  };

  return (
    <>
      <p className="text-xs text-muted">¿No tienes una cuenta? <Link to="/auth/register" className="font-semibold text-brand hover:underline">Regístrate</Link></p>
      <div className="mt-3"><Logo className="text-3xl" /></div>
      <h1 className="mt-6 text-xl font-bold text-navy">Bienvenido de nuevo</h1>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Field label="Nombre de usuario"><input className={inputCls} value={form.username} onChange={set("username")} autoComplete="username" required /></Field>
        <Field label="Contraseña"><input type="password" className={inputCls} value={form.password} onChange={set("password")} autoComplete="current-password" required /></Field>
        <ErrorText>{error}</ErrorText>
        <button className={`${btnPrimary} w-full`}>Acceder</button>
      </form>
      <p className="mt-5 text-xs text-muted">Demo: usuario <b>Emanuel</b> · contraseña <b>demo1234</b></p>
    </>
  );
}