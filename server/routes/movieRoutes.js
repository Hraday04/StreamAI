import express from "express";
import {
  getMovies,
  getMovieById,
  getTrending,
  updateWatchHistory,
} from "../controllers/movieController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Order matters: specific routes before dynamic parameters
router.get("/trending", getTrending);

router.get("/", getMovies);
router.get("/:id", getMovieById);

// Protected route to update where the user paused the movie
router.post("/:id/history", protect, updateWatchHistory);

export default router;
