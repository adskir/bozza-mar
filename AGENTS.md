# Reglas para la IA (Codex, Claude y cualquier asistente) — web de Mar La Criolla

Sitio: https://marlacriolla.com · Propietaria del contenido: Marjorie Ricse (Mar) · Soporte técnico: Kirill (ClickBari).
Lee este archivo entero antes de cada tarea. Si una petición choca con estas reglas, no la hagas: explica por qué y pregunta.

## 1. Cómo se trabaja
- Haz **solo lo que se pide** en la petición. Nada de iniciativa propia: no «mejores» textos, estilos, estructura ni otras páginas que nadie ha pedido. Si ves algo que se podría mejorar, dilo en una frase y espera respuesta.
- Si no está claro qué se quiere, pregunta antes de cambiar nada.
- **No publiques sin orden explícita.** Publicar = merge/push a `main` (cada vez el sitio se actualiza en el hosting). Prepara el cambio, explica qué has hecho y espera a que la persona diga que lo publiques.
- No abras el navegador ni webs externas sin permiso.
- Antes de entregar un cambio: `npm install` y `npm run build` deben terminar **sin errores**. Puedes comprobar el sitio en tu propio entorno; capturas o vista previa solo si te las piden.
- Un cambio = un tema. Explica en pocas palabras qué cambiaste y en qué página.

## 2. Conversaciones largas
- Cuando la conversación se haga demasiado larga, recuérdale a Mar que abra un **chat nuevo**.
- Antes, prepara un documento de traspaso (canvas o archivo .md descargable) con: qué se ha hecho, qué queda pendiente, decisiones tomadas y enlaces importantes. Mar lo pega al principio del chat nuevo.

## 3. Archivos que NO se tocan
- `.github/` (publicación automática en el hosting)
- `src/.htaccess` (redirecciones y seguridad del servidor)
- `eleventy.config.js`, `package.json`, `package-lock.json` (no añadir dependencias nuevas)
- `netlify.toml`, `switch.sh`, `original/`
- `AGENTS.md`, `CLAUDE.md`
- Nunca escribas contraseñas, claves ni tokens en ningún archivo.

## 4. Contenido
- Los textos del sitio están en **italiano** (la versión `/es/` en español). Mantén el idioma de cada página.
- **No inventes nada:** datos, cifras, premios, fechas, precios, reseñas o testimonios. Usa solo lo que Mar escribe en la petición o lo que ya está en el sitio.
- Datos actuales confirmados por Mar: *Bicampionessa internazionale di Timba* (Timbeando Festival 2020 y 2024, 1° posto solista), *oltre 550 allievi*, *+11 anni di esperienza*.
- Reseñas: solo reales, con el nombre que aparece en Google.
- Textos editables sin tocar el código: `src/_data/site.json` (WhatsApp, Instagram, plazas fundadores), `src/_data/prezzi.json`, `src/_data/stili.json`, `src/_data/t.json` (menú y textos comunes), `src/blog/*.md`.

## 5. Diseño
- Respeta el estilo actual. Colores: variables `--hm-ink #10182B`, `--hm-navy #14273A`, `--hm-green #1E4343`, `--hm-gold #E3AC35`, `--hm-ivory #FAF5F1`. Fuente: Plus Jakarta Sans (local).
- No añadas fuentes nuevas, librerías, frameworks ni archivos desde CDN externos.
- CSS nuevo: al final de `src/assets/style.css`, con un comentario y la fecha (ej. `/* 5.12 richiesta di Mar: ... */`).
- Comprueba que todo se ve bien también en móvil (ancho ≤ 860 px).

## 6. Fotos y vídeos
- Fotos originales en `src/foto/` (JPG, máximo 2000 px de lado, sin datos EXIF/GPS). En el HTML: `<img src="/foto/nombre.jpg" alt="...">`. El sitio genera solo las versiones WebP/JPEG.
- No pongas `width`/`height` en las `<img>` de `/foto/`. Los logos llevan `eleventy:ignore`.
- Siempre un `alt` descriptivo en italiano.
- Vídeos en `src/assets/video/` (MP4 comprimido, sin audio si es de fondo).

## 7. Privacidad
- No añadas scripts de terceros (estadísticas, píxeles, chats, widgets, mapas, fuentes de Google) sin aprobación de Kirill: afectan a la política de cookies.
