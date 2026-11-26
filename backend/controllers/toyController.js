
import { toyModel } from "../models/toymodel.js";
import fs from "fs";
import path from "path";

const deleteUploadedFile = (filename) => {
  if (!filename) return;

  const filePath = path.join(process.cwd(), "uploads", filename);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// Add Toy
export const addtoy = async (req, res) => {
  try {
    const mainImage = req.files?.image?.[0];
    const galleryFiles = req.files?.gallery || [];

    if (!mainImage) {
      return res.status(400).json({
        success: false,
        message: "Main product image is required",
      });
    }

    const galleryFilenames = galleryFiles.map(
      (file) => file.filename
    );

    const toy = new toyModel({
      Name: req.body.Name,
      Description: req.body.Description,
      Price: Number(req.body.Price),
      Category: req.body.Category,
      Image: mainImage.filename,
      Gallery: galleryFilenames,
    });

    await toy.save();

    res.status(201).json({
      success: true,
      message: `${toy.Name} added successfully`,
      toy,
    });
  } catch (error) {
    console.log("Add toy error:", error);

    // Remove uploaded files if saving fails
    if (req.files?.image) {
      req.files.image.forEach((file) =>
        deleteUploadedFile(file.filename)
      );
    }

    if (req.files?.gallery) {
      req.files.gallery.forEach((file) =>
        deleteUploadedFile(file.filename)
      );
    }

    res.status(500).json({
      success: false,
      message: "Failed to add toy",
    });
  }
};

// Get All Toys
export const toylist = async (req, res) => {
  try {
    const lists = await toyModel.find({}).sort({ createdAt: -1 });

    res.status(200).json(lists);
  } catch (error) {
    console.log("Toy list error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch toys",
    });
  }
};

// Remove Toy
export const removetoys = async (req, res) => {
  try {
    const toy = await toyModel.findById(req.body.id);

    if (!toy) {
      return res.status(404).json({
        success: false,
        message: "Toy not found",
      });
    }

    // Delete main image
    deleteUploadedFile(toy.Image);

    // Delete gallery images
    if (toy.Gallery?.length > 0) {
      toy.Gallery.forEach((filename) => {
        deleteUploadedFile(filename);
      });
    }

    await toyModel.findByIdAndDelete(req.body.id);

    res.status(200).json({
      success: true,
      message: `${toy.Name} removed successfully`,
    });
  } catch (error) {
    console.log("Remove toy error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to remove toy",
    });
  }
};