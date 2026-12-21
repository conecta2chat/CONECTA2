const express = require("express");
const http = require("http");
const path = require("path");
const crypto = require("crypto");
const { Server } = require("socket.io");
const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);
const PUBLIC_DIR = path.join(__dirname, "public");
const ROOM_NAMES = ["General", "Amistad", "Música", "Juegos"];
const connectedUsers = new Map();
const adminTokens = new Set();
const messageHistory = new Map(ROOM_NAMES.map(r => [r, []]));
app.use(express.json({limit:"10kb"}));
app.use(express.static(PUBLIC_DIR, { index: false }));
app.get("/", (_req,res)=>res.sendFile(path.join(PUBLIC_DIR,"index.html")));
app.get("/admin", (_req,res)=>res.redirect("/#admin"));
app.get("/health", (_req,res)=>res.status(200).json({status:"ok",service:"CONECTA2"}));
function isAdmin(req){ const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,""); return token && adminTokens.has(token); }
app.post("/api/admin/login",(req,res)=>{
 const configured=process.env.ADMIN_PASSWORD;
 if(!configured) return res.status(503).json({error:"Falta configurar ADMIN_PASSWORD en Render."});
 const supplied=String(req.body.password||"");
 const a=Buffer.from(supplied), b=Buffer.from(configured);
 if(a.length!==b.length || !crypto.timingSafeEqual(a,b)) return res.status(401).json({error:"Contraseña incorrecta."});
 const token=crypto.randomBytes(32).toString("hex"); adminTokens.add(token); res.json({token});
});
app.use("/api/admin",(req,res,next)=>{ if(!isAdmin(req)) return res.status(401).json({error:"No autorizado"}); next(); });
app.get("/api/admin/users",(_req,res)=>res.json(Array.from(connectedUsers.entries()).map(([id,u])=>({id,name:u.name,room:u.room}))));
app.get("/api/admin/messages",(_req,res)=>res.json(ROOM_NAMES.flatMap(room=>(messageHistory.get(room)||[]).map(m=>({...m,room})))));
app.post("/api/admin/kick",(req,res)=>{const id=String(req.body.id||"");const s=io.sockets.sockets.get(id);if(!s)return res.status(404).json({error:"Usuario no encontrado"});s.emit("system","Has sido desconectado por el administrador.");s.disconnect(true);res.json({ok:true});});
app.post("/api/admin/delete-message",(req,res)=>{const id=String(req.body.id||"");let found=false;for(const room of ROOM_NAMES){const list=messageHistory.get(room);const index=list.findIndex(m=>m.id===id);if(index>=0){list.splice(index,1);io.to(room).emit("messageDeleted",id);found=true;break;}}if(!found)return res.status(404).json({error:"Mensaje no encontrado"});res.json({ok:true});});
app.post("/api/admin/logout",(req,res)=>{const token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");adminTokens.delete(token);res.json({ok:true});});
function usersForRoom(room){return Array.from(connectedUsers.values()).filter(u=>u.room===room).map(u=>u.name);}
function publishUsers(room){io.to(room).emit("users",usersForRoom(room));}
io.on("connection",socket=>{
 socket.on("join",(payload={})=>{const name=String(payload.name||"Invitado").trim().slice(0,20)||"Invitado";const room=ROOM_NAMES.includes(payload.room)?payload.room:"General";const color=/^#[0-9a-fA-F]{6}$/.test(String(payload.color||""))?String(payload.color):"#35b8ff";const avatar=typeof payload.avatar==="string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(payload.avatar) && payload.avatar.length<=100000 ? payload.avatar : "";const previous=connectedUsers.get(socket.id);if(previous){socket.leave(previous.room);connectedUsers.delete(socket.id);io.to(previous.room).emit("system",`${previous.name} ha salido de la sala.`);publishUsers(previous.room);}connectedUsers.set(socket.id,{name,room,color,avatar});socket.data.name=name;socket.data.room=room;socket.join(room);socket.emit("joined",{name,room,rooms:ROOM_NAMES});io.to(room).emit("system",`${name} ha entrado en la sala.`);publishUsers(room);});
 socket.on("message",value=>{const user=connectedUsers.get(socket.id);if(!user)return;const text=String(value||"").trim().slice(0,500);if(!text)return;const msg={id:crypto.randomUUID(),name:user.name,color:user.color,avatar:user.avatar,text,time:new Date().toISOString()};const list=messageHistory.get(user.room);list.push(msg);if(list.length>200)list.shift();io.to(user.room).emit("message",msg);});
 socket.on("changeRoom",requested=>{const user=connectedUsers.get(socket.id);if(!user||!ROOM_NAMES.includes(requested)||user.room===requested)return;const old=user.room;socket.leave(old);io.to(old).emit("system",`${user.name} ha salido de la sala.`);user.room=requested;socket.data.room=requested;socket.join(requested);socket.emit("roomChanged",requested);io.to(requested).emit("system",`${user.name} ha entrado en la sala.`);publishUsers(old);publishUsers(requested);});
 socket.on("disconnect",()=>{const user=connectedUsers.get(socket.id);if(!user)return;connectedUsers.delete(socket.id);io.to(user.room).emit("system",`${user.name} se ha desconectado.`);publishUsers(user.room);});
});
const PORT=Number(process.env.PORT)||3000;httpServer.listen(PORT,"0.0.0.0",()=>console.log(`CONECTA2 escuchando en el puerto ${PORT}`));
