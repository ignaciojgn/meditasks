import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { btnPrimary, btnSoft } from "../../components/ui.jsx";

export default function Welcome() {
  return (
    <div className="py-4">
      <Logo className="text-4xl" />
      <h1 className="mt-12 text-2xl font-bold text-navy">¡Bienvenido!</h1>
      <p className="mt-1 text-sm text-muted">Coordinación y comunicación hospitalaria</p>
      <div className="mt-8 space-y-3">
        <Link to="/auth/login" className={`${btnPrimary} w-full`}>Iniciar sesión</Link>
        <Link to="/auth/register" className={`${btnSoft} w-full`}>Registrarse</Link>
      </div>
    </div>
  );
}