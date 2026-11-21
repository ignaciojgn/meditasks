import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button onClick={toggle} aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"} className="rounded-full p-2 text-navy hover:bg-slate-100">
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}