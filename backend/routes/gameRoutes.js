import jwt from "jsonwebtoken";
import express from "express";
import { handleUploadPresigned } from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";

import {
  getPublishedGames,
  getPublishedGame,
  getAdminGames,
  createHostedGame,
  createBlobGame,
  uploadGame,
  updateGame,
  deleteGame,
  serveGameAsset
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
  async (req, res) => {
    try {
      const jsonResponse = await handleUploadPresigned({
        body: req.body,
        request: req,

        getSignedToken: async (pathname, clientPayload) => {
          // Validate the application's short-lived upload JWT.
          const secret = process.env.BLOB_UPLOAD_SECRET;

          if (!secret) {
            throw new Error("Blob upload security is not configured.");
          }

          if (!clientPayload) {
            throw new Error("Upload authorization required.");
          }

          const decoded = jwt.verify(clientPayload, secret, {
            issuer: "arcade-zone"
          });

          if (
            decoded.role !== "admin" ||
            decoded.scope !== "blob:upload" ||
            !decoded.sub
          ) {
            throw new Error("Invalid upload authorization.");
          }

          // Validate the requested storage path.
          const validPath =
            /^arcade-games\/[a-z0-9-]+\/[a-zA-Z0-9._/-]+$/.test(pathname);

          if (
            !validPath ||
            pathname.includes("..") ||
            pathname.includes("//") ||
            pathname.startsWith("/")
          ) {
            throw new Error("Invalid or unsafe game file path.");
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

          // Generate a short-lived, path-scoped OIDC-compatible token.
          const token = await issueSignedToken({
            pathname,
            operations: ["put"],
            validUntil: Date.now() + 5 * 60 * 1000
          });

          return {
            token,
            urlOptions: {
              access: "public",
              allowedContentTypes: allowedTypes,
              maximumSizeInBytes: 25 * 1024 * 1024,
              addRandomSuffix: false
            }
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


// PUBLIC: SERVE UPLOADED GAME FILES
router.get("/:id/assets/*assetPath", serveGameAsset);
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
