import { useNavigate } from "react-router-dom";
import { CONTACTO, PRIVACY_DATE, PRIVACY_VERSION, RESPONSABLE } from "../../lib/privacy.js";

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="text-base font-bold text-navy">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink">{children}</div>
    </section>
  );
}

export default function Privacy() {
  const navigate = useNavigate();
  const back = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <main className="auth-bg min-h-screen px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-3xl bg-card p-7 shadow-2xl sm:p-10">
        <button onClick={back} className="text-sm font-semibold text-brand hover:underline">← Volver</button>
        <h1 className="mt-4 text-2xl font-bold text-navy">Aviso de privacidad</h1>
        <p className="mt-1 text-xs text-muted">Versión {PRIVACY_VERSION} · Actualizado el {PRIVACY_DATE}</p>

        <Section title="1. Qué es Meditasks y quién lo administra">
          <p>
            Meditasks es una aplicación para coordinar tareas y comunicar novedades dentro de una unidad hospitalaria.
            Es una versión de prueba (piloto) administrada por <b>{RESPONSABLE}</b>.
            Para cualquier consulta sobre tus datos, escribe a <b>{CONTACTO}</b>.
          </p>
        </Section>

        <Section title="2. Qué datos guardamos">
          <ul className="list-disc space-y-1 pl-5">
            <li><b>Cuenta:</b> correo electrónico, nombre de usuario y contraseña. La contraseña se guarda cifrada, no en texto legible.</li>
            <li><b>Perfil:</b> nombre, cargo y, si quieres, teléfono y foto de perfil.</li>
            <li><b>Actividad en la app:</b> posts que publicas o tomas, fotos de evidencia, comentarios y respuestas, mensajes de chat, preferencias y avisos que recibes.</li>
            <li><b>Datos técnicos:</b> los servicios que usamos para alojar la app y la base de datos pueden registrar datos de conexión, como la dirección IP.</li>
          </ul>
        </Section>

        <Section title="3. Para qué los usamos">
          <p>
            Para que puedas ingresar, coordinar tareas con tu unidad, comunicarte y recibir avisos de plazos.
            No vendemos tus datos ni los usamos para publicidad.
          </p>
        </Section>

        <Section title="4. Quién puede ver qué">
          <ul className="list-disc space-y-1 pl-5">
            <li>Los integrantes de tu unidad ven tu nombre, cargo, foto y teléfono (si lo agregas), y los posts.</li>
            <li>Los comentarios dirigidos a jefatura los ven solo quien los escribe y la jefatura de la unidad.</li>
            <li>Los chats los ven solo las dos personas que conversan.</li>
            <li>El equipo administrador de la plataforma puede acceder a toda la información almacenada, incluidos los chats, para soporte, seguridad y corrección de errores.</li>
          </ul>
        </Section>

        <Section title="5. Datos de pacientes">
          <p>
            Meditasks no está pensada para guardar datos de pacientes. No escribas nombres, RUT, diagnósticos ni ningún dato que permita
            identificar a un paciente en posts, comentarios ni chats. Las fotos de evidencia deben mostrar equipos o espacios, no personas.
          </p>
        </Section>

        <Section title="6. Dónde se guardan y por cuánto tiempo">
          <p>
            Los datos se almacenan en servicios de nube de terceros (base de datos y autenticación: Supabase; alojamiento de la app: Vercel),
            que pueden estar ubicados fuera de Chile. Los conservamos mientras dure el piloto. Al terminar, serán eliminados o anonimizados,
            salvo que {RESPONSABLE} y la unidad acuerden otra cosa.
          </p>
        </Section>

        <Section title="7. Tus derechos">
          <p>
            Puedes pedir acceso a tus datos, corregirlos o solicitar que eliminemos tu cuenta escribiendo a {CONTACTO}.
            Tu nombre, teléfono y foto los puedes cambiar en cualquier momento desde tu perfil.
          </p>
        </Section>

        <Section title="8. Seguridad">
          <p>
            La conexión es cifrada (HTTPS) y cada unidad solo accede a su propia información. Ningún sistema es completamente infalible:
            si detectas algo sospechoso, avísanos.
          </p>
        </Section>

        <p className="mt-8 text-xs text-muted">Este aviso puede cambiar. Si cambia de forma importante, te lo informaremos.</p>
      </div>
    </main>
  );
}