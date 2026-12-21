const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);

const PUBLIC_DIR = path.join(__dirname, "public");
const ROOM_NAMES = ["General", "Amistad", "Música", "Juegos"];
const connectedUsers = new Map();

app.use(express.static(PUBLIC_DIR, { index: false }));
app.get("/", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "CONECTA2" });
});

function usersForRoom(room) {
  return Array.from(connectedUsers.values())
    .filter((user) => user.room === room)
    .map((user) => user.name);
}

function publishUsers(room) {
  io.to(room).emit("users", usersForRoom(room));
}

io.on("connection", (socket) => {
  socket.on("join", (payload = {}) => {
    const name = String(payload.name || "Invitado").trim().slice(0, 20) || "Invitado";
    const room = ROOM_NAMES.includes(payload.room) ? payload.room : "General";

    const previous = connectedUsers.get(socket.id);
    if (previous) {
      socket.leave(previous.room);
      connectedUsers.delete(socket.id);
      io.to(previous.room).emit("system", `${previous.name} ha salido de la sala.`);
      publishUsers(previous.room);
    }

    connectedUsers.set(socket.id, { name, room });
    socket.data.name = name;
    socket.data.room = room;
    socket.join(room);

    socket.emit("joined", { name, room, rooms: ROOM_NAMES });
    io.to(room).emit("system", `${name} ha entrado en la sala.`);
    publishUsers(room);
  });

  socket.on("message", (value) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const text = String(value || "").trim().slice(0, 500);
    if (!text) return;

    io.to(user.room).emit("message", {
      name: user.name,
      text,
      time: new Date().toISOString()
    });
  });

  socket.on("changeRoom", (requestedRoom) => {
    const user = connectedUsers.get(socket.id);
    if (!user || !ROOM_NAMES.includes(requestedRoom) || user.room === requestedRoom) return;

    const oldRoom = user.room;
    socket.leave(oldRoom);
    io.to(oldRoom).emit("system", `${user.name} ha salido de la sala.`);
    user.room = requestedRoom;
    socket.data.room = requestedRoom;
    socket.join(requestedRoom);

    socket.emit("roomChanged", requestedRoom);
    io.to(requestedRoom).emit("system", `${user.name} ha entrado en la sala.`);
    publishUsers(oldRoom);
    publishUsers(requestedRoom);
  });

  socket.on("disconnect", () => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;
    connectedUsers.delete(socket.id);
    io.to(user.room).emit("system", `${user.name} se ha desconectado.`);
    publishUsers(user.room);
  });
});

const PORT = Number(process.env.PORT) || 3000;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`CONECTA2 escuchando en el puerto ${PORT}`);
});
