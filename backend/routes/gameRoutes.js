
import express from "express";

import {
  getPublishedGames,
  getPublishedGame,
  getAdminGames,
  createHostedGame,
  uploadGame,
  updateGame,
  deleteGame
} from "../controllers/gameController.js";

import {
  uploadGameZip
} from "../middleware/uploadMiddleware.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

/* =========================================
   PUBLIC GAME ROUTES
========================================= */

// Get all published and active games
router.get("/", getPublishedGames);

// Get one published game by its ID
router.get("/:id", getPublishedGame);

/* =========================================
   ADMIN PROTECTION
   All routes below require admin access.
========================================= */

router.use(protect, adminOnly);

// Get every game, including unpublished games
router.get("/admin", getAdminGames);

// Add a game using a hosted HTTPS URL
router.post("/", createHostedGame);

// Upload a game ZIP archive
router.post("/upload", uploadGameZip, uploadGame);

// Update game details
router.patch("/:id", updateGame);

// Delete an uploaded or hosted game
router.delete("/:id", deleteGame);

export default router;
