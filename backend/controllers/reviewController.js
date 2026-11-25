
import mongoose from "mongoose";
import reviewModel from "../models/review.model.js";
import { toyModel } from "../models/toymodel.js";
import { userModel } from "../models/userModel.js";

// ========================================
// ADD CUSTOMER REVIEW
// ========================================
export const addReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    const userId = req.body.userId;
    console.log(productId)

    // Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Validate rating
    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Validate comment
    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please write a review",
      });
    }

    // Check whether product exists
    const product = await toyModel.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check whether user exists
    const user = await userModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Create review
    const review = await reviewModel.create({
      productId,
      userId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    // Calculate updated average rating
    const reviewStats = await reviewModel.aggregate([
      {
        $match: {
          productId: new mongoose.Types.ObjectId(productId),
        },
      },
      {
        $group: {
          _id: "$productId",
          averageRating: { $avg: "$rating" },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    const { averageRating, numReviews } = reviewStats[0];

    // Update product rating information
    await toyModel.findByIdAndUpdate(productId, {
      averageRating: Number(averageRating.toFixed(1)),
      numReviews,
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
      averageRating: Number(averageRating.toFixed(1)),
      numReviews,
    });
  } catch (error) {
    // One review per customer per product
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    console.error("Add review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit review",
    });
  }
};

// ========================================
// GET ALL REVIEWS FOR A PRODUCT
// ========================================
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await toyModel.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const reviews = await reviewModel
      .find({ productId })
      .populate("userId", "Name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};