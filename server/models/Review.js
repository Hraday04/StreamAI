import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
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
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    reviewText: {
      type: String,
      required: true,
    },
    // AI Sentiment Analysis Results
    sentiment: {
      score: { type: Number }, // -1.0 to 1.0
      label: { type: String, enum: ["POSITIVE", "NEGATIVE", "NEUTRAL"] },
    },
  },
  { timestamps: true },
);

// Prevent a user from reviewing the same movie twice
reviewSchema.index({ user: 1, movie: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
