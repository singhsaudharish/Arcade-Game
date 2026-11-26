
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const playerSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-z0-9_]+$/
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },

    role: {
      type: String,
      enum: ["player", "admin"],
      default: "player"
    },

    // SHA-256 hash of the trusted admin browser credential.
    // Never store the raw device credential in MongoDB.
    trustedAdminDeviceHash: {
      type: String,
      select: false,
      default: undefined
    },

    avatar: {
      type: String,
      default: "default-avatar"
    },

    xp: {
      type: Number,
      default: 0,
      min: 0
    },

    level: {
      type: Number,
      default: 1,
      min: 1
    },

    stats: {
      gamesPlayed: { type: Number, default: 0, min: 0 },
      totalPlayTime: { type: Number, default: 0, min: 0 },
      highScore: { type: Number, default: 0, min: 0 }
    },

    isActive: {
      type: Boolean,
      default: true
    },

    lastLogin: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

playerSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 12);
});

playerSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

playerSchema.methods.updateLevel = function () {
  this.level = Math.floor(this.xp / 1000) + 1;
};

const Player = mongoose.model("Player", playerSchema);

export default Player;
