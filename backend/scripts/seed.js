
import "dotenv/config";
import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import { toyModel } from "../models/toymodel.js";

const toys = [
  {
    Name: "Batman Action Figure",
    Description:
      "A detailed Batman action figure designed for imaginative superhero adventures and collectors.",
    Price: 799,
    Image: "action-figure-t.webp",
    Gallery: ["batman-lego.jpg"],
    Category: "Action Figures",
    Stock: 20,
  },
  {
    Name: "Chameleon Strategy Board Game",
    Description:
      "An exciting family strategy game that challenges players to observe, think and identify the hidden chameleon.",
    Price: 599,
    Image: "chameleon.jpg",
    Gallery: [],
    Category: "Board Games",
    Stock: 15,
  },
  {
    Name: "Creative Building Blocks Set",
    Description:
      "A creative building block set that encourages children to construct models and develop problem-solving skills.",
    Price: 999,
    Image: "lego.jpg",
    Gallery: ["harry-potter.jpg"],
    Category: "Building Blocks",
    Stock: 25,
  },
  {
    Name: "Soft Plush Teddy Toy",
    Description:
      "A soft and cuddly plush toy, perfect for children's playtime and gifting.",
    Price: 499,
    Image: "plush.webp",
    Gallery: [],
    Category: "Plush Toys",
    Stock: 30,
  },
  {
    Name: "Educational Learning Toy",
    Description:
      "An engaging educational toy designed to encourage learning, creativity and early development.",
    Price: 699,
    Image: "educational.jpg",
    Gallery: [],
    Category: "Educational",
    Stock: 18,
  },
  {
    Name: "Remote Control Racing Car",
    Description:
      "An exciting remote control racing car designed for indoor and outdoor driving fun.",
    Price: 1299,
    Image: "remote-control-cars.jpg",
    Gallery: [],
    Category: "Remote Control Cars",
    Stock: 12,
  },
  {
    Name: "Outdoor Adventure Play Set",
    Description:
      "An outdoor play accessory designed to encourage active play and physical activities.",
    Price: 899,
    Image: "menu_8.png",
    Gallery: [],
    Category: "Outdoor",
    Stock: 14,
  },
  {
    Name: "Harry Potter Building Set",
    Description:
      "A magical themed building set inspired by the world of Harry Potter, ideal for creative construction.",
    Price: 1499,
    Image: "harry-potter.jpg",
    Gallery: ["batman-lego.jpg"],
    Category: "Legos",
    Stock: 10,
  },
  {
    Name: "Basketball Sports Toy",
    Description:
      "A basketball-themed sports product designed to encourage active play and coordination.",
    Price: 599,
    Image: "basketball-menu.jpg",
    Gallery: [],
    Category: "Sports",
    Stock: 22,
  },
];

const seedToys = async () => {
  try {
    await connectDB();

    for (const toy of toys) {
      await toyModel.updateOne(
        { Name: toy.Name },
        {
          $set: {
            ...toy,
          },
          $setOnInsert: {
            averageRating: 0,
            numReviews: 0,
          },
        },
        { upsert: true }
      );
      console.log(toy.Name)
    }

    console.log(`Successfully seeded ${toys.length} products.`);
    console.log("DB:", mongoose.connection.name, "Collection:", toyModel.collection.name);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
  }
};

seedToys();