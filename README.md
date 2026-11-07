# Meditasks

Aplicación web hecha con **React 19**, **Vite 8**, **Tailwind CSS 4**, **React Router 7** y **Lucide React**.

---

## 1. Requisitos previos

Instala lo siguiente antes de empezar:

- [Node.js](https://nodejs.org/) 20 o superior (incluye `npm`)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/) (recomendado)

Verifica que todo quedó instalado:

```bash
node -v
npm -v
git --version
```

## 2. Descargar el proyecto

1. Acepta la invitación al repositorio que te llegó por correo (o desde la pestaña *Notifications* de GitHub).
2. Configura tu nombre y correo en Git (solo la primera vez):

   ```bash
   git config --global user.name "Tu Nombre"
   git config --global user.email "tu-correo@ejemplo.com"
   ```

3. Clona el repositorio:

   ```bash
   git clone https://github.com/ignaciojgn/meditasks.git
   cd meditasks
   ```

4. Instala las dependencias:

   ```bash
   npm install
   ```

5. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

6. Abre <http://localhost:5173> en el navegador. Los cambios que guardes se reflejan automáticamente.

## 3. Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Inicia el proyecto en modo desarrollo |
| `npm run lint` | Revisa el código con ESLint |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |

> Este proyecto usa **npm**. No uses `pnpm` ni `yarn` para evitar conflictos con `package-lock.json`.

## 4. Cómo editar y colaborar

**Nunca hagas commits directamente en `main`.** Cada persona trabaja en su propia rama.

1. Actualiza tu copia local antes de empezar:

   ```bash
   git checkout main
   git pull origin main
   ```

2. Crea una rama para tu tarea:

   ```bash
   git checkout -b feature/nombre-de-tu-tarea
   ```

3. Haz tus cambios, revisa que todo funcione y guárdalos:

   ```bash
   npm run lint
   git add .
   git commit -m "Describe brevemente el cambio"
   ```

4. Sube tu rama a GitHub:

   ```bash
   git push -u origin feature/nombre-de-tu-tarea
   ```

5. En GitHub aparecerá un botón **Compare & pull request**. Ábrelo, describe qué hiciste y pide revisión a un compañero.
6. Cuando se apruebe, haz el **merge** y borra la rama. Luego vuelve al paso 1 para tu siguiente tarea.

### Convenciones

- **Ramas:** `feature/...` para funciones nuevas, `fix/...` para correcciones (ej: `feature/lista-de-tareas`).
- **Commits:** mensajes cortos y claros (ej: `Agrega formulario para crear tareas`).
- **Un Pull Request = una tarea.** Mientras más pequeño, más fácil de revisar.
- **No subas** `node_modules`, `dist` ni archivos `.env`. Ya están en `.gitignore`.

### Si hay conflictos

Si Git avisa de conflictos al hacer `git pull` o al abrir un Pull Request:

1. Abre los archivos marcados en VS Code; verás las opciones *Accept Current / Accept Incoming / Accept Both*.
2. Resuelve cada conflicto, guarda y haz `git add .` y `git commit`.
3. Ante la duda, avisa al compañero que tocó el mismo archivo.

## 5. Cómo agregar una vista nueva

1. Crea `src/views/pacientes/Pacientes.jsx` que exporte un componente.
2. En `src/routes/Routes.jsx`, agrega el `import` con `lazy` y una ruta hija de `/`.
3. Agrega una línea en `src/components/menuItems.js`. El menú lateral y el nombre de la página en la barra superior leen esa lista.