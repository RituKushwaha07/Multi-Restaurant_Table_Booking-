const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Booking = require("../models/Booking");
const Order = require("../models/Order");

// ==========================================
// GET ALL USERS (SUPER_ADMIN)
// ==========================================
const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    let query = {};

    if (role) {
      query.role = role.toUpperCase();
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query)
      .select("-password")
      .populate("restaurantId", "name city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch users",
    });
  }
};

// ==========================================
// UPDATE USER STATUS (ACTIVE/INACTIVE)
// ==========================================
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Prevent deactivating own account
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot change the active status of your own account",
      });
    }

    user.isActive = isActive !== undefined ? isActive : !user.isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.isActive ? "activated" : "deactivated"} successfully`,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// UPDATE USER ROLE
// ==========================================
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ["SUPER_ADMIN", "RESTAURANT_OWNER", "MANAGER", "CUSTOMER"];
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role specified" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// DELETE USER
// ==========================================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// GET PLATFORM / ADMIN STATS
// ==========================================
const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      customerCount,
      ownerCount,
      totalRestaurants,
      pendingRestaurants,
      approvedRestaurants,
      rejectedRestaurants,
      totalBookings,
      recentBookings,
      recentRestaurants,
      orders,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "CUSTOMER" }),
      User.countDocuments({ role: "RESTAURANT_OWNER" }),
      Restaurant.countDocuments(),
      Restaurant.countDocuments({ approvalStatus: "PENDING" }),
      Restaurant.countDocuments({ approvalStatus: "APPROVED" }),
      Restaurant.countDocuments({ approvalStatus: "REJECTED" }),
      Booking.countDocuments(),
      Booking.find()
        .populate("restaurantId", "name city")
        .populate("customerId", "fullName email phone")
        .sort({ createdAt: -1 })
        .limit(6),
      Restaurant.find({ approvalStatus: "PENDING" })
        .populate("owner", "fullName email phone")
        .sort({ createdAt: -1 })
        .limit(6),
      Order.find({ isActive: true }).select("totalAmount"),
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          customers: customerCount,
          owners: ownerCount,
        },
        restaurants: {
          total: totalRestaurants,
          pending: pendingRestaurants,
          approved: approvedRestaurants,
          rejected: rejectedRestaurants,
        },
        bookings: {
          total: totalBookings,
          recent: recentBookings,
        },
        orders: {
          total: orders.length,
          revenue: totalRevenue,
        },
        recentPendingRestaurants: recentRestaurants,
      },
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to calculate admin stats",
    });
  }
};

module.exports = {
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getAdminStats,
};
