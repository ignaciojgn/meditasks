import { createContext, useContext, useEffect, useState } from "react";

const THEME_STORAGE_KEY = "theme";

export const THEMES = [
  { id: "light", label: "Light", dark: false },
  { id: "dark",  label: "Dark",  dark: true },
];

const ThemeContext = createContext(null);

// Saved choice first, then the operating system preference.
function getInitialTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (THEMES.some((t) => t.id === saved)) return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Tailwind's dark: classes react to the "dark" class on <html>.
function applyTheme(themeId) {
  const meta = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const root = document.documentElement;
  root.setAttribute("data-theme", meta.id);
  root.classList.toggle("dark", meta.dark);
  root.style.colorScheme = meta.dark ? "dark" : "light";
  localStorage.setItem(THEME_STORAGE_KEY, meta.id);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
