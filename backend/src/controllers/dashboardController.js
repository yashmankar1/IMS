const Product = require("../models/Product");
const InventoryTransaction = require("../models/InventoryTransaction");
const { sendResponse } = require("../utils/apiResponse");

const getSummary = async (req, res, next) => {
  try {
    const products = await Product.find();
    const transactions = await InventoryTransaction.find()
      .sort({ createdAt: -1 })
      .limit(12);

    const totalProducts = products.length;
    const totalStockUnits = products.reduce(
      (acc, item) => acc + item.quantityInStock,
      0,
    );
    const lowStockCount = products.filter(
      (item) => item.quantityInStock <= item.reorderLevel,
    ).length;
    const inventoryValue = products.reduce(
      (acc, item) => acc + item.quantityInStock * item.costPrice,
      0,
    );

    const categoryMap = products.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    const stockByCategory = Object.entries(categoryMap).map(
      ([name, value]) => ({ name, value }),
    );

    return sendResponse(res, 200, "Dashboard summary fetched successfully.", {
      totalProducts,
      totalStockUnits,
      lowStockCount,
      inventoryValue,
      stockByCategory,
      recentTransactions: transactions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary };
