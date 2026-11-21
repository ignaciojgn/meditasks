export const STATUS_LABEL = { pending: "Pendiente", in_progress: "En curso", completed: "Completada" };

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString("es-CL", { day: "2-digit", month: "2-digit", year: "2-digit" });
}
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString("es-CL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}
export function timeAgo(iso) {
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return "Ahora";
  if (m < 60) return `Hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `Hace ${h} h`;
  return formatDate(iso);
}
// "vence en 25 min" / "venció hace 10 min"
export function dueLabel(iso) {
  const m = Math.round((new Date(iso) - Date.now()) / 60000);
  const abs = Math.abs(m);
  const txt = abs >= 60 ? `${Math.floor(abs / 60)} h ${abs % 60} min` : `${abs} min`;
  return m >= 0 ? `vence en ${txt}` : `venció hace ${txt}`;
}