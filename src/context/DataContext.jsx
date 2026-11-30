/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { fileToJpegBlob } from "../lib/image.js";
import usePersistentState from "../lib/usePersistentState.js";
import { useAuth } from "./AuthContext.jsx";

const DataContext = createContext(null);
const POLL_MS = 20000; // refresco automático (el chat en vivo real llega más adelante)
const BUCKET = "evidence";

// Los mensajes de `raise exception` de la base de datos (código P0001) ya están en español y son seguros de mostrar.
function dbError(error, fallback = "No se pudo completar la acción. Inténtalo de nuevo.") {
  if (error?.code === "P0001") return new Error(error.message);
  if (error?.code === "42501") return new Error("No tienes permiso para hacer esto.");
  return new Error(fallback);
}

async function mutate(query, noRowsMessage) {
  const { data, error } = await query;
  if (error) throw dbError(error);
  if (noRowsMessage && (!data || data.length === 0)) throw new Error(noRowsMessage);
}

const mapProfile = (r) => ({ id: r.id, username: r.username, name: r.name, cargo: r.cargo, phone: r.phone ?? "", photoPath: r.photo_path });
const mapPost = (r) => ({
  id: r.id, unitId: r.unit_id, authorId: r.author_id, title: r.title, objective: r.objective, status: r.status,
  assigneeId: r.assignee_id, durationMinutes: r.duration_minutes, createdAt: r.created_at, dueAt: r.due_at,
  completedAt: r.completed_at, photoPath: r.photo_path,
});
const mapComment = (r) => ({
  id: r.id, unitId: r.unit_id, authorId: r.author_id, room: r.room, text: r.text, status: r.status,
  resolvedAt: r.resolved_at, resolvedBy: r.resolved_by, createdAt: r.created_at,
  replies: (r.comment_replies ?? [])
    .map((x) => ({ id: x.id, authorId: x.author_id, text: x.text, createdAt: x.created_at }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
});
const mapMessage = (r) => ({ id: r.id, unitId: r.unit_id, fromId: r.from_id, toId: r.to_id, text: r.text, readAt: r.read_at, createdAt: r.created_at });
const mapNotification = (r) => ({ id: r.id, toId: r.recipient_id, type: r.type, content: r.content, read: r.read, postId: r.post_id, actorId: r.actor_id, createdAt: r.created_at });
// Al cambiar de usuario el almacén se vuelve a crear (key), así nunca se mezclan datos de dos personas.
export function DataProvider({ children }) {
  const { user } = useAuth();
  return <DataStore key={user?.id ?? "anon"} user={user}>{children}</DataStore>;
}

function DataStore({ user, children }) {
  const uid = user?.id ?? null;
  const [unitSel, setUnitSel] = usePersistentState("mt-unit-sel", {}); // userId -> unidad activa (preferencia local)
  const [initialUnit] = useState(() => unitSel[uid]);

  const [units, setUnits] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [prefsRow, setPrefsRow] = useState(null);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // ---------- Carga ----------
  const loadBase = useCallback(async () => {
    const [u, m, p, pr] = await Promise.all([
      supabase.from("units").select("id,name,demo").order("id"),
      supabase.from("memberships").select("user_id,unit_id,role"),
      supabase.from("profiles").select("id,username,name,cargo,phone,photo_path"),
      supabase.from("user_preferences").select("notifications_enabled,digest_frequency").maybeSingle(),
    ]);
    if (u.error || m.error || p.error || pr.error) throw new Error("No se pudieron cargar los datos.");
    const mapped = m.data.map((x) => ({ userId: x.user_id, unitId: x.unit_id, role: x.role }));
    setUnits(u.data);
    setMemberships(mapped);
    setProfiles(Object.fromEntries(p.data.map((x) => [x.id, mapProfile(x)])));
    setPrefsRow(pr.data);
    return mapped;
  }, []);

  const loadUnit = useCallback(async (uId) => {
    const empty = { data: [], error: null };
        const [p, pd, c, m, n] = await Promise.all([
                  uId ? supabase.from("posts").select("*").eq("unit_id", uId).neq("status", "completed").order("created_at", { ascending: false }).limit(300) : empty,
      uId ? supabase.from("posts").select("*").eq("unit_id", uId).eq("status", "completed").order("completed_at", { ascending: false }).limit(100) : empty,
      uId ? supabase.from("comments").select("*, comment_replies(*)").eq("unit_id", uId).order("created_at", { ascending: false }).limit(300) : empty,
      uId ? supabase.from("messages").select("*").eq("unit_id", uId).order("created_at", { ascending: false }).limit(500) : empty,
      supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(100),
    ]);
        if (p.error || pd.error || c.error || m.error || n.error) throw new Error("No se pudieron cargar los datos.");
        setPosts([...p.data, ...pd.data].map(mapPost));
    setComments(c.data.map(mapComment));
    setMessages(m.data.map(mapMessage));
    setNotifications(n.data.map(mapNotification));
  }, []);

  const initialLoad = useCallback(async () => {
    if (!uid) return;
    try {
      const ms = await loadBase();
      const active = ms.some((x) => x.userId === uid && x.unitId === initialUnit) ? initialUnit : null;
      await loadUnit(active);
      setReady(true);
    } catch {
      setLoadError(true);
    }
  }, [uid, initialUnit, loadBase, loadUnit]);

  useEffect(() => { initialLoad(); }, [initialLoad]);
  const reload = () => { setLoadError(false); initialLoad(); };

  // ---------- Derivados ----------
  const myMemberships = useMemo(() => memberships.filter((m) => m.userId === uid), [memberships, uid]);
  const sel = unitSel[uid];
  const unitId = myMemberships.some((m) => m.unitId === sel) ? sel : null;
  const unit = units.find((u) => u.id === unitId) ?? null;
  const myRole = myMemberships.find((m) => m.unitId === unitId)?.role ?? null;
  const prefs = { enabled: prefsRow?.notifications_enabled ?? true };

  // El nombre, teléfono y foto propios vienen de AuthContext (se editan ahí); el cargo, de la base de datos.
  const withMe = useCallback((p) => (p.id === uid ? { ...p, name: user.name, phone: user.phone, photoPath: user.photoPath } : p), [uid, user]);
  // La jefatura ve "Nombre (@usuario)" de cada persona; el resto ve solo el nombre.
  const isChief = myRole === "jefatura";
  const labelFor = useCallback((p) => (isChief && p.username ? { ...p, name: `${p.name} (@${p.username})` } : p), [isChief]);
  const userName = useCallback((id) => (profiles[id] ? labelFor(withMe(profiles[id])) : undefined), [profiles, withMe, labelFor]);
  const unitMembers = useMemo(
    () => memberships.filter((m) => m.unitId === unitId).map((m) => (profiles[m.userId] ? { ...labelFor(withMe(profiles[m.userId])), role: m.role } : null)).filter(Boolean),
    [memberships, profiles, unitId, withMe, labelFor],
  );

  // Refresco automático mientras la pestaña está visible
  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      loadBase().then(() => loadUnit(unitId)).catch(() => {});
    };
    const id = setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [ready, unitId, loadBase, loadUnit]);

  const refresh = () => loadUnit(unitId).catch(() => {});

  // ---------- Unidades ----------
  const selectUnit = async (id) => {
    setUnitSel((m) => ({ ...m, [uid]: id }));
    try { await loadUnit(id); } catch { /* se reintenta en el próximo refresco */ }
  };
  const joinUnit = async (code) => {
    const { data, error } = await supabase.rpc("join_unit", { p_code: code });
    if (error) throw dbError(error);
    if (!data?.ok) throw new Error(data?.error ?? "No se pudo completar la acción.");
    await loadBase().catch(() => {});
    return data.unit;
  };
  const setMemberCargo = async (userId, cargo) => {
    const { error } = await supabase.rpc("set_member_cargo", { p_unit: unitId, p_user: userId, p_cargo: cargo });
    if (error) throw dbError(error);
    await loadBase().catch(() => {});
  };

    const updateUnitName = async (name) => {
    const { error } = await supabase.rpc("update_unit_name", { p_unit: unitId, p_name: name });
    if (error) throw dbError(error);
    await loadBase().catch(() => {});
  };
  const getUnitCode = useCallback(async () => {
    const { data, error } = await supabase.from("units").select("code").eq("id", unitId).maybeSingle();
    if (error || !data) throw new Error("No se pudo cargar el código de la unidad.");
    return data.code;
  }, [unitId]);
  const updateUnitCode = async (code) => {
    const { data, error } = await supabase.rpc("update_unit_code", { p_unit: unitId, p_code: code });
    if (error) throw dbError(error);
    if (!data?.ok) throw new Error(data?.error ?? "No se pudo completar la acción.");
    return data.code;
  };

  // ---------- Posts ----------
  const canManage = (post) => myRole === "jefatura" || post.authorId === uid;
  const createPost = async ({ title, objective, durationMinutes }) => {
    await mutate(supabase.from("posts").insert({ unit_id: unitId, author_id: uid, title, objective, duration_minutes: durationMinutes }));
    await refresh();
  };
  const updatePost = async (id, { title, objective, durationMinutes }) => {
    await mutate(
      supabase.from("posts").update({ title, objective, duration_minutes: durationMinutes }).eq("id", id).select("id"),
      "No se pudo guardar: no tienes permiso o el post ya no se puede editar.",
    );
    await refresh();
  };
  const deletePost = async (id) => {
    await mutate(supabase.from("posts").delete().eq("id", id).select("id"), "No tienes permiso para eliminar este post.");
    await refresh();
  };
  const postAction = async (fn, id) => {
    const { error } = await supabase.rpc(fn, { p_id: id });
    if (error) throw dbError(error);
    await refresh();
  };
  const takePost = (id) => postAction("take_post", id);
  const releasePost = (id) => postAction("release_post", id);
  const completePost = (id) => postAction("complete_post", id);
  
  const advanceDemoTime = async (minutes) => {
  const { error } = await supabase.rpc("demo_advance_time", { p_unit: unitId, p_minutes: minutes });
  if (error) throw dbError(error);
  await refresh();
};
const resetDemoTime = async () => {
  const { error } = await supabase.rpc("demo_reset_time", { p_unit: unitId });
  if (error) throw dbError(error);
  await refresh();
};

  // La foto va a Storage (ruta unidad/post/archivo) y luego se registra en el post mediante una función.
  const attachPhoto = async (postId, file) => {
    let blob;
    try { blob = await fileToJpegBlob(file); } catch { throw new Error("No se pudo leer la imagen."); }
    const path = `${unitId}/${postId}/${Date.now()}.jpg`;
    const { error: upError } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" });
    if (upError) throw new Error("No se pudo subir la foto. Inténtalo de nuevo.");
    const { error } = await supabase.rpc("attach_post_photo", { p_id: postId, p_path: path });
    if (error) throw dbError(error);
    await refresh();
  };
  const evidenceUrl = useCallback(async (path) => {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
    return error ? null : data.signedUrl;
  }, []);

  // ---------- Comentarios (dirigidos a jefatura) ----------
  const createComment = async ({ room, text }) => {
    await mutate(supabase.from("comments").insert({ unit_id: unitId, author_id: uid, room, text }));
    await refresh();
  };
  const replyComment = async (id, text) => {
    await mutate(supabase.from("comment_replies").insert({ comment_id: id, author_id: uid, text }));
    await refresh();
  };
  const resolveComment = async (id, resolved = true) => {
    await mutate(
      supabase.from("comments").update({ status: resolved ? "resolved" : "open" }).eq("id", id).select("id"),
      "Solo la jefatura puede hacer esto.",
    );
    await refresh();
  };
  const deleteComment = async (id) => {
    try { await mutate(supabase.from("comments").delete().eq("id", id).select("id"), "No tienes permiso para eliminar este comentario."); } catch { /* si falla, el comentario sigue visible */ }
    await refresh();
  };

  // ---------- Chats ----------
  const sendMessage = async (toId, text) => {
    await mutate(supabase.from("messages").insert({ unit_id: unitId, from_id: uid, to_id: toId, text }));
    await refresh();
  };

    // Marca como leídos los mensajes de esa persona: primero en pantalla y luego en la base de datos.
  const markChatRead = useCallback(async (otherId) => {
    setMessages((l) => l.map((m) => (m.fromId === otherId && m.toId === uid && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m)));
    await supabase.rpc("mark_chat_read", { p_unit: unitId, p_other: otherId });
  }, [uid, unitId]);

  // ---------- Notificaciones y preferencias ----------
  const myNotifications = notifications.filter((n) => prefs.enabled || n.type === "sistema");
  const markAllRead = async () => {
    setNotifications((l) => l.map((n) => ({ ...n, read: true })));
    await supabase.from("notifications").update({ read: true }).eq("recipient_id", uid).eq("read", false);
  };
  const savePrefs = async ({ enabled }) => {
  await mutate(
    supabase.from("user_preferences").update({ notifications_enabled: enabled }).eq("user_id", uid).select("user_id"),
    "No se pudieron guardar las preferencias.",
  );
  setPrefsRow((r) => ({ ...r, notifications_enabled: enabled }));
};

  const value = {
    ready, loadError, reload,
    units, unit, unitId, myRole, myMemberships, unitMembers, userName,
        selectUnit, joinUnit, setMemberCargo, updateUnitName, getUnitCode, updateUnitCode,
    posts, canManage, createPost, updatePost, deletePost, takePost, releasePost, completePost, attachPhoto, evidenceUrl, advanceDemoTime, resetDemoTime,
    comments, createComment, replyComment, resolveComment, deleteComment,
        messages, sendMessage, markChatRead,
    notifications: myNotifications, markAllRead, prefs, savePrefs,
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData debe usarse dentro de DataProvider");
  return ctx;
}