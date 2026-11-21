import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useAuth } from "./AuthContext.jsx";
import usePersistentState from "../lib/usePersistentState.js";
import { WARNING_RATIO } from "../lib/deadline.js";
import { seedComments, seedMemberships, seedMessages, seedPosts, seedUnits } from "../data/seed.js";

// Capa de datos de DEMO. Cada función corresponde a un endpoint del backend (docs/BACKEND.md).
const DataContext = createContext(null);
const uid = () => crypto.randomUUID();
const CODE_FORMAT = /^[A-Z]{4}-\d{4}$/; // 4 letras, guion, 4 números (ej. HSCL-1976)

export function DataProvider({ children }) {
  const { user, users, updateUser } = useAuth();
  const units = seedUnits;
  const [memberships, setMemberships] = usePersistentState("mt-memberships", seedMemberships);
  const [posts, setPosts] = usePersistentState("mt-posts-v2", seedPosts);
  const [comments, setComments] = usePersistentState("mt-comments-v2", seedComments);
  const [messages, setMessages] = usePersistentState("mt-messages", seedMessages);
  const [notifications, setNotifications] = usePersistentState("mt-notifs", []);
  const [prefs, setPrefs] = usePersistentState("mt-prefs", {});
  const [unitIds, setUnitIds] = usePersistentState("mt-unit-sel", {}); // userId -> unidad activa

  const unitId = user ? unitIds[user.id] ?? null : null;
  const unit = units.find((u) => u.id === unitId) ?? null;
  const myMemberships = memberships.filter((m) => m.userId === user?.id);
  const myRole = myMemberships.find((m) => m.unitId === unitId)?.role ?? null;
  const myPrefs = { enabled: true, frequency: "Diario", ...(prefs[user?.id] ?? {}) };

  const userName = useCallback((id) => users.find((u) => u.id === id), [users]);
  const unitMembers = useMemo(
    () => memberships.filter((m) => m.unitId === unitId).map((m) => ({ ...users.find((u) => u.id === m.userId), role: m.role })).filter((m) => m.id),
    [memberships, users, unitId],
  );

  // `extra.key` evita duplicados (un mismo aviso no se crea dos veces).
  const notify = useCallback((toId, type, content, extra = {}) => {
    setNotifications((list) => {
      if (extra.key && list.some((n) => n.key === extra.key)) return list;
      return [{ id: uid(), toId, type, content, read: false, createdAt: new Date().toISOString(), ...extra }, ...list];
    });
  }, [setNotifications]);

  // ---- Unidades
  const selectUnit = (id) => setUnitIds((m) => ({ ...m, [user.id]: id }));
  const joinUnit = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!CODE_FORMAT.test(code)) throw new Error("El código debe tener 4 letras, un guion y 4 números (ej. HSCL-1976).");
    const target = units.find((u) => u.code === code);
    if (!target) throw new Error("No existe ninguna unidad con ese código.");
    if (memberships.some((m) => m.userId === user.id && m.unitId === target.id)) throw new Error("Ya perteneces a esa unidad.");
    setMemberships((l) => [...l, { userId: user.id, unitId: target.id, role: "funcionario" }]);
    return target;
  };
  const setMemberCargo = (userId, cargo) => {
    if (myRole !== "jefatura") throw new Error("Solo la jefatura puede cambiar cargos.");
    if (!unitMembers.some((m) => m.id === userId)) throw new Error("Esa persona no pertenece a tu unidad.");
    if (!cargo.trim()) throw new Error("El cargo no puede quedar vacío.");
    updateUser(userId, { cargo: cargo.trim() });
  };

  // ---- Posts (antes "tareas")
  const unitPosts = posts.filter((p) => p.unitId === unitId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const canManage = (post) => myRole === "jefatura" || post.authorId === user?.id;

  const createPost = ({ title, objective, durationMinutes }) => {
    const created = Date.now();
    const post = {
      id: uid(), unitId, authorId: user.id, title, objective, status: "pending", assigneeId: null,
      durationMinutes, createdAt: new Date(created).toISOString(),
      dueAt: new Date(created + durationMinutes * 60000).toISOString(),
      warningSentAt: null, overdueSentAt: null, completedAt: null, photo: null,
    };
    setPosts((l) => [post, ...l]);
    return post;
  };
  const updatePost = (id, patch) => setPosts((l) => l.map((p) => {
    if (p.id !== id) return p;
    const next = { ...p, ...patch };
    if (patch.durationMinutes !== undefined && patch.durationMinutes !== p.durationMinutes) {
      // Cambiar la duración recalcula el plazo desde la publicación y reinicia los avisos.
      next.dueAt = new Date(new Date(p.createdAt).getTime() + patch.durationMinutes * 60000).toISOString();
      next.warningSentAt = null;
      next.overdueSentAt = null;
    }
    return next;
  }));
  const deletePost = (id) => setPosts((l) => l.filter((p) => p.id !== id));

  // Cualquier integrante se asigna el post: nadie lo asigna a otra persona.
  const takePost = (id) => {
    const post = posts.find((p) => p.id === id);
    if (!post || post.status !== "pending") throw new Error("Este post ya fue tomado.");
    updatePost(id, { status: "in_progress", assigneeId: user.id });
    if (post.authorId !== user.id) notify(post.authorId, "sistema", `${user.name} tomó «${post.title}».`);
  };
  const releasePost = (id) => {
    const post = posts.find((p) => p.id === id);
    if (!post || post.status !== "in_progress") return;
    if (post.assigneeId !== user.id && myRole !== "jefatura") throw new Error("Solo quien tomó el post puede soltarlo.");
    updatePost(id, { status: "pending", assigneeId: null });
  };
  const completePost = (id) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    if (post.assigneeId !== user.id && myRole !== "jefatura") throw new Error("Solo quien tomó el post puede completarlo.");
    if (!post.photo) throw new Error("Adjunta una foto de evidencia antes de completar el post.");
    updatePost(id, { status: "completed", completedAt: new Date().toISOString() });
  };

  // ---- Monitor de plazos: avisa a quien PUBLICÓ el post (por vencer / vencido).
  // En producción esto es un job del servidor (cron / cola), no del navegador.
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const hits = [];
      for (const p of posts) {
        if (p.status === "completed" || !p.dueAt) continue;
        const created = new Date(p.createdAt).getTime();
        const end = new Date(p.dueAt).getTime();
        if (now >= end && !p.overdueSentAt) {
          hits.push({ p, type: "post_overdue", flag: "overdueSentAt", text: `Se cumplió el plazo de «${p.title}».` });
        } else if (now < end && now >= created + (end - created) * WARNING_RATIO && !p.warningSentAt) {
          hits.push({ p, type: "post_warning", flag: "warningSentAt", text: `«${p.title}» está por vencer (${Math.max(1, Math.round((end - now) / 60000))} min restantes).` });
        }
      }
      if (!hits.length) return;
      const stamp = new Date().toISOString();
      hits.forEach(({ p, type, text }) => notify(p.authorId, type, text, { postId: p.id, key: `${type}:${p.id}:${p.dueAt}` }));
      setPosts((list) => list.map((p) => {
        const mine = hits.filter((h) => h.p.id === p.id);
        return mine.length ? { ...p, ...Object.fromEntries(mine.map((h) => [h.flag, stamp])) } : p;
      }));
    };
    check();
    const id = setInterval(check, 15000);
    return () => clearInterval(id);
  }, [posts, notify, setPosts]);

  // ---- Comentarios (antes "posts"): dirigidos a jefatura.
  // Los ve quien los escribió y la jefatura de la unidad. Solo jefatura responde y resuelve.
  const unitComments = comments
    .filter((c) => c.unitId === unitId && (myRole === "jefatura" || c.authorId === user?.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const createComment = ({ room, text }) => {
    setComments((l) => [{
      id: uid(), unitId, authorId: user.id, room, text, status: "open",
      replies: [], resolvedAt: null, resolvedBy: null, createdAt: new Date().toISOString(),
    }, ...l]);
    unitMembers.filter((m) => m.role === "jefatura" && m.id !== user.id)
      .forEach((m) => notify(m.id, "sistema", `${user.name} envió un comentario sobre ${room}.`));
  };
  const requireChief = () => { if (myRole !== "jefatura") throw new Error("Solo la jefatura puede hacer esto."); };
  const replyComment = (id, text) => {
    requireChief();
    const c = comments.find((x) => x.id === id);
    if (!c) return;
    setComments((l) => l.map((x) => (x.id === id ? { ...x, replies: [...x.replies, { id: uid(), authorId: user.id, text, createdAt: new Date().toISOString() }] } : x)));
    if (c.authorId !== user.id) notify(c.authorId, "sistema", `Jefatura respondió tu comentario sobre ${c.room}.`);
  };
  const resolveComment = (id, resolved = true) => {
    requireChief();
    const c = comments.find((x) => x.id === id);
    if (!c) return;
    setComments((l) => l.map((x) => (x.id === id ? {
      ...x, status: resolved ? "resolved" : "open",
      resolvedAt: resolved ? new Date().toISOString() : null, resolvedBy: resolved ? user.id : null,
    } : x)));
    if (resolved && c.authorId !== user.id) notify(c.authorId, "sistema", `Tu comentario sobre ${c.room} fue marcado como resuelto.`);
  };
  const deleteComment = (id) => {
    const c = comments.find((x) => x.id === id);
    if (!c || (c.authorId !== user.id && myRole !== "jefatura")) return;
    setComments((l) => l.filter((x) => x.id !== id));
  };

  // ---- Chats (conversaciones directas)
  const unitMessages = messages.filter((m) => m.unitId === unitId && (m.fromId === user?.id || m.toId === user?.id));
  const sendMessage = (toId, text) => {
    setMessages((l) => [...l, { id: uid(), unitId, fromId: user.id, toId, text, createdAt: new Date().toISOString() }]);
    notify(toId, "mensaje", `${user.name}: ${text.slice(0, 60)}`);
  };

  // ---- Notificaciones y preferencias
  const myNotifications = notifications.filter((n) => n.toId === user?.id && (myPrefs.enabled || n.type === "sistema"));
  const markAllRead = () => setNotifications((l) => l.map((n) => (n.toId === user.id ? { ...n, read: true } : n)));
  const savePrefs = (patch) => setPrefs((p) => ({ ...p, [user.id]: { ...myPrefs, ...patch } }));

  const value = {
    units, unit, unitId, myRole, myMemberships, unitMembers, userName,
    selectUnit, joinUnit, setMemberCargo,
    posts: unitPosts, canManage, createPost, updatePost, deletePost, takePost, releasePost, completePost,
    comments: unitComments, createComment, replyComment, resolveComment, deleteComment,
    messages: unitMessages, sendMessage,
    notifications: myNotifications, markAllRead, prefs: myPrefs, savePrefs,
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData debe usarse dentro de DataProvider");
  return ctx;
}