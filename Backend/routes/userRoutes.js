const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getAdminStats,
} = require("../controllers/userController");

const protect = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/role.middleware");

// ==========================================
// ALL ROUTES RESTRICTED TO SUPER_ADMIN
// ==========================================

router.get("/stats", protect, authorize("SUPER_ADMIN"), getAdminStats);

router.get("/", protect, authorize("SUPER_ADMIN"), getAllUsers);

router.put("/:id/status", protect, authorize("SUPER_ADMIN"), updateUserStatus);

router.put("/:id/role", protect, authorize("SUPER_ADMIN"), updateUserRole);

router.delete("/:id", protect, authorize("SUPER_ADMIN"), deleteUser);

module.exports = router;
