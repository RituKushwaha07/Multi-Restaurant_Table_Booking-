const Favorite = require("../models/Favorite");
const Restaurant = require("../models/Restaurant");

// ==========================================
// ADD RESTAURANT TO FAVORITES
// ==========================================
const addFavorite = async (req, res) => {
  try {
    const { restaurantId } = req.body;
    const customerId = req.user._id;

    if (!restaurantId) {
      return res.status(400).json({ success: false, message: "Restaurant ID is required" });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    let favorite = await Favorite.findOne({ customerId, restaurantId });
    if (favorite) {
      favorite.isActive = true;
      await favorite.save();
    } else {
      favorite = await Favorite.create({ customerId, restaurantId });
    }

    return res.status(201).json({
      success: true,
      message: "Added to favorites",
      data: favorite,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// GET MY FAVORITES
// ==========================================
const getMyFavorites = async (req, res) => {
  try {
    const customerId = req.user._id;
    const favorites = await Favorite.find({ customerId, isActive: true })
      .populate("restaurantId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: favorites.length,
      data: favorites,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// CHECK FAVORITE
// ==========================================
const checkFavorite = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const customerId = req.user._id;

    const favorite = await Favorite.findOne({ customerId, restaurantId, isActive: true });
    return res.status(200).json({
      success: true,
      isFavorite: !!favorite,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// REMOVE FAVORITE
// ==========================================
const removeFavorite = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const customerId = req.user._id;

    const favorite = await Favorite.findOneAndUpdate(
      { customerId, restaurantId },
      { isActive: false },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Removed from favorites",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addFavorite,
  getMyFavorites,
  checkFavorite,
  removeFavorite,
};
