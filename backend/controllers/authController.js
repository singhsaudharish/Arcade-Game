import crypto from "crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import Player from "../models/Player.js";

const registerSchema = z.object({
  username: z.string().trim().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72)
});

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: 15 * 60 * 1000
};

const adminDeviceCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "strict",
  path: "/",
  maxAge: 365 * 24 * 60 * 60 * 1000
};

const createDeviceToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashDeviceToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};
const createToken = (playerId) => {
  return jwt.sign(
    { id: playerId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "15m" }
  );
};


const sendPlayer = (player) => ({
  id: player._id,
  username: player.username,
  email: player.email,
  role: player.role,
  avatar: player.avatar,
  xp: player.xp,
  level: player.level,
  stats: player.stats,
  createdAt: player.createdAt
});


export const register = async (req, res) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: validation.error.issues.map(issue => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    const { username, email, password } = validation.data;

    const existingPlayer = await Player.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() }
      ]
    });

    if (existingPlayer) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists"
      });
    }

    // Role is deliberately not accepted from the registration payload.
    const player = await Player.create({
      username,
      email,
      password
    });

    const token = createToken(player._id);

    res.cookie("accessToken", token, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      player: sendPlayer(player)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists"
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

export const login = async (req, res) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details"
      });
    }

    const { email, password } = validation.data;

    const player = await Player.findOne({
      email: email.toLowerCase()
    }).select("+password +trustedAdminDeviceHash");

    if (!player || !player.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const passwordMatches = await player.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // ADMIN DEVICE VERIFICATION
    if (player.role === "admin") {
      const existingDeviceToken = req.cookies?.adminDevice;

      if (player.trustedAdminDeviceHash) {
        // An already registered admin must use the trusted browser.
        if (!existingDeviceToken) {
          return res.status(403).json({
            success: false,
            message: "This device is not authorized for admin access."
          });
        }

        const suppliedHash = hashDeviceToken(existingDeviceToken);

        if (
          suppliedHash !== player.trustedAdminDeviceHash
        ) {
          return res.status(403).json({
            success: false,
            message: "Admin access is restricted to the trusted device."
          });
        }
      } else {
        // First successful admin login enrolls this browser.
        const newDeviceToken = createDeviceToken();

        player.trustedAdminDeviceHash =
          hashDeviceToken(newDeviceToken);

        res.cookie(
          "adminDevice",
          newDeviceToken,
          adminDeviceCookieOptions
        );
      }
    }

    player.lastLogin = new Date();
    await player.save();

    const token = createToken(player._id);

    res.cookie("accessToken", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      player: sendPlayer(player)
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};
      
  

const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/)
    .optional(),

  avatar: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one profile field is required" }
);


export const logout = (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });

  return res.json({
    success: true,
    message: "Logged out successfully"
  });
};

export const getMe = (req, res) => {
  return res.json({
    success: true,
    player: sendPlayer(req.player)
  });
};



export const updateProfile = async (req, res) => {
  try {
    const validation = updateProfileSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile details",
        errors: validation.error.issues.map(issue => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    const updates = validation.data;

    if (updates.username) {
      updates.username = updates.username.toLowerCase();

      const existingPlayer = await Player.findOne({
        username: updates.username,
        _id: { $ne: req.player._id }
      });

      if (existingPlayer) {
        return res.status(409).json({
          success: false,
          message: "This gamer tag is already taken"
        });
      }
    }

 const player = await Player.findByIdAndUpdate(
  req.player._id,
  { $set: updates },
  {
    returnDocument: "after",
    runValidators: true
  }
);

    if (!player) {
      return res.status(404).json({
        success: false,
        message: "Player not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      player: sendPlayer(player)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This gamer tag is already taken"
      });
    }

    console.error("Profile update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Profile update failed"
    });
  }
};
