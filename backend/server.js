import path from "path";
import { fileURLToPath } from "url";
import gameRoutes from "./routes/gameRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadedGamesDirectory = path.join(
  __dirname,
  "uploads",
  "games"
);


import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";


import healthRoutes from "./routes/healthRoutes.js";
import connectDB from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";


dotenv.config();

const app = express();
const httpServer = createServer(app);

const PORT = process.env.PORT || 5000;

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:3000"
).split(",");

app.use(helmet());

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

import fs from "fs";

// Uploaded game files (development setup)
fs.mkdirSync(uploadedGamesDirectory, { recursive: true });

app.use(
  "/uploaded-games",
  (req, res, next) => {
    // Allow uploaded HTML games to run their own scripts.
    res.removeHeader("Content-Security-Policy");
    next();
  },
  express.static(uploadedGamesDirectory, {
    index: "index.html",
    dotfiles: "deny"
  })
);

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

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ARCADE ZONE API is running 🎮"
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});


const startServer = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await connectDB();
    } else {
      console.warn("MongoDB URI not configured. Running without database.");
    }

    httpServer.listen(PORT, () => {
      console.log(`🚀 ARCADE ZONE API: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
