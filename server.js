const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));
app.get("/", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));
app.get("/health", (_req, res) => res.json({ ok: true }));

const rooms = ["General", "Amistad", "Música", "Juegos"];
const users = new Map();

function usersIn(room) {
  return [...users.values()].filter(user => user.room === room).map(user => user.name);
}

io.on("connection", socket => {
  socket.on("join", data => {
    const name = String(data?.name || "Invitado").trim().slice(0, 20) || "Invitado";
    const room = rooms.includes(data?.room) ? data.room : "General";
    const previous = users.get(socket.id);
    if (previous) socket.leave(previous.room);
    users.set(socket.id, { name, room });
    socket.join(room);
    socket.emit("joined", { name, room });
    io.to(room).emit("system", `${name} ha entrado en la sala.`);
    io.to(room).emit("users", usersIn(room));
  });

  socket.on("message", value => {
    const user = users.get(socket.id);
    if (!user) return;
    const text = String(value || "").trim().slice(0, 500);
    if (!text) return;
    io.to(user.room).emit("message", {
      name: user.name,
      text,
      time: new Date().toISOString()
    });
  });

  socket.on("changeRoom", room => {
    const user = users.get(socket.id);
    if (!user || !rooms.includes(room) || user.room === room) return;
    const oldRoom = user.room;
    socket.leave(oldRoom);
    io.to(oldRoom).emit("system", `${user.name} ha salido de la sala.`);
    io.to(oldRoom).emit("users", usersIn(oldRoom));
    user.room = room;
    socket.join(room);
    socket.emit("roomChanged", room);
    io.to(room).emit("system", `${user.name} ha entrado en la sala.`);
    io.to(room).emit("users", usersIn(room));
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (!user) return;
    users.delete(socket.id);
    io.to(user.room).emit("system", `${user.name} se ha desconectado.`);
    io.to(user.room).emit("users", usersIn(user.room));
  });
});

const port = process.env.PORT || 3000;
server.listen(port, "0.0.0.0", () => console.log(`CONECTA2 activo en puerto ${port}`));
