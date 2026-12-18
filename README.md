# CONECTA2
**Donde las conversaciones nunca terminan.**

Chat público en tiempo real con salas, entrada con nombre temporal, emojis y reproductor de audio por enlace directo.

## Configuración en Render
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

La página principal está en `public/index.html`. El servidor utiliza Express y Socket.IO.

## Limitaciones importantes
No incluye cuentas, moderación avanzada ni almacenamiento permanente de mensajes. Los nombres son temporales y no están verificados. El reproductor necesita un enlace directo a un archivo de audio compatible.
