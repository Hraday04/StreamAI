import express from "express";
// import {
//   getUserProfile,
//   toggleWatchlist,
//   getRecommendations,
// } from "../controllers/userController.js";
import {
  getUserProfile,
  toggleWatchlist,
  getRecommendations,
  getWatchlist,
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All user routes require authentication
router.use(protect);

router.get("/profile", getUserProfile);
router.post("/watchlist/:movieId", toggleWatchlist);
router.get("/recommendations", getRecommendations);
router.get("/watchlist", getWatchlist);

export default router;
