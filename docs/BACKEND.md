# Backend de Meditasks: plan y esquema

El frontend usa datos de ejemplo (`src/context/DataContext.jsx` y `AuthContext.jsx`).
Cada función de esos contextos corresponde a un endpoint de abajo: al construir la API se reemplaza
el cuerpo de la función por un `fetch` y las pantallas no cambian.

## Conceptos del producto
- **Post**: actividad por realizar en una unidad. Tiene un tiempo límite que **corre desde que se publica**.
  Cualquier integrante puede *tomarlo* (nadie asigna a otra persona). Se completa con foto de evidencia.
  Semáforo: verde en plazo, amarillo al consumir el 80 % del tiempo, rojo con el plazo vencido.
- **Comentario**: observación sobre una sala o equipo, **dirigida a jefatura**. Solo jefatura responde
  y lo marca como resuelto. Un funcionario ve solo sus comentarios; jefatura ve todos los de su unidad.
- **Unidad**: hospital. Tiene un **código fijo** (4 letras + guion + 4 números, ej. `HSCL-1976`).
  Quien lo ingresa entra como `funcionario`; el rol `jefatura` lo asigna un administrador.
- **Perfil**: todos editan nombre, teléfono y foto. **El cargo lo cambia solo jefatura.**

## Stack propuesto
- **API REST** (Node + Express/Fastify o NestJS) con **PostgreSQL**
- **Auth**: JWT en cookie `httpOnly` + verificación de correo
- **WebSocket** para chat y notificaciones en vivo
- **Fotos** (evidencia y perfil): S3 o similar con URL prefirmada; en la BD solo la ruta
- **Correo**: resumen diario y verificación de cuentas
- **Job de plazos**: cron/cola (BullMQ, pg-boss) cada minuto
- HTTPS obligatorio, paginación en `GET /units/:id/posts`

## Esquema PostgreSQL
```sql
CREATE EXTENSION IF NOT EXISTS citext;
CREATE TYPE member_role AS ENUM ('funcionario','jefatura');
CREATE TYPE post_status AS ENUM ('pending','in_progress','completed');       -- pending = sin responsable
CREATE TYPE comment_status AS ENUM ('open','resolved');
CREATE TYPE notif_type AS ENUM ('post_warning','post_overdue','mensaje','sistema');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email CITEXT UNIQUE NOT NULL,
  username CITEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  cargo TEXT,                         -- solo lo modifica jefatura
  phone TEXT,
  photo_path TEXT,                    -- ruta en S3
  email_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE units (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL CHECK (code ~ '^[A-Z]{4}-[0-9]{4}$')
);

-- El rol vive aquí: una persona puede tener roles distintos en unidades distintas.
CREATE TABLE memberships (
  user_id UUID REFERENCES users ON DELETE CASCADE,
  unit_id INT REFERENCES units ON DELETE CASCADE,
  role member_role NOT NULL DEFAULT 'funcionario',
  PRIMARY KEY (user_id, unit_id)
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id INT NOT NULL REFERENCES units,
  author_id UUID NOT NULL REFERENCES users,
  title TEXT NOT NULL,
  objective TEXT,
  status post_status NOT NULL DEFAULT 'pending',
  assignee_id UUID REFERENCES users,          -- quien lo tomó
  duration_minutes INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  due_at TIMESTAMPTZ NOT NULL,                -- created_at + duration_minutes
  warning_sent_at TIMESTAMPTZ,
  overdue_sent_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
CREATE INDEX ON posts (unit_id, created_at DESC);
CREATE INDEX ON posts (due_at) WHERE status <> 'completed';   -- lo usa el job de plazos

CREATE TABLE post_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts ON DELETE CASCADE,
  file_path TEXT NOT NULL
);

CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id INT NOT NULL REFERENCES units,
  author_id UUID NOT NULL REFERENCES users,
  room TEXT NOT NULL,
  text TEXT NOT NULL,
  status comment_status NOT NULL DEFAULT 'open',
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE comment_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id UUID REFERENCES comments ON DELETE CASCADE,
  author_id UUID REFERENCES users,            -- siempre jefatura
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE conversations (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), unit_id INT REFERENCES units);
CREATE TABLE conversation_members (conversation_id UUID REFERENCES conversations ON DELETE CASCADE, user_id UUID REFERENCES users, PRIMARY KEY (conversation_id, user_id));
CREATE TABLE messages (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id UUID REFERENCES conversations ON DELETE CASCADE, sender_id UUID REFERENCES users, text TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now());

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES users ON DELETE CASCADE,
  type notif_type NOT NULL,
  content TEXT NOT NULL,
  post_id UUID REFERENCES posts ON DELETE CASCADE,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE user_preferences (user_id UUID PRIMARY KEY REFERENCES users ON DELETE CASCADE, notifications_enabled BOOLEAN DEFAULT true, digest_frequency TEXT DEFAULT 'daily');
```

## Endpoints (equivalencia con el frontend)
| Función del frontend | Endpoint |
|---|---|
| `signIn` / `register` / `signOut` | `POST /auth/login` · `POST /auth/register` · `POST /auth/logout` |
| `updateProfile` (nombre, teléfono, foto) | `PATCH /me` + `POST /me/photo/presign` |
| `setMemberCargo` | `PATCH /units/:id/members/:userId {cargo}` (solo jefatura) |
| `joinUnit` | `POST /units/join {code}` (con límite de intentos) |
| `posts` / `createPost` | `GET /units/:id/posts?page=1&status=` · `POST /units/:id/posts` |
| `updatePost` / `deletePost` | `PATCH /posts/:id` · `DELETE /posts/:id` |
| `takePost` / `releasePost` / `completePost` | `POST /posts/:id/take` · `/release` · `/complete` |
| foto de evidencia | `POST /posts/:id/attachments/presign` → subir a S3 → `POST /posts/:id/attachments` |
| `comments` / `createComment` | `GET /units/:id/comments` · `POST /units/:id/comments` |
| `replyComment` / `resolveComment` | `POST /comments/:id/replies` · `POST /comments/:id/resolve {resolved}` |
| `deleteComment` | `DELETE /comments/:id` |
| chats | `GET /conversations` · `GET/POST /conversations/:id/messages` + WebSocket |
| `notifications` / `markAllRead` | `GET /notifications` · `POST /notifications/read` + WebSocket |
| `savePrefs` | `PUT /me/preferences` |

## Reglas que el servidor debe imponer (el frontend solo las muestra)
- Toda consulta se filtra por las unidades donde el usuario tiene `membership`. `GET /units` devuelve **solo** las suyas.
- **Códigos de unidad**: hay unas 4.500 millones de combinaciones posibles, pero igual se deben limitar los intentos
  por usuario e IP (ej. 5 por minuto) y registrar los fallos. El código siempre da rol `funcionario`.
- **Cargo**: solo `jefatura` de esa unidad puede cambiarlo. Si un funcionario lo envía en `PATCH /me`, responder 403 (o ignorarlo).
- **Posts**: `due_at = created_at + duration_minutes` lo calcula el servidor. Tomar solo si `status = 'pending'`
  (usar `UPDATE ... WHERE status='pending'` para que dos personas no lo tomen a la vez).
  Completar: solo el responsable o jefatura, y solo si hay adjunto.
  Editar y eliminar: solo el autor o jefatura.
- **Job de plazos** (cada minuto), avisa a `author_id`:
  `status <> 'completed' AND now() >= created_at + 0.8*(due_at - created_at) AND now() < due_at AND warning_sent_at IS NULL` → `post_warning`;
  `now() >= due_at AND overdue_sent_at IS NULL` → `post_overdue`. Marcar el campo en la misma transacción.
- **Comentarios**: un funcionario solo lee los suyos; jefatura lee todos los de su unidad.
  Responder y resolver: solo jefatura. Al responder o resolver se notifica a quien comentó;
  al crear un comentario se notifica a la jefatura de la unidad.
- Contraseñas con argon2 o bcrypt. Fotos: validar tipo y tamaño, y servir con URLs firmadas.