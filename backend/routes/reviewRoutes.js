
import express from "express";
import {
  addReview,
  getProductReviews,
} from "../controllers/reviewController.js";

import { authMiddleware } from "../middleware/auth.js";

const reviewRouter = express.Router();

// Submit a review (login required)
reviewRouter.post("/add", authMiddleware, addReview);

// Get all reviews for a product (public)
reviewRouter.get("/:productId", getProductReviews);

export default reviewRouter;