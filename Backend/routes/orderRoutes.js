const express = require("express");

const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
} = require("../controllers/orderController");

const protect = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/role.middleware");

// ==========================================
// CREATE ORDER
// Open to all authenticated users
// ==========================================

router.post(
  "/",
  protect,
  createOrder
);

// ==========================================
// GET MY ORDERS
// Open to all authenticated users
// ==========================================

router.get(
  "/my",
  protect,
  getMyOrders
);

router.get(
  "/my-orders",
  protect,
  getMyOrders
);

// ==========================================
// GET ALL ORDERS
// Admin / Owner / Manager
// ==========================================

router.get(
  "/",
  protect,
  authorize(
    "SUPER_ADMIN",
    "RESTAURANT_OWNER",
    "MANAGER"
  ),
  getAllOrders
);

// ==========================================
// GET ORDER BY ID
// ==========================================

router.get(
  "/:id",
  protect,
  getOrderById
);

// ==========================================
// UPDATE ORDER
// Admin / Owner / Manager
// ==========================================

router.put(
  "/:id",
  protect,
  authorize(
    "SUPER_ADMIN",
    "RESTAURANT_OWNER",
    "MANAGER"
  ),
  updateOrder
);

// ==========================================
// DELETE ORDER
// Admin / Owner / Manager
// ==========================================

router.delete(
  "/:id",
  protect,
  authorize(
    "SUPER_ADMIN",
    "RESTAURANT_OWNER",
    "MANAGER"
  ),
  deleteOrder
);

module.exports = router;