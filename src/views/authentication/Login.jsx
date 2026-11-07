import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import PasswordInput from "./components/PasswordInput.jsx";
import TextInput from "./components/TextInput.jsx";

function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    await signIn(form);
    navigate("/");
  };

  return (
    <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:p-8">
      <div className="grid size-12 place-items-center rounded-md bg-teal-600 text-lg font-black text-white">M</div>
      <h1 className="mt-6 text-3xl font-black text-slate-950 dark:text-white">Meditasks</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Accede para continuar. Login de prueba: Cualquier Email y contraseña funcionan.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <TextInput
          label="Email"
          type="email"
          icon={Mail}
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          placeholder="tu@ejemplo.com"
          required
        />
        <PasswordInput
          label="Contraseña"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
          placeholder="Tu contraseña"
          required
        />
        <button
          type="submit"
          className="w-full rounded-md bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-700 dark:bg-teal-300 dark:text-slate-950 dark:hover:bg-teal-200"
        >
          Acceder
        </button>
      </form>
    </div>
  );
}

export default Login;
