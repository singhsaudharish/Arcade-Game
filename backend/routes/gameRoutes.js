import jwt from "jsonwebtoken";
import express from "express";
import { handleUpload } from "@vercel/blob/client";

import {
  getPublishedGames,
  getPublishedGame,
  getAdminGames,
  createHostedGame,
  createBlobGame,
  uploadGame,
  updateGame,
  deleteGame
} from "../controllers/gameController.js";

import { uploadGameZip } from "../middleware/uploadMiddleware.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// =========================================
// PUBLIC ROUTES
// =========================================

router.get("/", getPublishedGames);

// =========================================
// ADMIN: GET ALL GAMES
// =========================================

router.get("/admin", protect, adminOnly, getAdminGames);

// =========================================
// VERCEL BLOB CLIENT UPLOAD TOKEN
// =========================================

// =========================================
// ADMIN: CREATE SHORT-LIVED BLOB UPLOAD SESSION
// =========================================

router.post("/upload-session", protect, adminOnly, (req, res) => {
  try {
    const secret = process.env.BLOB_UPLOAD_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Blob upload security is not configured."
      });
    }

    const uploadToken = jwt.sign(
      {
        sub: String(req.player._id),
        role: "admin",
        scope: "blob:upload"
      },
      secret,
      {
        expiresIn: "5m",
        issuer: "arcade-zone"
      }
    );

    return res.status(200).json({
      success: true,
      uploadToken,
      expiresIn: 300
    });
  } catch (error) {
    console.error("Upload session error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not create upload session."
    });
  }
});


router.post(
  "/upload-token",
 (req, res, next) => {
  // Vercel verifies the signature of completion callbacks.
  if (req.body?.type === "blob.upload-completed") {
    return next();
  }

  try {
    const secret = process.env.BLOB_UPLOAD_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Blob upload security is not configured."
      });
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Upload authorization required."
      });
    }

    const token = authHeader.slice(7);

    const decoded = jwt.verify(token, secret, {
      issuer: "arcade-zone"
    });

    if (
      decoded.role !== "admin" ||
      decoded.scope !== "blob:upload" ||
      !decoded.sub
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid upload authorization."
      });
    }

    req.player = {
      _id: decoded.sub,
      role: decoded.role
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Upload authorization expired or invalid."
    });
  }
},

  
  async (req, res) => {
    try {
      const jsonResponse = await handleUpload({
        body: req.body,
        request: req,

        onBeforeGenerateToken: async (pathname) => {
          const validPath =
            /^arcade-games\/[a-z0-9-]+\/[a-zA-Z0-9._/-]+$/.test(pathname);

          if (!validPath) {
            throw new Error("Invalid game file path.");
          }

          if (
            pathname.includes("..") ||
            pathname.includes("//") ||
            pathname.startsWith("/")
          ) {
            throw new Error("Unsafe file path.");
          }

          
            const allowedTypes = [
  "text/html",
  "text/css",
  "text/javascript",
  "application/javascript",
  "application/json",
  "text/plain",
  "application/xml",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/mp4",
  "video/mp4",
  "video/webm",
  "font/woff",
  "font/woff2",
  "font/ttf",
  "font/otf",
  "application/wasm",
  "model/gltf-binary",
  "model/gltf+json",
  "application/pdf",
  "application/octet-stream"
];

          return {
            allowedContentTypes: allowedTypes,
            maximumSizeInBytes: 25 * 1024 * 1024,
            addRandomSuffix: false,

            tokenPayload: JSON.stringify({
              uploadedBy: String(req.player._id),
              role: req.player.role
            })
          };
        },

        onUploadCompleted: async ({ blob }) => {
          console.log("Game asset uploaded:", blob.pathname);
        }
      });

      return res.status(200).json(jsonResponse);
    } catch (error) {
      console.error("Blob upload error:", error);

      return res.status(400).json({
        success: false,
        message: error.message || "Game asset upload failed."
      });
    }
  }
);

// =========================================
// PUBLIC: GET ONE GAME
// =========================================

router.get("/:id", getPublishedGame);

// =========================================
// PROTECTED ADMIN ROUTES
// =========================================

router.use(protect, adminOnly);

// Create hosted game
router.post("/", createHostedGame);

// Create game using Vercel Blob assets
router.post("/blob", createBlobGame);

// Legacy ZIP upload route
router.post("/upload", uploadGameZip, uploadGame);

// Update game
router.patch("/:id", updateGame);

// Delete game
router.delete("/:id", deleteGame);

export default router;
