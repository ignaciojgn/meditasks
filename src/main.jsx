import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { DataProvider } from "./context/DataContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import "./index.css";

// Limpieza única de datos de versiones anteriores de la demo (tareas, posts viejos, códigos,
// y notificaciones con los tipos antiguos). Solo corre una vez por navegador.
try {
  if (localStorage.getItem("mt-schema") !== "3") {
    ["mt-tasks", "mt-posts", "mt-comments", "mt-codes", "mt-units", "mt-notifs"].forEach((k) => localStorage.removeItem(k));
    localStorage.setItem("mt-schema", "3");
  }
} catch { /* sin acceso a localStorage: ignorar */ }

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <App />
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);