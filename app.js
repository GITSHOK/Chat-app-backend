import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import groupRoutes from "./routes/group.js";


import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";

dotenv.config();

connectDB();

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://chat-app-frontend-pearl-phi.vercel.app",
    ],
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/group", groupRoutes);

const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://chat-app-frontend-pearl-phi.vercel.app",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.use((socket, next) => {

  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error("No Token"));
  }

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.user = decoded;

    next();

  } catch (err) {

    next(new Error("Invalid Token"));

  }

});

io.on("connection", (socket) => {
  console.log(socket.user);

  console.log("Connected:", socket.id);

  socket.on("join-room", (room) => {

    socket.join(room);

    console.log(`${socket.id} joined ${room}`);

    socket.emit("joined-room", room);

  });

  socket.on("private-message", (data) => {

    console.log("Message received:", data);

    io.to(data.receiver).emit("private-message", {
      from: socket.user.username,
      message: data.message,
    });

  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });

});

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});