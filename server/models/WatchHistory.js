import mongoose from "mongoose";

const watchHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    progress: {
      type: Number, // Seconds watched
      default: 0,
    },
    duration: {
      type: Number, // Total video duration in seconds
      default: 1,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    lastWatched: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

// Ensure fast lookups for a user's history
watchHistorySchema.index({ user: 1, lastWatched: -1 });
// Ensure one history record per user-movie pair
watchHistorySchema.index({ user: 1, movie: 1 }, { unique: true });

export default mongoose.model("WatchHistory", watchHistorySchema);
