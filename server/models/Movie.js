import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    tvmazeId: {
      type: Number,
      unique: true,
      sparse: true, // Allows for movies without a TVmaze ID
    },
    title: {
      type: String,
      required: true,
      index: true,
    },
    overview: {
      type: String,
      required: true,
    },
    posterPath: String,
    backdropPath: String,
    releaseDate: Date,
    genres: [{ type: String }],

    // Video Source (Legal: Internet Archive / YouTube embed)
    videoUrl: {
      type: String,
      // required: true,
    },
    streaUrl: {
      type: String,
      // required: true,
    },
    trailerUrl: String,

    // Metrics for Trending Algorithm
    metrics: {
      views: { type: Number, default: 0 },
      totalWatchTime: { type: Number, default: 0 }, // in minutes
      averageRating: { type: Number, default: 0 },
      reviewCount: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

// Index for fast trending & search queries
movieSchema.index({ "metrics.views": -1, "metrics.averageRating": -1 });
movieSchema.index({ title: "text", overview: "text" });

export default mongoose.model("Movie", movieSchema);
