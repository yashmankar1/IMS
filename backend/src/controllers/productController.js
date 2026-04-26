const { validationResult } = require("express-validator");
const Product = require("../models/Product");
const { sendResponse } = require("../utils/apiResponse");

const listProducts = async (req, res, next) => {
  try {
    const { search = "", category, lowStock } = req.query;

    const query = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ],
    };

    if (category) {
      query.category = category;
    }

    let products = await Product.find(query).sort({ createdAt: -1 });

    if (lowStock === "true") {
      products = products.filter((p) => p.quantityInStock <= p.reorderLevel);
    }

    return sendResponse(res, 200, "Products fetched successfully.", {
      products,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, "Validation failed.", {
        errors: errors.array(),
      });
    }

    const product = await Product.create(req.body);
    return sendResponse(res, 201, "Product created successfully.", { product });
  } catch (error) {
    if (error.code === 11000) {
      return sendResponse(res, 409, "SKU already exists.");
    }
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return sendResponse(res, 404, "Product not found.");
    }

    return sendResponse(res, 200, "Product updated successfully.", { product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return sendResponse(res, 404, "Product not found.");
    }

    return sendResponse(res, 200, "Product deleted successfully.");
  } catch (error) {
    next(error);
  }
};

module.exports = { listProducts, createProduct, updateProduct, deleteProduct };
