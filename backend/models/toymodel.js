import mongoose from "mongoose";

const toySchema = new mongoose.Schema(
  {
    Name: {
      type: String,
      required: true,
      trim: true,
    },

    Description: {
      type: String,
      required: true,
      trim: true,
    },

    Price: {
      type: Number,
      required: true,
      min: 0,
    },

    Image: {
      type: String,
      required: true,
    },

    // Additional product images
    Gallery: {
      type: [String],
      default: [],
    },

    Category: {
      type: String,
      required: true,
      trim: true,
    },

    // Customer review information
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    Stock: {
      type: Number,
      required: true,
      default: 15,
      min: 0,
    },
  },
  { timestamps: true },
);

export const toyModel =
  mongoose.models.toyModel || mongoose.model("toyModel", toySchema);
