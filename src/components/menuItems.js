import { Building2, ClipboardList, MessageCircle, MessagesSquare, Settings2, UserRound, SlidersHorizontal } from "lucide-react";

// Fuente única del menú lateral.
export const menuItems = [
  { name: "Unidades", href: "/units", icon: Building2, needsUnit: false },
  { name: "Preferencias", href: "/preferences", icon: Settings2, needsUnit: false },
  { name: "Perfil", href: "/profile", icon: UserRound, needsUnit: false },
  { name: "Posts", href: "/posts", icon: ClipboardList, needsUnit: true },
  { name: "Comentarios", href: "/comments", icon: MessageCircle, needsUnit: true },
  { name: "Chats", href: "/chats", icon: MessagesSquare, needsUnit: true },
    { name: "Configuración de la unidad", href: "/unit-settings", icon: SlidersHorizontal, needsUnit: true, chiefOnly: true },
];