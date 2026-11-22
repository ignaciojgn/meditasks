import logo from "../assets/logo.png";

// El ancho por defecto es 15 rem; la altura se ajusta sola según la proporción del logo.
export default function Logo({ className = "" }) {
  return <img src={logo} alt="Meditasks" className={`h-auto w-60 max-w-full ${className}`} />;
}