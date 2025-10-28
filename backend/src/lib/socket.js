import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
    credentials: true,
  },
});

export function getReceiverSocketId(userId) {
  // Return the first active socket ID for the user (or adjust for broadcasting to all sockets)
  const socketIds = userSocketMap[userId] || [];
  return socketIds.length > 0 ? socketIds[0] : null;
}

const userSocketMap = {}; // { userId: [socketId1, socketId2, ...] }

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId;
  console.log("User ID from query:", userId);

  if (userId && userId !== "undefined" && userId !== "null") {
    // Initialize array for userId if it doesn't exist
    if (!userSocketMap[userId]) {
      userSocketMap[userId] = [];
    }
    // Add socket ID to the user's array if not already present
    if (!userSocketMap[userId].includes(socket.id)) {
      userSocketMap[userId].push(socket.id);
    }
    console.log("Updated userSocketMap:", JSON.stringify(userSocketMap, null, 2));
  }

  // Emit the list of online users (all userIds with at least one active socket)
  io.emit("getOnlineUsers", Object.keys(userSocketMap));
  console.log("Emitted getOnlineUsers with:", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    if (userId && userId !== "undefined" && userId !== "null") {
      // Remove the socket ID from the user's array
      userSocketMap[userId] = (userSocketMap[userId] || []).filter((id) => id !== socket.id);
      // If no sockets remain for the user, remove their entry
      if (userSocketMap[userId].length === 0) {
        delete userSocketMap[userId];
      }
      console.log("Updated userSocketMap after disconnect:", JSON.stringify(userSocketMap, null, 2));
    }
    // Emit updated list of online users
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
    console.log("Emitted getOnlineUsers with:", Object.keys(userSocketMap));
  });
});

export { io, app, server };