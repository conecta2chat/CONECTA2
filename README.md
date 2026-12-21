# CONECTA2 — versión nueva

**Lema:** Donde las conversaciones nunca terminan.

## Estructura
- `server.js`: servidor Express y Socket.IO.
- `package.json`: dependencias y comando de inicio.
- `public/index.html`: página principal del chat.
- `render.yaml`: configuración de despliegue.

## Render
Este proyecto está preparado para un servicio Web Service en Render:
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Plan: Free, si está disponible en tu cuenta.

La página principal se sirve expresamente desde `public/index.html`. La ruta `/health` permite comprobar que el servidor está activo.

## Funciones
- Chat en tiempo real.
- Salas General, Amistad, Música y Juegos.
- Entrada con nombre temporal, sin registro.
- Lista de usuarios conectados por sala.
- Selector sencillo de emojis.
- Reproductor para enlaces directos a archivos de audio.

## Limitaciones
No guarda mensajes cuando se reinicia el servidor. No hay cuentas verificadas ni moderación avanzada. Los nombres son temporales y cualquiera puede usar el mismo nombre. El reproductor necesita una URL directa de audio compatible.
