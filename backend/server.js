
import { createServer } from "http";
import { Server } from "socket.io";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

const httpServer = createServer(app);

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
).split(",").map((origin) => origin.trim());

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Player disconnected:", socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`ARCADE ZONE API running on port ${PORT}`);
});
