const express = require("express");
const { body } = require("express-validator");
const {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, authorize } = require("../middlewares/auth");

const router = express.Router();

router.get("/", protect, listProducts);

router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  [
    body("sku").notEmpty().withMessage("SKU is required."),
    body("name").notEmpty().withMessage("Name is required."),
    body("category").notEmpty().withMessage("Category is required."),
    body("price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a positive number."),
    body("costPrice")
      .isFloat({ min: 0 })
      .withMessage("Cost price must be a positive number."),
  ],
  createProduct,
);

router.put("/:id", protect, authorize("admin", "manager"), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

module.exports = router;
