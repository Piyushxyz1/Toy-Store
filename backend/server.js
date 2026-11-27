
import express from "express";
import cors from "cors";
import { configDotenv } from "dotenv";
import { connectDB } from "./config/db.js";
import toyRoutes from "./routes/routes.js";
import userRoutes from "./routes/userRoutes.js";
import cookieParser from "cookie-parser";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import contactRouter from "./routes/contactRoutes.js";
import reviewRouter from "./routes/reviewRoutes.js";
import sitemapRouter from "./routes/sitemapRoutes.js";
import path from "path";

configDotenv();

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Serve uploaded product images
app.use("/images", express.static(path.join(process.cwd(), "uploads")));

const PORT = process.env.PORT || 8000;

app.get("/", (req, res) => {
  res.send("hello");
});

// API routes
app.use("/api/toys", toyRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/contact", contactRouter);
app.use("/api/reviews", reviewRouter);
app.use("/sitemap.xml", sitemapRouter);

// Connect database before starting server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();