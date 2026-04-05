import Movie from "../models/Movie.js";
import WatchHistory from "../models/WatchHistory.js";

// @desc    Get all movies (Paginated)
// @route   GET /api/movies
// @access  Public
export const getMovies = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Search logic
    const search = req.query.search;
    let query = {};
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { overview: { $regex: search, $options: "i" } },
        ],
      };
    }

    const movies = await Movie.find(query).skip(skip).limit(limit);
    const total = await Movie.countDocuments(query);

    res.json({ movies, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single movie details
// @route   GET /api/movies/:id
// @access  Public
// export const getMovieById = async (req, res, next) => {
//   try {
//     const movie = await Movie.findById(req.params.id);
//     if (!movie) return res.status(404).json({ message: "Movie not found" });

//     // Increment view count when a user opens the movie page
//     movie.metrics.views += 1;
//     await movie.save();

//     res.json(movie);
//   } catch (error) {
//     next(error);
//   }
// };

// @desc    Get single movie details
// @route   GET /api/movies/:id
// @access  Public
export const getMovieById = async (req, res, next) => {
  try {
    // 1. Validate that the ID is a valid MongoDB ObjectId format
    // This prevents Mongoose "CastErrors" if the URL is malformed
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(404).json({ message: "Invalid Movie ID format" });
    }

    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: "Movie not found in database" });
    }

    // 2. SAFELY Increment view count (Protects against manually seeded databases)
    if (!movie.metrics) {
      // If the metrics object is missing entirely, initialize it
      movie.metrics = {
        views: 0,
        totalWatchTime: 0,
        averageRating: 0,
        reviewCount: 0,
      };
    }

    // Safely increment views
    movie.metrics.views = (movie.metrics.views || 0) + 1;

    await movie.save();

    // 3. Send the movie data back to the frontend
    res.json(movie);
  } catch (error) {
    console.error("❌ Error fetching movie details:", error.message);
    next(error);
  }
};

// @desc    Get trending movies
// @route   GET /api/movies/trending
// @access  Public
export const getTrending = async (req, res, next) => {
  try {
    // Trending Algorithm: Sorts by a combination of high views and high ratings
    // In a production environment, this could be an aggregation pipeline
    // applying weightages: (views * 0.4) + (avgRating * 0.6)
    const trendingMovies = await Movie.find()
      .sort({ "metrics.views": -1, "metrics.averageRating": -1 })
      .limit(10);

    res.json(trendingMovies);
  } catch (error) {
    next(error);
  }
};

// @desc    Update watch history (Continue Watching feature)
// @route   POST /api/movies/:id/history
// @access  Private
export const updateWatchHistory = async (req, res, next) => {
  try {
    const { progress, duration } = req.body;
    const isCompleted = progress / duration > 0.9; // Marked complete if 90% watched

    const history = await WatchHistory.findOneAndUpdate(
      { user: req.user._id, movie: req.params.id },
      {
        progress,
        duration,
        completed: isCompleted,
        lastWatched: Date.now(),
      },
      { new: true, upsert: true },
    );

    // Update global movie watch time metric for the Trending Algorithm
    await Movie.findByIdAndUpdate(req.params.id, {
      $inc: { "metrics.totalWatchTime": progress / 60 }, // Store in minutes
    });

    res.json(history);
  } catch (error) {
    next(error);
  }
};
