const now = Date.now();
const ago = (min) => new Date(now - min * 60000).toISOString();
const daysAgo = (d) => new Date(now - d * 86400000).toISOString();

export const seedUsers = [
  { id: "u1", email: "emanuel@hospital.cl", username: "Emanuel", password: "demo1234", name: "Emanuel", cargo: "Enfermero" },
  { id: "u2", email: "carol@hospital.cl", username: "Carol", password: "demo1234", name: "Carol", cargo: "Enfermera" },
  { id: "u3", email: "maria@hospital.cl", username: "Maria", password: "demo1234", name: "María", cargo: "Administrativa" },
  { id: "u4", email: "javier@hospital.cl", username: "Javier", password: "demo1234", name: "Javier", cargo: "Técnico" },
];

export const seedUnits = [
  { id: 1, name: "Hospital 1", code: "HSCL-1976" },
  { id: 2, name: "Hospital 2", code: "HEPU-2031" },
  { id: 3, name: "Hospital 3", code: "HLCM-1888" },
];

// El rol vive aquí (no en users): una persona puede tener roles distintos en unidades distintas.
export const seedMemberships = [
  { userId: "u1", unitId: 1, role: "funcionario" },
  { userId: "u2", unitId: 1, role: "funcionario" },
  { userId: "u3", unitId: 1, role: "jefatura" },
  { userId: "u4", unitId: 1, role: "funcionario" },
];

// Post de trabajo (antes "tarea"). El plazo corre desde que se publica: dueAt = createdAt + duración.
// status: "pending" (sin responsable) | "in_progress" (tomado) | "completed"
const mk = (n, title, objective, minAgo, durationMinutes, authorId = "u3", extra = {}) => {
  const created = now - minAgo * 60000;
  return {
    id: `p${n}`, unitId: 1, authorId, title, objective, status: "pending", assigneeId: null,
    durationMinutes, createdAt: new Date(created).toISOString(),
    dueAt: new Date(created + durationMinutes * 60000).toISOString(),
    warningSentAt: null, overdueSentAt: null, completedAt: null, photo: null, ...extra,
  };
};

export const seedPosts = [
  mk(1, "Mantenimiento de maquinaria médica", "Verificar el funcionamiento del equipo y registrar el resultado de la revisión.", 15, 240),
  mk(2, "Revisión de paciente · Sala 1B", "Control de signos vitales y registro en ficha.", 50, 60, "u2"),
  mk(3, "Conteo de medicamentos", "Contar stock de medicamentos controlados y firmar planilla.", 20, 120),
  mk(4, "Revisión de inventario", "Cotejar inventario físico con el sistema.", 30, 480, "u3", { status: "in_progress", assigneeId: "u2" }),
  mk(5, "Limpieza de sala 4C", "Coordinar limpieza terminal de la sala 4C.", 95, 60),
  mk(6, "Control de suministros", "Revisar insumos de curación y reponer faltantes.", 10, 180),
  mk(7, "Revisión de equipos · Sala 2A", "Revisar monitores y bombas de infusión.", 100, 120, "u1"),
  mk(8, "Control de insumos · Sala 3B", "Verificar insumos básicos de la sala.", 5, 300),
  mk(9, "Verificación de camillas", "Revisar frenos y estado general de camillas.", 40, 480),
  mk(10, "Revisión de botiquines", "Reponer botiquines de cada piso.", 200, 240),
  mk(11, "Control de material estéril", "Revisar fechas de vencimiento de material estéril.", 25, 90),
  mk(12, "Inventario de equipos", "Actualizar planilla de equipos por sala.", 2, 600),
];

// Comentario (antes "post"): mensaje dirigido a jefatura. Solo jefatura responde y lo marca resuelto.
export const seedComments = [
  {
    id: "c1", unitId: 1, authorId: "u2", room: "Sala 4C",
    text: "La sala 4C requiere limpieza urgente: hay un derrame en el pasillo.",
    status: "open", replies: [], resolvedAt: null, resolvedBy: null, createdAt: ago(120),
  },
  {
    id: "c2", unitId: 1, authorId: "u1", room: "Maquinaria",
    text: "El monitor de la sala 2A muestra una alarma intermitente.",
    status: "resolved",
    replies: [{ id: "r1", authorId: "u3", text: "El técnico revisó el equipo y lo reemplazó.", createdAt: ago(300) }],
    resolvedAt: ago(290), resolvedBy: "u3", createdAt: ago(600),
  },
];

export const seedMessages = [
  { id: "m1", unitId: 1, fromId: "u1", toId: "u2", text: "Oye, ¿cómo va el envío?", createdAt: daysAgo(3) },
  { id: "m2", unitId: 1, fromId: "u2", toId: "u1", text: "Bien, de momento. ¿Llegará para el lunes?", createdAt: daysAgo(3) },
  { id: "m3", unitId: 1, fromId: "u3", toId: "u1", text: "Gracias por la actualización.", createdAt: daysAgo(5) },
  { id: "m4", unitId: 1, fromId: "u4", toId: "u1", text: "Revisaré el equipo.", createdAt: daysAgo(6) },
];