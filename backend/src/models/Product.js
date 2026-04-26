const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    supplier: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    costPrice: { type: Number, required: true, min: 0 },
    quantityInStock: { type: Number, required: true, min: 0, default: 0 },
    reorderLevel: { type: Number, required: true, min: 0, default: 10 },
    status: {
      type: String,
      enum: ["active", "discontinued"],
      default: "active",
    },
    lastRestocked: { type: Date },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
