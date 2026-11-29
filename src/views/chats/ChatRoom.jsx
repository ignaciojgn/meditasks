import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Card, btnPrimary, inputCls } from "../../components/ui.jsx";
import Avatar from "../../components/Avatar.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { formatDate, timeAgo } from "../../lib/format.js";

// Demo: los mensajes se guardan localmente. En producción se envían por WebSocket
// y se persisten en la tabla `messages`.
export default function ChatRoom() {
  const { id } = useParams();
  const { user } = useAuth();
    const { unitMembers, messages, sendMessage, markChatRead } = useData();
  const other = unitMembers.find((m) => m.id === id && m.id !== user.id);
  const [text, setText] = useState("");
  const endRef = useRef(null);
  const convo = messages
    .filter((m) => m.fromId === id || m.toId === id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [convo.length]);
    const unread = convo.filter((m) => m.toId === user.id && !m.readAt).length;
  useEffect(() => {
    if (unread > 0 && document.visibilityState === "visible") markChatRead(id);
  }, [unread, id, markChatRead]);
  if (!other) return <Navigate to="/chats" replace />;

const submit = async (e) => {
  e.preventDefault();
  if (!text.trim()) return;
  try { await sendMessage(id, text.trim()); setText(""); } catch { /* el texto se conserva para reintentar */ }
};

  return (
    <Card className="flex h-[calc(100vh-9rem)] min-h-96 flex-col !p-0">
      <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-3">
        <Avatar user={other} />
        <div className="flex-1">
          <p className="text-sm font-bold text-navy">Chat {other.name}</p>
          <p className="text-xs text-muted">{other.cargo}</p>
        </div>
        <Link to="/chats" className="text-xs font-semibold text-brand hover:underline">← Volver a chats</Link>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto bg-surface/60 px-5 py-4">
        {convo.length === 0 && <p className="py-10 text-center text-sm text-muted">Aún no hay mensajes. ¡Escribe el primero!</p>}
        {convo.map((m) => {
          const mine = m.fromId === user.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-card text-ink ring-1 ring-slate-200"}`}>
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <p className={`mt-0.5 text-[10px] ${mine ? "text-white/70" : "text-muted"}`} title={formatDate(m.createdAt)}>{timeAgo(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
<p className="border-t border-slate-100 bg-amber-100 px-4 py-1.5 text-center text-[11px] text-amber-800">No escribas datos que identifiquen a pacientes.</p>
      <form onSubmit={submit} className="flex gap-2 border-t border-slate-100 p-3">
        <input className={inputCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe un mensaje…" maxLength={1000} />
        <button className={btnPrimary}>Enviar</button>
      </form>
    </Card>
  );
}