# CONECTA2
Chat público en tiempo real con salas General, Amistad, Música y Juegos.

## Render
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/health`

## Administrador
1. En Render, abre el servicio y entra en **Environment**.
2. Añade la variable `ADMIN_PASSWORD` con una contraseña larga y exclusiva.
3. Guarda los cambios y espera al redeploy.
4. Abre `https://TU-DOMINIO.onrender.com/admin`.

No compartas la contraseña ni la escribas en chats públicos. El panel permite ver usuarios conectados, expulsarlos y borrar mensajes recientes. Los mensajes se guardan solo en memoria y se pierden al reiniciar el servicio.
