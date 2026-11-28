
import Game from "../models/Game.js";
import { del } from "@vercel/blob";
import {
  validateAndExtractZip,
  cleanupUploadedZip
} from "../middleware/uploadMiddleware.js";

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKEND_ROOT = path.resolve(__dirname, "..");
const UPLOADS_ROOT = path.join(BACKEND_ROOT, "uploads", "games");

const createSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const parseArray = (value, fallback = []) => {
  if (Array.isArray(value)) return value;

  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
};

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return value === true || value === "true";
};

const validateHostedUrl = (value) => {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;

    if (
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      url.hostname === "127.0.0.1" ||
      url.hostname === "::1" ||
      url.hostname.startsWith("10.") ||
      url.hostname.startsWith("192.168.") ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(url.hostname)
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

const findIndexHtml = async (directory) => {
  const entries = await fs.promises.readdir(directory, {
    withFileTypes: true
  });

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (
      entry.isFile() &&
      entry.name.toLowerCase() === "index.html"
    ) {
      return fullPath;
    }

    if (entry.isDirectory()) {
      const result = await findIndexHtml(fullPath);
      if (result) return result;
    }
  }

  return null;
};

const buildGameData = (body, defaults = {}) => ({
  title: String(body.title || defaults.title || "").trim(),
  category: String(body.category || defaults.category || "arcade").trim(),
  categoryName: String(
    body.categoryName || defaults.categoryName || body.category || "Arcade"
  ).trim(),
  shortDescription: String(
    body.shortDescription || defaults.shortDescription || ""
  ).trim(),
  fullDescription: String(
    body.fullDescription || defaults.fullDescription || ""
  ).trim(),
  thumbnail: String(body.thumbnail || defaults.thumbnail || "").trim(),
  banner: String(body.banner || defaults.banner || "").trim(),
  developer: String(body.developer || defaults.developer || "ARCADE ZONE").trim(),
  aspectRatio: String(body.aspectRatio || defaults.aspectRatio || "16:9"),
  highScoreKey: String(
    body.highScoreKey || defaults.highScoreKey || ""
  ).trim(),
  tags: parseArray(body.tags, defaults.tags || []),
  controls: parseArray(body.controls, defaults.controls || []),
  featured: parseBoolean(body.featured, defaults.featured || false),
  isPopular: parseBoolean(body.isPopular, defaults.isPopular || false),
  isNew: parseBoolean(body.isNew, defaults.isNew || true),
  published: parseBoolean(body.published, defaults.published ?? true),
  isActive: parseBoolean(body.isActive, defaults.isActive ?? true)
});

const makeUniqueId = async (title) => {
  const base = createSlug(title) || "new-game";
  let id = base;
  let counter = 1;

  while (await Game.exists({ id })) {
    id = `${base}-${counter}`;
    counter += 1;
  }

  return id;
};


const getPublicGameData = (game) => {
  if (
    game.storageType !== "upload" ||
    !game.blobPrefix ||
    !game.gameUrl
  ) {
    return game;
  }

  try {
    const url = new URL(game.gameUrl);
    const pathname = decodeURIComponent(url.pathname);
    const prefix = `/${game.blobPrefix}/`;

    if (!pathname.startsWith(prefix)) {
      return game;
    }

    const assetPath = pathname.slice(prefix.length);

    const encodedPath = assetPath
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    return {
      ...game,
      gameUrl: `/api/games/${encodeURIComponent(game.id)}/assets/${encodedPath}`
    };
  } catch {
    return game;
  }
};



const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message
  });

/* =========================================
   PUBLIC: GET PUBLISHED GAMES
========================================= */

export const getPublishedGames = async (req, res) => {
  try {
    const games = await Game.find({
      published: true,
      isActive: true
    })
      .select(
        "-uploadPath -originalFilename -fileSize -checksum -blobUrls"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: games.length,
      games: games.map(getPublicGameData)
    });
  } catch (error) {
    console.error("Get published games error:", error);
    return sendError(res, 500, "Unable to load games.");
  }
};

/* =========================================
   PUBLIC: GET ONE PUBLISHED GAME
========================================= */

export const getPublishedGame = async (req, res) => {
  try {
    const game = await Game.findOne({
      id: req.params.id,
      published: true,
      isActive: true
    })
      .select(
        "-uploadPath -originalFilename -fileSize -checksum -blobUrls"
      )
      .lean();

    if (!game) {
      return sendError(res, 404, "Game not found.");
    }

    return res.json({
      success: true,
      game: getPublicGameData(game)
    });
  } catch (error) {
    console.error("Get game error:", error);
    return sendError(res, 500, "Unable to load this game.");
  }
};

/* =========================================
   ADMIN: GET ALL GAMES
========================================= */

export const getAdminGames = async (req, res) => {
  try {
    const games = await Game.find({})
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: games.length,
      games
    });
  } catch (error) {
    console.error("Get admin games error:", error);
    return sendError(res, 500, "Unable to load admin games.");
  }
};

/* =========================================
   ADMIN: CREATE HOSTED GAME
========================================= */

export const createHostedGame = async (req, res) => {
  try {
    const { title, gameUrl } = req.body;

    if (!title?.trim()) {
      return sendError(res, 400, "Game title is required.");
    }

    if (!gameUrl || !validateHostedUrl(gameUrl)) {
      return sendError(
        res,
        400,
        "Enter a valid public HTTPS game URL."
      );
    }

    const id = await makeUniqueId(title);
    const slug = id;

    const game = await Game.create({
      id,
      slug,
      ...buildGameData(req.body),
      gameType: "iframe",
      gameUrl,
      storageType: "hosted",
      createdBy: req.player._id
    });

    return res.status(201).json({
      success: true,
      message: "Hosted game added successfully.",
      game
    });
  } catch (error) {
    console.error("Create hosted game error:", error);

    if (error.code === 11000) {
      return sendError(res, 409, "A game with this identifier already exists.");
    }

    return sendError(res, 500, "Unable to create hosted game.");
  }
};

/* =========================================
   ADMIN: CREATE GAME FROM VERCEL BLOB ASSETS
========================================= */

export const createBlobGame = async (req, res) => {
  try {
    const {
      title,
      gameUrl,
      blobPrefix,
      blobUrls,
      originalFilename,
      fileSize,
      checksum
    } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return sendError(res, 400, "Game title is required.");
    }

    if (
      typeof blobPrefix !== "string" ||
      !/^arcade-games\/[a-z0-9-]{3,160}$/.test(blobPrefix)
    ) {
      return sendError(res, 400, "Invalid game storage folder.");
    }

    if (
      !Array.isArray(blobUrls) ||
      blobUrls.length < 1 ||
      blobUrls.length > 300
    ) {
      return sendError(
        res,
        400,
        "The game must contain between 1 and 300 files."
      );
    }

    const normalizedUrls = [...new Set(blobUrls)];

    if (normalizedUrls.length !== blobUrls.length) {
      return sendError(res, 400, "Duplicate game asset URLs are not allowed.");
    }

    const validBlobUrl = (value) => {
      try {
        if (typeof value !== "string") return false;

        const url = new URL(value);
        const decodedPath = decodeURIComponent(url.pathname);

        return (
          url.protocol === "https:" &&
          url.hostname.endsWith(".public.blob.vercel-storage.com") &&
          decodedPath.startsWith(`/${blobPrefix}/`) &&
          !decodedPath.includes("..")
        );
      } catch {
        return false;
      }
    };

    if (!normalizedUrls.every(validBlobUrl)) {
      return sendError(res, 400, "One or more game asset URLs are invalid.");
    }

    if (
      typeof gameUrl !== "string" ||
      !normalizedUrls.includes(gameUrl) ||
      !gameUrl.toLowerCase().split("?")[0].endsWith("/index.html")
    ) {
      return sendError(
        res,
        400,
        "A valid uploaded index.html file is required."
      );
    }

    const parsedFileSize = Number(fileSize);

    if (
      !Number.isFinite(parsedFileSize) ||
      parsedFileSize < 1 ||
      parsedFileSize > 200 * 1024 * 1024
    ) {
      return sendError(
        res,
        400,
        "The extracted game size must not exceed 200 MB."
      );
    }

    const id = await makeUniqueId(title);
    const slug = id;

    const game = await Game.create({
      id,
      slug,
      ...buildGameData(req.body),
      gameType: "iframe",
      gameUrl,
      storageType: "upload",
      originalFilename: String(originalFilename || "game.zip").slice(0, 255),
      uploadPath: "",
      fileSize: parsedFileSize,
      checksum: String(checksum || "").slice(0, 128),
      blobPrefix,
      blobUrls: normalizedUrls,
      createdBy: req.player._id
    });

    return res.status(201).json({
      success: true,
      message: "Game assets saved and game published successfully.",
      game
    });
  } catch (error) {
    console.error("Create Blob game error:", error);

    if (error.code === 11000) {
      return sendError(res, 409, "A game with this identifier already exists.");
    }

    return sendError(res, 500, "Unable to save the uploaded game.");
  }
};

/* =========================================
   ADMIN: LEGACY ZIP GAME UPLOAD
========================================= */

export const uploadGame = async (req, res) => {
  let gameDirectory = null;

  try {
    if (!req.file) {
      return sendError(res, 400, "Please select a ZIP game file.");
    }

    const { title } = req.body;

    if (!title?.trim()) {
      await cleanupUploadedZip(req.file.path);
      return sendError(res, 400, "Game title is required.");
    }

    const id = await makeUniqueId(title);
    const slug = id;

    gameDirectory = path.join(UPLOADS_ROOT, id);

    await fs.promises.mkdir(UPLOADS_ROOT, { recursive: true });

    const extraction = await validateAndExtractZip(
      req.file.path,
      gameDirectory
    );

    const indexPath = await findIndexHtml(gameDirectory);

    if (!indexPath) {
      throw new Error("No index.html file was found in the ZIP archive.");
    }

    const relativeIndexPath = path
      .relative(gameDirectory, indexPath)
      .split(path.sep)
      .join("/");

    const gameUrl = `/uploaded-games/${id}/${relativeIndexPath}`;

    const checksum = await new Promise((resolve, reject) => {
      const hash = crypto.createHash("sha256");
      const stream = fs.createReadStream(req.file.path);

      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("error", reject);
      stream.on("end", () => resolve(hash.digest("hex")));
    });

    const game = await Game.create({
      id,
      slug,
      ...buildGameData(req.body),
      gameType: "iframe",
      gameUrl,
      storageType: "upload",
      originalFilename: req.file.originalname,
      uploadPath: path.relative(BACKEND_ROOT, gameDirectory),
      fileSize: extraction.totalSize,
      checksum,
      createdBy: req.player._id
    });

    await cleanupUploadedZip(req.file.path);

    return res.status(201).json({
      success: true,
      message: "Game uploaded and saved successfully.",
      game
    });
  } catch (error) {
    console.error("Upload game error:", error);

    if (req.file?.path) {
      await cleanupUploadedZip(req.file.path);
    }

    if (gameDirectory) {
      await fs.promises.rm(gameDirectory, {
        recursive: true,
        force: true
      }).catch(() => {});
    }

    if (error.code === 11000) {
      return sendError(res, 409, "A game with this identifier already exists.");
    }

    return sendError(
      res,
      400,
      error.message || "Unable to upload this game."
    );
  }
};

/* =========================================
   ADMIN: UPDATE GAME
========================================= */

export const updateGame = async (req, res) => {
  try {
    const game = await Game.findOne({ id: req.params.id });

    if (!game) {
      return sendError(res, 404, "Game not found.");
    }

    const allowedFields = [
      "title",
      "category",
      "categoryName",
      "shortDescription",
      "fullDescription",
      "thumbnail",
      "banner",
      "developer",
      "aspectRatio",
      "highScoreKey"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        game[field] = String(req.body[field]).trim();
      }
    }

    if (req.body.tags !== undefined) {
      game.tags = parseArray(req.body.tags);
    }

    if (req.body.controls !== undefined) {
      game.controls = parseArray(req.body.controls);
    }

    const booleanFields = [
      "featured",
      "isPopular",
      "isNew",
      "published",
      "isActive"
    ];

    for (const field of booleanFields) {
      if (req.body[field] !== undefined) {
        game[field] = parseBoolean(req.body[field]);
      }
    }

    if (req.body.gameUrl !== undefined) {
      if (
        game.storageType === "hosted" &&
        !validateHostedUrl(req.body.gameUrl)
      ) {
        return sendError(res, 400, "Enter a valid public HTTPS game URL.");
      }

      if (game.storageType !== "hosted") {
        return sendError(
          res,
          400,
          "The game URL for an uploaded or local game cannot be changed here."
        );
      }

      game.gameUrl = req.body.gameUrl;
    }

    await game.save();

    return res.json({
      success: true,
      message: "Game updated successfully.",
      game
    });
  } catch (error) {
    console.error("Update game error:", error);
    return sendError(res, 500, "Unable to update game.");
  }
};

/* =========================================
   ADMIN: DELETE GAME
========================================= */

export const deleteGame = async (req, res) => {
  try {
    const game = await Game.findOne({ id: req.params.id });

    if (!game) {
      return sendError(res, 404, "Game not found.");
    }

    if (game.storageType === "local") {
      return sendError(
        res,
        400,
        "Built-in games cannot be deleted from the server catalog."
      );
    }

    if (game.storageType === "upload") {
      // New uploads are stored in Vercel Blob.
      if (Array.isArray(game.blobUrls) && game.blobUrls.length > 0) {
        await del(game.blobUrls);
      } else {
        // Support cleanup for older locally stored game uploads.
        const safeDirectory = path.resolve(UPLOADS_ROOT, game.id);

        if (!safeDirectory.startsWith(UPLOADS_ROOT + path.sep)) {
          return sendError(res, 400, "Invalid game storage path.");
        }

        await fs.promises.rm(safeDirectory, {
          recursive: true,
          force: true
        });
      }
    }

    await Game.deleteOne({ _id: game._id });

    return res.json({
      success: true,
      message: "Game deleted successfully."
    });
  } catch (error) {
    console.error("Delete game error:", error);
    return sendError(res, 500, "Unable to delete game.");
  }
};



/* =========================================
   PUBLIC: SERVE VERCEL BLOB GAME ASSETS
========================================= */

export const serveGameAsset = async (req, res) => {
  try {
    const game = await Game.findOne({
      id: req.params.id,
      published: true,
      isActive: true,
      storageType: "upload"
    }).select("blobPrefix blobUrls").lean();

    if (!game || !game.blobPrefix || !Array.isArray(game.blobUrls)) {
      return res.status(404).send("Game not found.");
    }

    // Express 5 wildcard parameters can be arrays.
    const assetPath = Array.isArray(req.params.assetPath)
      ? req.params.assetPath.join("/")
      : String(req.params.assetPath || "");

    // Reject unsafe paths.
    const segments = assetPath.split("/");

    if (
      !assetPath ||
      segments.some(segment =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        segment.includes("\\") ||
        segment.includes("\0")
      )
    ) {
      return res.status(400).send("Invalid game asset path.");
    }

    const expectedPath =
      `/${game.blobPrefix}/${assetPath}`;

    // Only serve files registered for this particular game.
    const assetUrl = game.blobUrls.find(value => {
      try {
        const url = new URL(value);

        return (
          url.protocol === "https:" &&
          url.hostname.endsWith(".public.blob.vercel-storage.com") &&
          decodeURIComponent(url.pathname) === expectedPath
        );
      } catch {
        return false;
      }
    });

    if (!assetUrl) {
      return res.status(404).send("Game asset not found.");
    }

    const upstream = await fetch(assetUrl);

    if (!upstream.ok) {
      return res.status(upstream.status).send(
        "Unable to load game asset."
      );
    }

    const extension = path.extname(assetPath).toLowerCase();

    const mimeTypes = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".mjs": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".txt": "text/plain; charset=utf-8",
      ".xml": "application/xml; charset=utf-8",
      ".svg": "image/svg+xml",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp",
      ".gif": "image/gif",
      ".ico": "image/x-icon",
      ".mp3": "audio/mpeg",
      ".ogg": "audio/ogg",
      ".wav": "audio/wav",
      ".mp4": "video/mp4",
      ".webm": "video/webm",
      ".woff": "font/woff",
      ".woff2": "font/woff2",
      ".ttf": "font/ttf",
      ".otf": "font/otf",
      ".wasm": "application/wasm"
    };

    const contentType =
      mimeTypes[extension] ||
      upstream.headers.get("content-type") ||
      "application/octet-stream";

    const buffer = Buffer.from(await upstream.arrayBuffer());

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      "inline"
    );
    res.setHeader(
      "Cache-Control",
      "public, max-age=3600"
    );
    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.status(200).send(buffer);

  } catch (error) {
    console.error("Serve game asset error:", error);

    return res.status(500).send(
      "Unable to serve game asset."
    );
  }
};
