
import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import crypto from "crypto";
import yauzl from "yauzl";
import { pipeline } from "stream/promises";
import { Transform } from "stream";

const MAX_ZIP_SIZE = 50 * 1024 * 1024;
const MAX_EXTRACTED_SIZE = 200 * 1024 * 1024;
const MAX_FILES = 300;
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_COMPRESSION_RATIO = 100;

const TEMP_DIR = path.join(os.tmpdir(), "arcade-zone-uploads");

fs.mkdirSync(TEMP_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, TEMP_DIR);
  },

  filename: (req, file, cb) => {
    cb(null, `${crypto.randomUUID()}.zip`);
  }
});

const zipFileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (extension !== ".zip") {
    return cb(new Error("Only ZIP files are allowed."));
  }

  cb(null, true);
};

export const uploadGameZip = multer({
  storage,
  fileFilter: zipFileFilter,
  limits: {
    fileSize: MAX_ZIP_SIZE,
    files: 1
  }
}).single("gameZip");

const validateZipSignature = async (filePath) => {
  const handle = await fs.promises.open(filePath, "r");

  try {
    const buffer = Buffer.alloc(4);
    const { bytesRead } = await handle.read(buffer, 0, 4, 0);

    if (
      bytesRead !== 4 ||
      buffer[0] !== 0x50 ||
      buffer[1] !== 0x4b ||
      !(
        (buffer[2] === 0x03 && buffer[3] === 0x04) ||
        (buffer[2] === 0x05 && buffer[3] === 0x06) ||
        (buffer[2] === 0x07 && buffer[3] === 0x08)
      )
    ) {
      throw new Error("Invalid ZIP file signature.");
    }
  } finally {
    await handle.close();
  }
};

const openZip = (filePath) =>
  new Promise((resolve, reject) => {
    yauzl.open(
      filePath,
      {
        lazyEntries: true,
        decodeStrings: true,
        validateEntrySizes: true
      },
      (error, zipFile) => {
        if (error) return reject(error);
        if (!zipFile) return reject(new Error("Unable to open ZIP archive."));
        resolve(zipFile);
      }
    );
  });


const safeEntryPath = (entryName) => {
  if (
    typeof entryName !== "string" ||
    entryName.length === 0 ||
    entryName.includes("\0") ||
    entryName.includes("\\") ||
    entryName.startsWith("/") ||
    /^[a-zA-Z]:/.test(entryName)
  ) {
    throw new Error("Unsafe file path found inside ZIP.");
  }

  const segments = entryName.split("/");

  if (
    segments.some((segment, index) =>
      segment === "." ||
      segment === ".." ||
      (segment === "" && index !== segments.length - 1)
    )
  ) {
    throw new Error("ZIP contains an unsafe path segment.");
  }

  const normalized = path.posix.normalize(entryName);

  if (
    normalized === "." ||
    normalized === ".." ||
    normalized.startsWith("../") ||
    path.posix.isAbsolute(normalized)
  ) {
    throw new Error("ZIP contains a path traversal attempt.");
  }

  return normalized;
};



const isSymbolicLink = (entry) => {
  const unixMode = (entry.externalFileAttributes >>> 16) & 0xffff;
  const fileType = unixMode & 0o170000;

  return fileType === 0o120000;
};

const extractEntry = async (zipFile, entry, destination) => {
  const outputPath = path.resolve(destination, ...entry.safePath.split("/"));
  const rootPath = path.resolve(destination);

  if (!outputPath.startsWith(rootPath + path.sep)) {
    throw new Error("Unsafe extraction destination.");
  }

  if (entry.isDirectory) {
    await fs.promises.mkdir(outputPath, { recursive: true });
    return;
  }

  await fs.promises.mkdir(path.dirname(outputPath), {
    recursive: true
  });

  const readStream = await new Promise((resolve, reject) => {
    zipFile.openReadStream(entry, (error, stream) => {
      if (error) return reject(error);
      resolve(stream);
    });
  });

  let written = 0;

  const limiter = new Transform({
    transform(chunk, encoding, callback) {
      written += chunk.length;

      if (written > MAX_FILE_SIZE) {
        return callback(new Error("A ZIP file entry exceeds the size limit."));
      }

      callback(null, chunk);
    }
  });

  const outputStream = fs.createWriteStream(outputPath, {
    flags: "wx",
    mode: 0o644
  });

  await pipeline(readStream, limiter, outputStream);

  if (written !== entry.uncompressedSize) {
    throw new Error("ZIP entry size validation failed.");
  }
};

export const validateAndExtractZip = async (zipPath, destination) => {
  await validateZipSignature(zipPath);

  await fs.promises.mkdir(destination, { recursive: true });

  const zipFile = await openZip(zipPath);

  let fileCount = 0;
  let totalSize = 0;
  let hasIndexHtml = false;
  const seenPaths = new Set();

  try {
    await new Promise((resolve, reject) => {
      let settled = false;

      const finish = (error) => {
        if (settled) return;
        settled = true;

        if (error) reject(error);
        else resolve();
      };

      zipFile.on("error", finish);

      zipFile.on("end", () => {
        if (!hasIndexHtml) {
          return finish(
            new Error("ZIP must contain an index.html game entry point.")
          );
        }

        finish();
      });

      zipFile.on("entry", async (entry) => {
        try {
          if (settled) return;

          const safePath = safeEntryPath(entry.fileName);
          const isDirectory = safePath.endsWith("/");

          if (isSymbolicLink(entry)) {
            throw new Error("Symbolic links are not allowed in game ZIPs.");
          }

          const key = safePath.replace(/\/$/, "");

          if (seenPaths.has(key)) {
            throw new Error("ZIP contains duplicate file paths.");
          }

          seenPaths.add(key);

          if (!isDirectory) {
            fileCount += 1;
            totalSize += entry.uncompressedSize;

            if (fileCount > MAX_FILES) {
              throw new Error("ZIP contains too many files.");
            }

            if (entry.uncompressedSize > MAX_FILE_SIZE) {
              throw new Error("A ZIP file entry exceeds the size limit.");
            }

            if (totalSize > MAX_EXTRACTED_SIZE) {
              throw new Error("Extracted ZIP size exceeds 200 MB.");
            }

            if (
              entry.compressedSize === 0 &&
              entry.uncompressedSize > 0
            ) {
              throw new Error("Invalid compressed ZIP entry.");
            }

            if (
              entry.compressedSize > 0 &&
              entry.uncompressedSize / entry.compressedSize >
                MAX_COMPRESSION_RATIO
            ) {
              throw new Error("ZIP compression ratio is too high.");
            }

            if (path.posix.basename(key).toLowerCase() === "index.html") {
              hasIndexHtml = true;
            }
          }

          entry.safePath = key;
          entry.isDirectory = isDirectory;

          await extractEntry(zipFile, entry, destination);

          if (!settled) {
            zipFile.readEntry();
          }
        } catch (error) {
          finish(error);
          zipFile.close();
        }
      });

      zipFile.readEntry();
    });

    return {
      fileCount,
      totalSize
    };
  } catch (error) {
    throw error;
  }
};

export const cleanupUploadedZip = async (filePath) => {
  if (!filePath) return;

  try {
    await fs.promises.rm(filePath, { force: true });
  } catch (error) {
    console.error("ZIP cleanup error:", error.message);
  }
};
