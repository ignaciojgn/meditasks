import { useEffect, useState } from "react";

export const WARNING_RATIO = 0.8; // se pone amarillo al consumir el 80 % del tiempo

// "green" | "yellow" | "red" | "done"
export function postLight(post, now = Date.now()) {
  if (post.status === "completed") return "done";
  const created = new Date(post.createdAt).getTime();
  const due = new Date(post.dueAt).getTime();
  if (now >= due) return "red";
  if (now >= created + (due - created) * WARNING_RATIO) return "yellow";
  return "green";
}

export const LIGHT_STYLE = {
  green: { label: "En plazo", dot: "bg-emerald-500", bar: "border-l-emerald-500", chip: "bg-emerald-100 text-emerald-800" },
  yellow: { label: "Por vencer", dot: "bg-amber-500", bar: "border-l-amber-500", chip: "bg-amber-100 text-amber-800" },
  red: { label: "Vencido", dot: "bg-red-500", bar: "border-l-red-500", chip: "bg-red-100 text-red-700" },
  done: { label: "Completado", dot: "bg-slate-400", bar: "border-l-slate-400", chip: "bg-slate-100 text-slate-600" },
};

// Devuelve la hora actual y la refresca cada `ms`, para que los colores cambien solos.
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}