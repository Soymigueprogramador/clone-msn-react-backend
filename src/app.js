// backend/server.js
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from 'dotenv';

dotenv.config(); // Integracion de dotenv

const app = express();
const httpServer = createServer(app);

// Configuración de Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // dirección de tu frontend
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Rutas simples
app.get("/", (req, res) => {
  res.send("Servidor de chat corriendo!");
});

// Almacenamiento temporal de usuarios y mensajes
let users = []; // { socketId, userId, nick, status }
let history = {}; // { roomId: [{ from, to, text, timestamp }] }

// Socket.io
io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);

  // Login
  socket.on("login", ({ userId, nick, status }) => {
    users.push({ socketId: socket.id, userId, nick, status });
    io.emit("presence:list", users);
  });

  // Unirse a la sala
  socket.on("chat:join", ({ me, other }) => {
    const roomId = [me, other].sort().join("_");
    socket.join(roomId);
    if (!history[roomId]) history[roomId] = [];
    socket.emit("chat:history", { room: roomId, history: history[roomId] });
  });

  // Enviar mensaje
  socket.on("chat:message", ({ from, to, text }) => {
    const roomId = [from, to].sort().join("_");
    const msg = { from, to, text, timestamp: Date.now() };
    history[roomId] = history[roomId] || [];
    history[roomId].push(msg);
    io.to(roomId).emit("chat:message", msg);
  });

  // Indicador de escritura
  socket.on("chat:typing", ({ me, other, typing }) => {
    const roomId = [me, other].sort().join("_");
    socket.to(roomId).emit("chat:typing", { from: me, typing });
  });

  // Nudge
  socket.on("chat:nudge", ({ from, to }) => {
    const roomId = [from, to].sort().join("_");
    socket.to(roomId).emit("chat:nudge");
  });

  // Desconexión
  socket.on("disconnect", () => {
    users = users.filter(u => u.socketId !== socket.id);
    io.emit("presence:list", users);
    console.log("Cliente desconectado:", socket.id);
  });
});

// Levantar servidor
const PORT = process.env.PORT || 8080;
httpServer.listen(PORT, () => {
  console.log(`Servidor corriendo en ${PORT}`);
});