import axios from "axios";
import User from "../models/User.js";
import Watchlist from "../models/Watchlist.js";
import WatchHistory from "../models/WatchHistory.js";
import Movie from "../models/Movie.js";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

// @desc    Get User Profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle movie in Watchlist
// @route   POST /api/users/watchlist/:movieId
// @access  Private
export const toggleWatchlist = async (req, res, next) => {
  try {
    const movieId = req.params.movieId;
    const exists = await Watchlist.findOne({
      user: req.user._id,
      movie: movieId,
    });

    if (exists) {
      await exists.deleteOne();
      return res.json({ message: "Removed from watchlist", added: false });
    } else {
      await Watchlist.create({ user: req.user._id, movie: movieId });
      return res.json({ message: "Added to watchlist", added: true });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI Recommendations for User (Collaborative + Content-Based Hybrid)
// @route   GET /api/users/recommendations
// @access  Private
export const getRecommendations = async (req, res, next) => {
  try {
    // 1. Request AI Recommendations from Python ML Microservice
    let recommendedMovieIds = [];

    try {
      const mlResponse = await axios.get(
        `${ML_SERVICE_URL}/recommend/${req.user._id}`,
      );
      recommendedMovieIds = mlResponse.data.recommendations; // Expecting array of Mongo ObjectIds or TMDb IDs
    } catch (mlError) {
      console.error(
        "ML Service Error falling back to trending:",
        mlError.message,
      );
      // Fallback: Return trending if ML is down
      const fallbackMovies = await Movie.find()
        .sort({ "metrics.views": -1 })
        .limit(10);
      return res.json(fallbackMovies);
    }

    // 2. Fetch movie documents based on IDs returned by ML model
    const movies = await Movie.find({ _id: { $in: recommendedMovieIds } });

    res.json(movies);
  } catch (error) {
    next(error);
  }
};

// @desc    Get User Watchlist
// @route   GET /api/users/watchlist
// @access  Private
export const getWatchlist = async (req, res, next) => {
  try {
    const watchlist = await Watchlist.find({ user: req.user._id })
      .populate('movie') // Grabs the full movie document instead of just the ID
      .sort('-createdAt');
    
    // Extract just the movie objects
    const movies = watchlist.map(item => item.movie).filter(Boolean);
    res.json(movies);
  } catch (error) {
    next(error);
  }
};