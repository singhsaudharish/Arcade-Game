
import mongoose from "mongoose";

const gameControlSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    }
  },
  { _id: false }
);

const gameSchema = new mongoose.Schema(
  {
    // Preserve existing frontend game IDs.
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 80
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 100
    },

    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 50
    },

    categoryName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ""
    },

    thumbnail: {
      type: String,
      default: "",
      maxlength: 2048
    },

    banner: {
      type: String,
      default: "",
      maxlength: 2048
    },

    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },

    fullDescription: {
      type: String,
      default: "",
      maxlength: 5000
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    ratingCount: {
      type: Number,
      default: 0,
      min: 0
    },

    plays: {
      type: Number,
      default: 0,
      min: 0
    },

    featured: {
      type: Boolean,
      default: false
    },

    isPopular: {
      type: Boolean,
      default: false
    },

    isNew: {
      type: Boolean,
      default: true
    },

    published: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    },

    releaseDate: {
      type: String,
      default: () => new Date().toISOString().split("T")[0]
    },

    developer: {
      type: String,
      default: "Community Developer",
      maxlength: 100
    },

    gameType: {
      type: String,
      default: "iframe",
      enum: ["iframe"]
    },

    gameUrl: {
      type: String,
      required: true,
      maxlength: 2048
    },

    aspectRatio: {
      type: String,
      default: "16/9",
      maxlength: 20
    },

    highScoreKey: {
      type: String,
      default: "",
      maxlength: 100
    },

    tags: {
      type: [String],
      default: []
    },

    controls: {
      type: [gameControlSchema],
      default: []
    },

    // upload = ZIP uploaded by admin
    // hosted = externally hosted game
    // local = one of the existing public/games titles
    storageType: {
      type: String,
      enum: ["local", "upload", "hosted"],
      default: "local"
    },

    originalFilename: {
      type: String,
      default: ""
    },

    uploadPath: {
      type: String,
      default: ""
    },

    // Vercel Blob storage folder for this game
blobPrefix: {
  type: String,
  default: "",
  maxlength: 500
},

// Permanent public URLs of all uploaded game assets
blobUrls: {
  type: [String],
  default: []
},

    fileSize: {
      type: Number,
      default: 0,
      min: 0
    },

    checksum: {
      type: String,
      default: ""
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Public game catalog lookup.
gameSchema.index({ published: 1, isActive: 1 });

// Category filtering.
gameSchema.index({ category: 1, published: 1 });

// Popular game sorting.
gameSchema.index({ plays: -1 });

// Featured game lookup.
gameSchema.index({ featured: 1, published: 1 });

const Game = mongoose.model("Game", gameSchema);

export default Game;
