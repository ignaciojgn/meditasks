import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

function ThemeToggle({ compact = false }) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-md border text-sm font-bold transition",
        "border-slate-300 bg-white px-3 py-2 text-slate-800 hover:border-teal-500 hover:text-teal-700",
        "dark:border-white/15 dark:bg-white/10 dark:text-slate-100 dark:hover:border-teal-300 dark:hover:text-teal-200",
        compact ? "size-10 p-0" : "",
      ].join(" ")}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      {!compact && <span>{isDark ? "modo claro" : " modo oscuro"}</span>}
    </button>
  );
}

export default ThemeToggle;
