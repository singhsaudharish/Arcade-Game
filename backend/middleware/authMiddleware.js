
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Player from "../models/Player.js";

// Verify normal user authentication
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please log in first"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const player = await Player.findById(decoded.id)
      .select("+trustedAdminDeviceHash");

    if (!player || !player.isActive) {
      return res.status(401).json({
        success: false,
        message: "Account not found or inactive"
      });
    }

    req.player = player;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session"
    });
  }
};

// Verify admin role AND trusted browser
export const adminOnly = (req, res, next) => {
  try {
    const player = req.player;

    if (!player || player.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required"
      });
    }

    const deviceToken = req.cookies?.adminDevice;
    const storedHash = player.trustedAdminDeviceHash;

    if (!deviceToken || !storedHash) {
      return res.status(403).json({
        success: false,
        message: "This browser is not authorized for admin access."
      });
    }

    const suppliedHash = crypto
      .createHash("sha256")
      .update(deviceToken)
      .digest("hex");

    const suppliedBuffer = Buffer.from(suppliedHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (
      suppliedBuffer.length !== storedBuffer.length ||
      !crypto.timingSafeEqual(suppliedBuffer, storedBuffer)
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin access is restricted to your trusted device."
      });
    }

    next();
  } catch (error) {
    console.error("Admin authorization error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin authorization failed"
    });
  }
};
