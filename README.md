# WilMechWare — Ingeniería Mecánica & IoT

Portafolio, plantillas y tutoriales. HTML/CSS/JS vanilla con [Vite](https://vite.dev) como build, desplegado en Vercel.

## Desarrollo

```bash
npm install
npm run dev       # servidor local con recarga en vivo
npm run build     # genera dist/
npm run preview   # sirve dist/ para revisarlo
npm run lint      # ESLint
npm run format    # Prettier
```

## Estructura

```
index.html templates.html tutorials.html about.html doc.html 404.html
src/
  partials/   header, footer, contacto, <head> compartidos (se insertan al compilar)
  data/       contenido editable en JSON  ← aquí se cambia casi todo
  js/main.js  comportamiento común (menú, animaciones, reloj, etc.)
  js/pages/   lógica de cada página
  js/lib/     utilidades: reveal, scramble, typewriter, tilt, filtros, YouTube
  styles/     tokens, base, layout, componentes, animaciones y estilos por página
public/       archivos estáticos (favicon, imágenes)
```

Los partials se incluyen con un comentario: `<!-- @include header active="home" -->`.

## Cómo agregar contenido

### Redes sociales y correo — `src/data/site.json`

Llena `url` en cada red y `email`. Mientras estén vacíos se muestran como **PRÓXIMAMENTE**.

```json
{ "label": "YOUTUBE", "icon": "▶", "url": "https://youtube.com/@tu-canal" }
```

### Videos — `src/data/tutorials.json`

Cada tutorial tiene `youtubeId`: es el código del enlace de YouTube
(`https://www.youtube.com/watch?v=`**`9QozCA2DqV0`**). Si el ID no existe o está vacío,
la tarjeta muestra **VIDEO_PRÓXIMAMENTE** automáticamente.

### Manual de un tutorial o plantilla — `src/data/docs.json`

Opcional. Si un `id` aparece aquí, la página `/doc?id=...` muestra además requisitos,
pasos con código (con botón copiar) y recursos descargables:

```json
{
  "id": "TUT-02",
  "title": "LECTURA PIN DIGITAL",
  "intro": "Resumen...",
  "requirements": ["ESP32", "Pulsador"],
  "steps": [{ "stepTitle": "1. Conexión", "content": "Texto", "code": "void setup() {}" }],
  "resources": [{ "label": "CÓDIGO ESP32/ARDUINO", "url": "https://github.com/..." }]
}
```

Los recursos sin `url` se ven deshabilitados.

### Plantillas — `src/data/templates.json`

`downloadUrl` (botón DESCARGAR) y `demoUrl` (botón DEMO). Vacíos o `#` = PRÓXIMAMENTE.

### Proyectos — `src/data/projects.json`

`status` puede ser `ONLINE` (sitio en línea), `REPO` (solo código en GitHub) o `BETA`. Se muestran en el orden del archivo.

### Foto de perfil

Guarda tu foto como `public/images/profile.jpg` (cuadrada). Si no existe, se muestran las iniciales.

## Despliegue

Vercel usa `vercel.json`: `npm run build` → `dist/`, con URLs limpias (`/about` en lugar de `/about.html`).
