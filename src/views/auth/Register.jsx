import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { ErrorText, Field, btnPrimary, inputCls } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");
    if (form.password !== form.confirm) return setError("Las contraseñas no coinciden.");
    try { await register(form); navigate("/units"); } catch (err) { setError(err.message); }
  };

  return (
    <>
      <p className="text-xs text-muted">¿Ya tienes una cuenta? <Link to="/auth/login" className="font-semibold text-brand hover:underline">Inicia sesión</Link></p>
      <div className="mt-3"><Logo className="text-3xl" /></div>
      <h1 className="mt-5 text-xl font-bold text-navy">Crear cuenta</h1>
      <form onSubmit={submit} className="mt-4 space-y-3.5">
        <Field label="Correo electrónico"><input type="email" className={inputCls} value={form.email} onChange={set("email")} required /></Field>
        <Field label="Nombre de usuario"><input className={inputCls} value={form.username} onChange={set("username")} required /></Field>
        <Field label="Contraseña"><input type="password" className={inputCls} value={form.password} onChange={set("password")} autoComplete="new-password" required /></Field>
        <Field label="Confirmar contraseña"><input type="password" className={inputCls} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" required /></Field>
        <ErrorText>{error}</ErrorText>
        <button className={`${btnPrimary} w-full`}>Registrarse</button>
      </form>
    </>
  );
}