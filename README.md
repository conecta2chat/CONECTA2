# CONECTA2 — administración integrada y radio LOS40

## Archivos
- `server.js`: servidor Express + Socket.IO y API de administración protegida.
- `public/index.html`: chat, botón de administración integrado, reproductor y LOS40 en directo.
- `public/admin.html`: redirección al chat con administración integrada.

## Render
Configura la variable de entorno `ADMIN_PASSWORD` con una contraseña privada y vuelve a desplegar.
Build command: `npm install`
Start command: `npm start`

La radio LOS40 se reproduce como stream de audio desde el navegador del visitante. Si el proveedor cambia la dirección del stream, puede dejar de funcionar; también se puede abrir la emisión desde https://los40.com/escucha-los40-en-tus-dispositivos/.
