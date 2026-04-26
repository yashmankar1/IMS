const dotenv = require("dotenv");
const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([User.deleteMany({}), Product.deleteMany({})]);

    const adminUser = await User.create({
      name: "System Admin",
      email: "admin@atlasinventory.com",
      password: "Admin@123",
      role: "admin",
    });

    const products = [
      {
        sku: "ELC-SSD-001",
        name: "NVMe SSD 1TB",
        category: "Electronics",
        description: "High-speed enterprise storage module",
        supplier: "DataCore Systems",
        price: 7499,
        costPrice: 5600,
        quantityInStock: 120,
        reorderLevel: 30,
      },
      {
        sku: "OFF-ERG-041",
        name: "Ergonomic Office Chair",
        category: "Furniture",
        description: "Mesh-back chair with lumbar support",
        supplier: "WorkCraft Furnishings",
        price: 10999,
        costPrice: 7900,
        quantityInStock: 18,
        reorderLevel: 20,
      },
      {
        sku: "OPS-SFT-302",
        name: "Safety Gloves Pack",
        category: "Operations",
        description: "Industrial grade anti-slip gloves pack",
        supplier: "SafeHand Industrial",
        price: 899,
        costPrice: 520,
        quantityInStock: 240,
        reorderLevel: 80,
      },
      {
        sku: "BEV-CAF-222",
        name: "Premium Coffee Beans 1kg",
        category: "Beverages",
        description: "Medium roast beans for office pantry",
        supplier: "BeanRoute Imports",
        price: 1399,
        costPrice: 890,
        quantityInStock: 12,
        reorderLevel: 25,
      },
    ];

    await Product.insertMany(products);

    console.log("Seed complete.");
    console.log(`Admin login: ${adminUser.email} / Admin@123`);
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seedData();
