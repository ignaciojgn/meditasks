# Meditasks

Aplicación web hecha con **React 19**, **Vite 8**, **Tailwind CSS 4**, **React Router 7** y **Lucide React**.

## Contenido

1. [Requisitos previos](#1-requisitos-previos) (incluye instalar Node y solucionar errores de PowerShell)
2. [Descargar el proyecto](#2-descargar-el-proyecto) (incluye cómo abrir una terminal en una carpeta)
3. [Hacerlo funcionar](#3-hacerlo-funcionar)
4. [Hacer cambios y subirlos](#4-hacer-cambios-y-subirlos)
5. [Comandos disponibles](#5-comandos-disponibles)
6. [Estructura del proyecto](#6-estructura-del-proyecto)
7. [Cómo agregar una vista nueva](#7-cómo-agregar-una-vista-nueva)

---

## 1. Requisitos previos

Instala lo siguiente antes de empezar:

| Herramienta | Para qué sirve | Descarga |
|---|---|---|
| **Node.js** 20 o superior (incluye `npm`) | Ejecutar el proyecto | https://nodejs.org |
| **Git** | Descargar el código y subir cambios | https://git-scm.com/downloads |
| **VS Code** (recomendado) | Editar el código | https://code.visualstudio.com |

Después de instalar, **cierra y vuelve a abrir la terminal** y comprueba que todo funciona:

```bash
node -v
npm -v
git --version
```

Cada comando debe mostrar un número de versión. Si alguno dice que no es reconocido, revisa las secciones 1.1 a 1.3.

### 1.1 Instalar Node.js en Windows (método recomendado)

La forma más simple es el instalador normal, que funciona en cualquier terminal (PowerShell, CMD o la de VS Code) sin configurar nada:

1. Descarga el instalador `.msi` de la versión **LTS** desde https://nodejs.org.
2. Ejecútalo con todas las opciones por defecto. Verifica que quede marcada la opción **Add to PATH**.
3. **Cierra por completo la terminal y VS Code**, y ábrelos de nuevo.
4. Comprueba con `node -v` y `npm -v`.

Si sigue sin reconocerse, reinicia el computador: a veces Windows no actualiza el PATH hasta entonces.

> **¿Y si la página de Node te mostró comandos con `fnm`?** Es un método alternativo (un gestor de versiones de Node) y es más delicado de configurar. Si ya lo instalaste, lee el apartado 1.4. Si no, usa el instalador `.msi` de arriba.

### 1.2 Error: "la ejecución de scripts está deshabilitada en este sistema"

Aparece en **PowerShell** al ejecutar `npm` (en inglés: *running scripts is disabled on this system*). Windows bloquea los scripts por seguridad y `npm` en PowerShell es uno. Node está bien instalado, solo falta dar permiso:

1. Abre PowerShell (tecla Windows, escribe `PowerShell`). No hace falta que sea administrador.
2. Ejecuta:

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

3. Confirma con `S` (o `Y` si está en inglés) y presiona Enter.
4. Cierra la terminal, ábrela de nuevo y prueba `npm -v`.

El cambio aplica solo a tu usuario y permite ejecutar scripts creados en tu equipo, exigiendo firma únicamente a los descargados de internet. Si da error de acceso denegado, abre PowerShell como administrador (clic derecho → *Ejecutar como administrador*) y usa `Set-ExecutionPolicy RemoteSigned`.

> **Alternativa:** usa el Símbolo del sistema (CMD) en lugar de PowerShell. Ahí `npm` funciona sin esa restricción.

### 1.3 Error: "npm no se reconoce como comando"

Revisa estas causas en orden:

1. **La terminal estaba abierta antes de instalar Node.** Ciérrala (y cierra VS Code) y ábrela de nuevo.
2. **Node no está en el PATH.** Reinstálalo con el `.msi` verificando la opción *Add to PATH* y reinicia el computador.
3. **Lo instalaste con `fnm` y no está activado en la terminal.** Ve al apartado 1.4.

### 1.4 Si instalaste Node con fnm

`fnm` (Fast Node Manager) permite instalar y cambiar entre versiones de Node. Su instalación incluye esta línea:

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
```

Esa línea **activa fnm en la terminal actual**: agrega al PATH la versión de Node elegida. Sin ella, `node` y `npm` no se reconocen. Ten en cuenta que:

- **Solo funciona en PowerShell.** Si dice que `Out-String` no se reconoce, estás usando CMD o Git Bash. Sabrás que es PowerShell si la línea empieza con `PS C:\...>`.
- **Solo dura mientras la terminal esté abierta.** Para que sea permanente, agrégala al perfil de PowerShell:

  ```powershell
  if (!(Test-Path $PROFILE)) { New-Item -Path $PROFILE -Type File -Force }
  notepad $PROFILE
  ```

  Pega la línea dentro del Bloc de notas, guarda, cierra PowerShell y ábrelo de nuevo.
- **Después, instala y deja una versión por defecto:**

  ```powershell
  fnm install 22
  fnm use 22
  fnm default 22
  ```

  Comprueba con `node -v` y `npm -v`. Si PowerShell bloquea scripts, aplica primero el apartado 1.2.

Además necesitas:

- Una cuenta de [GitHub](https://github.com).
- Haber aceptado la invitación al repositorio (te llega por correo, o aparece en las notificaciones de GitHub).

## 2. Descargar el proyecto

### 2.1 Configura Git (solo la primera vez)

Usa el mismo correo con el que creaste tu cuenta de GitHub:

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@ejemplo.com"
```

Sobre las comillas:

- **Sí se escriben.** El nombre las necesita si tiene espacios (por ejemplo `"María Pérez"`); sin ellas Git tomaría solo la primera palabra. En el correo son opcionales, pero conviene ponerlas.
- Las comillas **no quedan guardadas**: solo sirven para que la terminal entienda el texto como un bloque.
- Usa comillas rectas (`"`). Si copias el comando desde Word o un chat pueden convertirse en comillas curvas (`“ ”`) y dar errores raros.

Para comprobar que quedó bien guardado (cada comando debe mostrar el valor sin comillas):

```bash
git config --global user.name
git config --global user.email
```

Si te equivocaste, vuelve a ejecutar el comando con el valor correcto y se sobrescribe.

### 2.2 Abre una terminal en la carpeta donde guardarás el proyecto

Los comandos de Git y npm se ejecutan **dentro de una carpeta**, así que primero hay que ubicar la terminal. Estas son las formas más fáciles en Windows:

**Desde el Explorador de archivos (la más fácil):**

1. Abre la carpeta en el Explorador.
2. Haz clic en la **barra de direcciones** (donde aparece la ruta), escribe `powershell` (o `cmd`) y presiona Enter.
3. También puedes hacer clic derecho en un espacio vacío de la carpeta y elegir **Abrir en Terminal** (Windows 11).

**Desde la terminal, con comandos:**

```powershell
cd C:\Users\TuUsuario\Documents
```

| Quieres | Escribes |
|---|---|
| Entrar a una carpeta dentro de la actual | `cd meditasks` |
| Subir un nivel | `cd ..` |
| Ver el contenido de la carpeta actual | `dir` |
| Ver en qué carpeta estás | `pwd` |
| Cambiar de disco (por ejemplo a D:) | `D:` y luego `cd` |
| Entrar a una ruta con espacios | `cd "C:\Users\Tu Usuario\Mis Documentos"` |

Truco: escribe `cd ` (con un espacio) y **arrastra la carpeta** desde el Explorador a la terminal; la ruta se escribe sola.

**Desde VS Code:** abre la carpeta con *File → Open Folder* y luego *Terminal → New Terminal*. La terminal se abre directamente dentro de esa carpeta.

Para saber en qué carpeta estás, mira el inicio de la línea de la terminal (por ejemplo `PS C:\Users\TuUsuario\Documents>`).

### 2.3 Clona el repositorio

Con la terminal abierta en la carpeta donde quieras guardar el proyecto (**no** dentro de otra carpeta `meditasks`), ejecuta:

```bash
git clone https://github.com/ignaciojgn/meditasks.git
cd meditasks
```

Esto crea una carpeta `meditasks` con todo el código. El `cd meditasks` te deja dentro de ella; desde ahí se ejecutan todos los comandos siguientes (`npm install`, `npm run dev`, `git pull`, etc.).

> Si GitHub te pide usuario y contraseña, la contraseña de tu cuenta ya no funciona. Usa un [Personal Access Token](https://github.com/settings/tokens) como contraseña, o instala [GitHub Desktop](https://desktop.github.com) (ver [Alternativa sin terminal](#alternativa-sin-terminal-github-desktop)).

### 2.4 Abre el proyecto en VS Code

```bash
code .
```

O desde VS Code: *File → Open Folder* y elige la carpeta `meditasks`.

## 3. Hacerlo funcionar

1. Instala las dependencias (solo la primera vez, y cada vez que alguien agregue una librería nueva):

   ```bash
   npm install
   ```

2. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

3. Abre en el navegador la dirección que aparece en la terminal, normalmente <http://localhost:5173>.

Mientras `npm run dev` esté corriendo, cada cambio que guardes en el código se refleja automáticamente en el navegador. Para detener el servidor, presiona `Ctrl + C` en la terminal.

> Este proyecto usa **npm**. No uses `pnpm` ni `yarn`, para evitar conflictos con `package-lock.json`.

## 4. Hacer cambios y subirlos

Todos trabajamos directamente en la rama `main`. Para no pisarnos los cambios, sigue siempre este orden.

### 4.1 Antes de empezar a trabajar

Trae los últimos cambios del equipo:

```bash
git pull
```

Si el `pull` indica que se modificó `package.json`, ejecuta también `npm install`.

### 4.2 Haz tus cambios

1. Edita los archivos que necesites en VS Code.
2. Comprueba en el navegador que todo funciona (`npm run dev`).
3. Revisa que no haya errores de estilo:

   ```bash
   npm run lint
   ```

### 4.3 Guarda y sube tus cambios

```bash
git add .
git commit -m "Describe brevemente el cambio"
git pull
git push
```

El `git pull` antes del `push` trae lo que hayan subido otros mientras trabajabas, y evita que el `push` sea rechazado.

Para ver qué archivos modificaste antes de hacer el commit, usa `git status`.

### 4.4 Reglas del equipo

- Haz `git pull` siempre antes de empezar y antes de hacer `git push`.
- Haz commits pequeños y frecuentes; así hay menos conflictos.
- Avisa al equipo qué archivos vas a modificar para no trabajar dos personas sobre el mismo.
- No subas código que no compile: prueba con `npm run dev` antes del push.
- Escribe mensajes de commit claros, por ejemplo: `Agrega formulario para crear tareas`.
- **No subas** `node_modules`, `dist` ni archivos `.env`. Ya están en `.gitignore`.

### 4.5 Si el push es rechazado

Aparece un mensaje como `rejected` o `Updates were rejected because the remote contains work that you do not have`. Significa que alguien subió cambios antes que tú. Ejecuta:

```bash
git pull
git push
```

### 4.6 Si hay conflictos

Ocurren cuando dos personas modificaron las mismas líneas de un archivo. Git te avisará con el mensaje `CONFLICT` al hacer `git pull`.

1. Abre los archivos marcados en VS Code. Verás las opciones **Accept Current Change**, **Accept Incoming Change** y **Accept Both Changes** sobre cada conflicto.
2. Elige qué versión conservar (o combínalas a mano) y guarda el archivo.
3. Finaliza con:

   ```bash
   git add .
   git commit -m "Resuelve conflicto"
   git push
   ```

4. Ante la duda, consulta a la persona que modificó el mismo archivo.

### Alternativa sin terminal: GitHub Desktop

Si prefieres no usar comandos, instala [GitHub Desktop](https://desktop.github.com) e inicia sesión con tu cuenta de GitHub.

- **Clonar:** *File → Clone repository*, elige `meditasks` y la carpeta de destino.
- **Traer cambios:** botón *Fetch origin* / *Pull origin*.
- **Subir cambios:** escribe un resumen en la esquina inferior izquierda, presiona *Commit to main* y luego *Push origin*.

## 5. Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Inicia el proyecto en modo desarrollo |
| `npm run lint` | Revisa el código con ESLint |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |

## 6. Estructura del proyecto

```txt
src/
├── main.jsx              Monta React con Router + Theme + Auth
├── App.jsx               Carga las rutas
├── index.css             Estilos globales y Tailwind
├── routes/
│   ├── Routes.jsx        URL -> layout -> vista
│   └── Loadable.jsx      Carga perezosa con spinner
├── layouts/
│   ├── AuthLayout.jsx    Marco del login (redirige a / si ya hay sesión)
│   └── MainLayout.jsx    Barra superior + menú lateral (redirige al login si no hay sesión)
├── components/
│   ├── TopBar.jsx        Botón de menú, nombre de página y cuenta
│   ├── SideMenu.jsx      Menú lateral (enlaces, tema, cerrar sesión)
│   ├── menuItems.js      Entradas del menú (también define el nombre de la página)
│   ├── BlankPage.jsx     Cuerpo vacío usado por cada vista
│   ├── ThemeToggle.jsx   Cambio claro/oscuro
│   └── Spinner.jsx
├── context/
│   ├── AuthContext.jsx   Autenticación de prueba: { user, signIn, signOut }
│   └── ThemeContext.jsx  Tema claro/oscuro
└── views/
    ├── authentication/   Login y sus componentes
    ├── home/             Ruta /
    ├── tasks/            Ruta /tasks
    ├── calendar/         Ruta /calendar
    ├── reports/          Ruta /reports
    └── settings/         Ruta /settings
```

## 7. Cómo agregar una vista nueva

1. Crea `src/views/pacientes/Pacientes.jsx` con un componente exportado por defecto.
2. En `src/routes/Routes.jsx`, agrega el `import` con `lazy` y una ruta hija de `/`:

   ```jsx
   const Pacientes = Loadable(lazy(() => import("../views/pacientes/Pacientes.jsx")));
   // ...
   { path: "pacientes", element: <Pacientes /> },
   ```

3. Agrega una línea en `src/components/menuItems.js`. El menú lateral y el nombre de la página en la barra superior leen esa lista.