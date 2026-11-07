import { CalendarDays, ClipboardList, FileText, House, Settings } from "lucide-react";

// Single source of truth for the left menu and the page name in the top bar.
// To add a view: create it, add a route in Routes.jsx, add one line here.
export const menuItems = [
  { name: "Inicio",     href: "/",         icon: House },
  { name: "Tareas",    href: "/tasks",    icon: ClipboardList },
  { name: "Calendario", href: "/calendar", icon: CalendarDays },
  { name: "Reportes",  href: "/reports",  icon: FileText },
  { name: "Configuración", href: "/settings", icon: Settings },
];
