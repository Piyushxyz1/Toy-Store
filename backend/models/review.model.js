
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "toyModel",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
       ref: "userModel",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

// One review per customer per product
reviewSchema.index(
  { productId: 1, userId: 1 },
  { unique: true }
);

const reviewModel =
  mongoose.models.reviewModel ||
  mongoose.model("reviewModel", reviewSchema);

export default reviewModel;