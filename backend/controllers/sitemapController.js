
import { toyModel } from "../models/toymodel.js";

const FRONTEND_URL =
  "https://toy-store-frontend-2.onrender.com";

const generateSitemap = async (req, res) => {
  try {
    const toys = await toyModel.find({}, "_id");

    const staticUrls = [
      "",
      "/category",
      "/menu",
      "/blogs",
      "/contact",
    ];

    const toyUrls = toys.map(
      (toy) => `/toy/${toy._id}`
    );

    const allUrls = [...staticUrls, ...toyUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(url => `
  <url>
    <loc>${FRONTEND_URL}${url}</loc>
  </url>
`).join("")}
</urlset>`;

    res.set("Content-Type", "application/xml");
    res.status(200).send(xml);

  } catch (error) {
    console.error("Sitemap error:", error);
    res.status(500).send("Sitemap generation failed");
  }
};

export default generateSitemap;
