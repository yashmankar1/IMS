const express = require("express");
const { body } = require("express-validator");
const {
  adjustStock,
  listTransactions,
} = require("../controllers/inventoryController");
const { protect, authorize } = require("../middlewares/auth");

const router = express.Router();

router.get("/logs", protect, listTransactions);

router.post(
  "/adjust",
  protect,
  authorize("admin", "manager", "staff"),
  [
    body("productId").isMongoId().withMessage("Valid product ID is required."),
    body("type")
      .isIn(["IN", "OUT", "ADJUSTMENT"])
      .withMessage("Invalid transaction type."),
    body("quantity")
      .isInt({ min: 1 })
      .withMessage("Quantity must be at least 1."),
  ],
  adjustStock,
);

module.exports = router;
