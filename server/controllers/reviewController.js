import axios from "axios";
import Review from "../models/Review.js";
import Movie from "../models/Movie.js";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

// @desc    Create new review with AI Sentiment Analysis
// @route   POST /api/reviews
// @access  Private
export const addReview = async (req, res, next) => {
  try {
    const { movieId, rating, reviewText } = req.body;

    const alreadyReviewed = await Review.findOne({
      user: req.user._id,
      movie: movieId,
    });
    if (alreadyReviewed) {
      return res
        .status(400)
        .json({ message: "You have already reviewed this movie" });
    }

    // 1. Call Python FastApi ML Service for Sentiment Analysis
    let sentimentData = { score: 0, label: "NEUTRAL" };
    try {
      const mlResponse = await axios.post(`${ML_SERVICE_URL}/sentiment`, {
        text: reviewText,
      });
      sentimentData = mlResponse.data; // Expected: { score: 0.85, label: 'POSITIVE' }
    } catch (mlError) {
      console.error(
        "ML Service Error. Proceeding without sentiment score:",
        mlError.message,
      );
    }

    // 2. Save Review
    const review = await Review.create({
      user: req.user._id,
      movie: movieId,
      rating,
      reviewText,
      sentiment: sentimentData,
    });

    // 3. Recalculate Movie's Average Rating
    const reviews = await Review.find({ movie: movieId });
    const avgRating =
      reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

    await Movie.findByIdAndUpdate(movieId, {
      "metrics.averageRating": avgRating,
      "metrics.reviewCount": reviews.length,
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};
