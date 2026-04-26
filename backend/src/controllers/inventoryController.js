const { validationResult } = require("express-validator");
const Product = require("../models/Product");
const InventoryTransaction = require("../models/InventoryTransaction");
const { sendResponse } = require("../utils/apiResponse");

const adjustStock = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, "Validation failed.", {
        errors: errors.array(),
      });
    }

    const { productId, type, quantity, reason } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return sendResponse(res, 404, "Product not found.");
    }

    const previousStock = product.quantityInStock;
    let newStock = previousStock;

    if (type === "IN") {
      newStock += quantity;
      product.lastRestocked = new Date();
    }

    if (type === "OUT") {
      newStock -= quantity;
    }

    if (type === "ADJUSTMENT") {
      newStock = quantity;
    }

    if (newStock < 0) {
      return sendResponse(res, 400, "Stock cannot be negative.");
    }

    product.quantityInStock = newStock;
    await product.save();

    const transaction = await InventoryTransaction.create({
      product: product._id,
      user: req.user._id,
      type,
      quantity,
      previousStock,
      newStock,
      reason,
    });

    return sendResponse(res, 201, "Inventory updated successfully.", {
      product,
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

const listTransactions = async (req, res, next) => {
  try {
    const transactions = await InventoryTransaction.find()
      .populate("product", "name sku category")
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .limit(100);

    return sendResponse(res, 200, "Transactions fetched successfully.", {
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { adjustStock, listTransactions };
